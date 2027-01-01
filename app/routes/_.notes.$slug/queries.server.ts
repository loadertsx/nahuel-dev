import { and, asc, eq, or, sql } from "drizzle-orm";
import type { Database } from "~/db";
import { noteRelations } from "~/db/schemas/note-relations";
import { notes } from "~/db/schemas/notes";
import { topics } from "~/db/schemas/topics";

export async function getNote(db: Database, noteId: string) {
	return await db
		.select({
			title: notes.title,
			content: notes.content,
			createdAt: notes.createdAt,
			topicId: notes.topicId,
			topicName: topics.name,
		})
		.from(notes)
		.innerJoin(topics, eq(notes.topicId, topics.id))
		.where(and(eq(notes.id, noteId), eq(notes.status, "published")))
		.get();
}

/** Published notes of one topic in reading order (oldest first). */
export async function getTopicNotes(db: Database, topicId: string) {
	return await db
		.select({ id: notes.id, title: notes.title })
		.from(notes)
		.where(and(eq(notes.topicId, topicId), eq(notes.status, "published")))
		.orderBy(asc(notes.createdAt))
		.all();
}

/**
 * Published notes related to a note. A relation is one undirected pair,
 * so the note may be in either column: join on the other one.
 */
export async function getRelatedNotes(db: Database, noteId: string) {
	const otherNoteId = sql`CASE WHEN ${noteRelations.noteId} = ${noteId}
		THEN ${noteRelations.relatedNoteId} ELSE ${noteRelations.noteId} END`;

	return await db
		.selectDistinct({ relatedNoteId: notes.id, title: notes.title })
		.from(noteRelations)
		.innerJoin(notes, eq(notes.id, otherNoteId))
		.where(
			and(
				or(
					eq(noteRelations.noteId, noteId),
					eq(noteRelations.relatedNoteId, noteId),
				),
				// Only published notes: a relation to a draft must not leak its title.
				eq(notes.status, "published"),
			),
		)
		.orderBy(asc(notes.title))
		.all();
}
