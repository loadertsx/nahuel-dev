import { eq, inArray, ne, or } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import type { Database } from "~/db";
import { noteRelations } from "~/db/schemas/note-relations";
import { notes } from "~/db/schemas/notes";
import { topics } from "~/db/schemas/topics";

export interface NoteUpdateData {
	title: string;
	topicId: string;
	content: string;
	status: "draft" | "published";
}

export interface SyncResponse {
	success: boolean;
	conflict?: boolean;
	note?: {
		id: string;
		title: string;
		content: string | null;
		topicId: string;
		status: string;
		createdAt: string;
		updatedAt: string;
		relatedNoteIds: string[];
	};
	error?: string;
}

const TZ_SUFFIX_REGEX = /(?:Z|[+-]\d{2}:\d{2})$/;

function parseServerTimestamp(serverTimestamp: string): number {
	if (!serverTimestamp) return Number.NaN;
	const trimmed = serverTimestamp.trim();
	if (trimmed.includes("T") || TZ_SUFFIX_REGEX.test(trimmed)) {
		return new Date(trimmed).getTime();
	}
	return new Date(`${trimmed.replace(" ", "T")}Z`).getTime();
}

/**
 * Get a single note with topic info
 */
export async function getNote(db: Database, noteId: string) {
	const result = await db
		.select({
			id: notes.id,
			title: notes.title,
			content: notes.content,
			topicId: notes.topicId,
			status: notes.status,
			createdAt: notes.createdAt,
			updatedAt: notes.updatedAt,
			topicName: topics.name,
		})
		.from(notes)
		.leftJoin(topics, eq(notes.topicId, topics.id))
		.where(eq(notes.id, noteId))
		.get();

	return result;
}

/**
 * Get related note IDs for a note.
 * A relation is one undirected pair, so the note may be in either column.
 */
export async function getRelatedNoteIds(
	db: Database,
	noteId: string,
): Promise<string[]> {
	const relations = await db
		.select({
			noteId: noteRelations.noteId,
			relatedNoteId: noteRelations.relatedNoteId,
		})
		.from(noteRelations)
		.where(
			or(
				eq(noteRelations.noteId, noteId),
				eq(noteRelations.relatedNoteId, noteId),
			),
		)
		.all();

	// The "other" note of each pair; a Set drops legacy rows stored both ways.
	return [
		...new Set(
			relations.map((r) => (r.noteId === noteId ? r.relatedNoteId : r.noteId)),
		),
	];
}

/**
 * Get all notes for the relation picker (excluding a specific note)
 */
export async function getAllNotesForSelection(
	db: Database,
	excludeNoteId?: string,
) {
	const query = db
		.select({
			id: notes.id,
			title: notes.title,
		})
		.from(notes);

	if (excludeNoteId) {
		return await query.where(ne(notes.id, excludeNoteId)).all();
	}

	return await query.all();
}

type Write = BatchItem<"sqlite">;

/**
 * Store a relation as one row whatever note it was saved from:
 * the smaller id always goes in `noteId`.
 */
function relationRow(a: string, b: string) {
	return a < b
		? { noteId: a, relatedNoteId: b }
		: { noteId: b, relatedNoteId: a };
}

/**
 * The writes that replace every relation of a note with `relatedNoteIds`.
 * Ids of the note itself or of notes that do not exist are dropped, so a
 * stale id cannot fail the foreign key and abort the whole save.
 */
async function relationWrites(
	db: Database,
	noteId: string,
	relatedNoteIds: string[],
): Promise<Write[]> {
	const candidates = relatedNoteIds.filter((id) => id !== noteId);
	const existing =
		candidates.length > 0
			? await db
					.select({ id: notes.id })
					.from(notes)
					.where(inArray(notes.id, candidates))
					.all()
			: [];

	const writes: Write[] = [
		db
			.delete(noteRelations)
			.where(
				or(
					eq(noteRelations.noteId, noteId),
					eq(noteRelations.relatedNoteId, noteId),
				),
			),
	];
	if (existing.length > 0) {
		writes.push(
			db
				.insert(noteRelations)
				.values(existing.map(({ id }) => relationRow(noteId, id)))
				.onConflictDoNothing(),
		);
	}
	return writes;
}

/** Run writes as one D1 batch: they all apply or none does. */
async function runAtomically(
	db: Database,
	[first, ...rest]: [Write, ...Write[]],
) {
	await db.batch([first, ...rest]);
}

/**
 * Update a note and, when given, replace its relations, in one transaction.
 * updatedAt is set by hand: column defaults only apply on INSERT.
 */
export async function updateNote(
	db: Database,
	noteId: string,
	data: NoteUpdateData,
	relatedNoteIds?: string[],
) {
	const now = new Date().toISOString();
	const update = db
		.update(notes)
		.set({
			title: data.title,
			topicId: data.topicId,
			content: data.content,
			status: data.status,
			updatedAt: now,
		})
		.where(eq(notes.id, noteId));

	const relations =
		relatedNoteIds === undefined
			? []
			: await relationWrites(db, noteId, relatedNoteIds);
	await runAtomically(db, [update, ...relations]);

	return await getNote(db, noteId);
}

/**
 * Create a note with its relations, in one transaction
 * (createdAt and updatedAt are set by DB default).
 */
export async function createNote(
	db: Database,
	noteId: string,
	data: NoteUpdateData,
	relatedNoteIds: string[] = [],
) {
	const insert = db.insert(notes).values({
		id: noteId,
		title: data.title,
		topicId: data.topicId,
		content: data.content,
		status: data.status,
	});
	const relations = await relationWrites(db, noteId, relatedNoteIds);
	await runAtomically(db, [insert, ...relations]);

	return await getNote(db, noteId);
}

/**
 * Sync note with LWW (Last-Write-Wins) conflict resolution
 * Compares client timestamp with server timestamp
 */
export async function syncNote(
	db: Database,
	noteId: string,
	data: NoteUpdateData,
	clientUpdatedAt: number,
	relatedNoteIds?: string[],
): Promise<SyncResponse> {
	// Get current server state
	const serverNote = await getNote(db, noteId);

	if (!serverNote) {
		return {
			success: false,
			error: "Note not found",
		};
	}

	const serverUpdatedAt = parseServerTimestamp(serverNote.updatedAt);

	// LWW: Compare timestamps
	if (serverUpdatedAt > clientUpdatedAt) {
		// Server wins - return conflict with server data
		const relatedIds = await getRelatedNoteIds(db, noteId);
		return {
			success: true,
			conflict: true,
			note: {
				...serverNote,
				relatedNoteIds: relatedIds,
			},
		};
	}

	// Client wins - update the note and its relations together
	const updatedNote = await updateNote(db, noteId, data, relatedNoteIds);

	if (!updatedNote) {
		return {
			success: false,
			error: "Failed to update note",
		};
	}

	const relatedIds = await getRelatedNoteIds(db, noteId);

	return {
		success: true,
		note: {
			...updatedNote,
			relatedNoteIds: relatedIds,
		},
	};
}
