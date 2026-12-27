import { data, Link } from "react-router";
import { twMerge } from "tailwind-merge";
import { ArmLink } from "~/components/alchemy/arm-link";
import { IndexRow } from "~/components/alchemy/index-row";
import { MarkdownView } from "~/components/markdown";
import database from "~/db";
import { formatDate, parseTimestamp } from "~/utils/dates";
import { markdownParser } from "~/utils/md.server";
import type { Route } from "../_.notes.$slug/+types/route";
import { getNote, getRelatedNotes, getTopicNotes } from "./queries.server";

export async function loader({ params, context }: Route.LoaderArgs) {
	const db = database(context.cloudflare.env.BLOG_DB);
	const note = await getNote(db, params.slug);
	if (!note) {
		throw new Response("Not Found", { status: 404 });
	}

	const [relatedNotes, volume] = await Promise.all([
		getRelatedNotes(db, params.slug),
		getTopicNotes(db, note.topicId),
	]);
	const index = volume.findIndex((n) => n.id === params.slug);
	const date = parseTimestamp(note.createdAt);

	return data({
		title: note.title,
		content: note.content && markdownParser(note.content),
		topic: { id: note.topicId, name: note.topicName },
		date: date ? formatDate(date, { long: true }) : null,
		previous: volume[index - 1] ?? null,
		next: volume[index + 1] ?? null,
		relatedNotes,
	});
}

export const meta = ({ data }: Route.MetaArgs) => {
	return [
		{ title: data?.title || "Loadertsx" },
		{ name: "description", content: `${data?.title}` },
	];
};

function Neighbour({
	label,
	note,
	className,
}: {
	label: string;
	note: { id: string; title: string };
	className?: string;
}) {
	return (
		<div className={twMerge("flex flex-col gap-1", className)}>
			<span className="text-[var(--muted)]">{label}</span>
			<ArmLink to={`/notes/${note.id}`}>{note.title}</ArmLink>
		</div>
	);
}

export default function NoteId({ loaderData }: Route.ComponentProps) {
	const { title, content, topic, date, previous, next, relatedNotes } =
		loaderData;

	return (
		<div className="max-w-[680px] mx-auto pt-12 md:pt-24">
			<p className="text-[var(--muted)]">
				<Link
					to={`/notes?topic=${topic.id}`}
					viewTransition
					className="underline-hairline hover:text-[var(--ink)] transition-colors"
				>
					{topic.name}
				</Link>
				{date && `, ${date}`}
			</p>
			<h1 className="display-folio mt-4 mb-10 md:mb-14">{title}</h1>

			<div className="folio">
				{content && <MarkdownView content={content} />}
			</div>

			{relatedNotes.length > 0 && (
				<section className="pt-16 md:pt-20">
					<h2 className="text-[1.25rem] text-[var(--muted)] pb-3">
						Related notes
					</h2>
					<div className="divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
						{relatedNotes.map((note) => (
							<IndexRow
								key={note.relatedNoteId}
								to={`/notes/${note.relatedNoteId}`}
								title={note.title}
							/>
						))}
					</div>
				</section>
			)}

			{(previous || next) && (
				<nav
					aria-label="More in this topic"
					className="grid md:grid-cols-2 gap-8 mt-16 md:mt-20 pt-8 border-t border-[var(--rule)]"
				>
					{previous && <Neighbour label="Previous" note={previous} />}
					{next && (
						<Neighbour
							label="Next"
							note={next}
							className="md:col-start-2 md:items-end md:text-right"
						/>
					)}
				</nav>
			)}
		</div>
	);
}
