import { z } from "zod";

export const noteSchema = z.object({
	title: z
		.string()
		.trim()
		.min(1, "Title is required")
		.max(200, "Title too long"),
	topicId: z.string().min(1, "Topic is required"),
	content: z.string().default(""),
	status: z.enum(["draft", "published"]).default("draft"),
});

export type NoteFormData = z.infer<typeof noteSchema>;

/**
 * The `relatedNoteIds` form field: a JSON array of note ids.
 * A missing field means no relations; malformed JSON fails validation.
 */
export const relatedNoteIdsSchema = z.preprocess(
	(raw) => {
		if (raw === null || raw === undefined || raw === "") return [];
		if (typeof raw !== "string") return raw;
		try {
			return JSON.parse(raw);
		} catch {
			return raw;
		}
	},
	z
		.array(z.string().min(1))
		.max(50, "Too many related notes")
		.transform((ids) => [...new Set(ids)]),
);
