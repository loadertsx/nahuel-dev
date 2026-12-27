import { data, Link, useOutletContext } from "react-router";
import { twMerge } from "tailwind-merge";
import { Stone } from "~/components/alchemy/glyphs";
import { IndexRow } from "~/components/alchemy/index-row";
import { PageIntro } from "~/components/alchemy/page-intro";
import { Seal } from "~/components/alchemy/seal";
import { Volume } from "~/components/alchemy/volume";
import database from "~/db";
import { formatMonth, parseTimestamp } from "~/utils/dates";
import type { Route } from "./+types/route";
import { getNotes } from "./queries.server";

type OutletContext = {
	topics: Array<{ id: string; name: string }>;
};

export async function loader({ context, request }: Route.LoaderArgs) {
	const url = new URL(request.url);
	const topic = url.searchParams.get("topic") ?? "";
	const db = database(context.cloudflare.env.BLOG_DB);
	const notes = await getNotes(db, topic);

	return data({ topic, notes });
}

export const meta: Route.MetaFunction = ({ matches }) => {
	const parentData = matches.find((m) => m?.id === "routes/_layout.notes")
		?.data as { topics: Array<{ name: string }> } | undefined;
	const topics = parentData?.topics || [];

	return [
		{ title: "Notes - Loadertsx" },
		{
			name: "description",
			content: topics.map((topic) => topic.name).join(", "),
		},
	];
};

function TopicLink({
	to,
	label,
	selected,
}: {
	to: string;
	label: string;
	selected: boolean;
}) {
	return (
		<Link
			to={to}
			preventScrollReset
			aria-current={selected ? "page" : undefined}
			className={twMerge(
				"inline-flex items-center gap-2 min-h-11 text-[1.1875rem] transition-colors",
				selected
					? "text-[var(--ink)]"
					: "text-[var(--muted)] hover:text-[var(--ink)]",
			)}
		>
			{selected && <Stone />}
			{label}
		</Link>
	);
}

export default function Notes({ loaderData }: Route.ComponentProps) {
	const { notes, topic } = loaderData;
	const { topics } = useOutletContext<OutletContext>();

	// Bind the notes into volumes, one per topic, oldest first.
	const volumes = topics
		.map((t) => ({
			...t,
			notes: notes.filter((note) => note.topicId === t.id).reverse(),
		}))
		.filter((v) => v.notes.length > 0);

	return (
		<section>
			<PageIntro
				title="Grimoire"
				lede="Quick references and learnings, bound into volumes by topic."
			>
				<Seal name="pentagram" shared />
			</PageIntro>

			<nav aria-label="Topics" className="flex flex-wrap gap-x-7 pb-6 md:pb-8">
				<TopicLink to="/notes" label="All" selected={!topic} />
				{topics.map((t) => (
					<TopicLink
						key={t.id}
						to={`/notes?topic=${t.id}`}
						label={t.name}
						selected={topic === t.id}
					/>
				))}
			</nav>

			{volumes.map((volume) => (
				<Volume key={volume.id} title={volume.name}>
					{volume.notes.map((note) => {
						const date = parseTimestamp(note.createdAt);
						return (
							<IndexRow
								key={note.id}
								to={`/notes/${note.id}`}
								title={note.title}
								detail={date ? formatMonth(date) : null}
							/>
						);
					})}
				</Volume>
			))}
			{volumes.length === 0 && (
				<p className="italic text-[var(--muted)]">
					This volume is still blank.
				</p>
			)}
		</section>
	);
}
