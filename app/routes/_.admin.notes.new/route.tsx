import { data } from "react-router";
import { NoteForm } from "~/components/admin/NoteForm";
import database from "~/db";
import { requireAdmin } from "~/lib/auth/require-admin.server";
import { getTopics } from "~/lib/queries/topics.server";
import { noteSchema, relatedNoteIdsSchema } from "~/lib/schemas/note";
import type { Route } from "./+types/route";
import {
	createNote,
	getAllNotesForSelection,
	getRelatedNoteIds,
} from "../admin.notes.$noteId/queries.server";

export async function loader({ request, context }: Route.LoaderArgs) {
	await requireAdmin(request, context.cloudflare.env.BLOG_DB);
	const db = database(context.cloudflare.env.BLOG_DB);

	const [topics, allNotes] = await Promise.all([
		getTopics(db),
		getAllNotesForSelection(db),
	]);

	return data({ topics, allNotes });
}

export async function action({ request, context }: Route.ActionArgs) {
	await requireAdmin(request, context.cloudflare.env.BLOG_DB);
	const formData = await request.formData();

	const intent = formData.get("intent");
	if (intent !== "create") {
		return data({ error: "Invalid intent" }, { status: 400 });
	}

	const title = formData.get("title") as string;
	const topicId = formData.get("topicId") as string;
	const content = formData.get("content") as string;
	const status = formData.get("status") as string;
	const relatedNoteIdsRaw = formData.get("relatedNoteIds") as string;

	const result = noteSchema.safeParse({ title, topicId, content, status });
	if (!result.success) {
		const fieldErrors = result.error.flatten().fieldErrors;
		return data({ error: "Validation failed", fieldErrors }, { status: 400 });
	}

	const relatedNoteIds = relatedNoteIdsSchema.safeParse(relatedNoteIdsRaw);
	if (!relatedNoteIds.success) {
		return data({ error: "Invalid relatedNoteIds" }, { status: 400 });
	}

	const db = database(context.cloudflare.env.BLOG_DB);
	const noteId = crypto.randomUUID();
	const createdNote = await createNote(
		db,
		noteId,
		result.data,
		relatedNoteIds.data,
	);
	if (!createdNote) {
		return data({ error: "Failed to create note" }, { status: 500 });
	}

	// Return the created note for sync confirmation
	return data({
		success: true,
		note: {
			id: noteId,
			title: createdNote.title,
			content: createdNote.content,
			topicId: createdNote.topicId,
			status: createdNote.status,
			createdAt: createdNote.createdAt,
			updatedAt: createdNote.updatedAt,
			relatedNoteIds: await getRelatedNoteIds(db, noteId),
		},
	});
}

export default function NewNote({ loaderData }: Route.ComponentProps) {
	const { topics, allNotes } = loaderData;

	return (
		<NoteForm mode="create" noteId="new" topics={topics} allNotes={allNotes} />
	);
}
