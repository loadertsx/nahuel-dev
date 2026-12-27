import { Suspense } from "react";
import { Await, data } from "react-router";
import { IndexRow } from "~/components/alchemy/index-row";
import { PageIntro } from "~/components/alchemy/page-intro";
import { Seal } from "~/components/alchemy/seal";
import { Volume } from "~/components/alchemy/volume";
import ListSkeleton from "~/components/list-skeleton";
import database from "~/db";
import { Auth } from "~/lib/auth/auth.server";
import { formatDate, parseBlogDate } from "~/utils/dates";
import type { Route } from "../_layout.blog/+types/route";
import { getAllBlogs } from "./queries.server";

export const meta = () => {
	return [
		{ title: "Blog - Loadertsx" },
		{
			name: "description",
			content: "Thoughts on web development and building products",
		},
	];
};

export function headers(_: Route.HeadersArgs) {
	return {
		"Cache-Control": "private, max-age=3600",
	};
}

export const loader = async ({ request, context }: Route.LoaderArgs) => {
	const authManager = await Auth.authManager(context.cloudflare.env.BLOG_DB);
	const _session = await authManager.api.getSession({
		headers: request.headers,
	});

	const db = database(context.cloudflare.env.BLOG_DB);
	const results = getAllBlogs(db);

	return data({ results });
};

type PostSummary = {
	id: string | null;
	title: string | null;
	date: string | null;
	tags: string | null;
};

/** Posts bound into volumes by year. */
function Codex({ posts }: { posts: PostSummary[] }) {
	const years = new Map<number, { post: PostSummary; date: Date | null }[]>();
	for (const post of posts) {
		const date = parseBlogDate(post.date);
		const year = date?.getUTCFullYear() ?? 0;
		const entries = years.get(year) ?? [];
		entries.push({ post, date });
		years.set(year, entries);
	}

	return [...years].map(([year, entries]) => (
		<Volume key={year} title={year ? String(year) : "Undated"}>
			{entries.map(({ post, date }) => (
				<IndexRow
					key={post.id}
					to={`/blog/${post.id}`}
					title={post.title ?? "Untitled"}
					subtitle={post.tags}
					detail={date ? formatDate(date) : null}
				/>
			))}
		</Volume>
	));
}

export default function Blog({ loaderData }: Route.ComponentProps) {
	const { results } = loaderData;

	return (
		<section>
			<PageIntro
				title="Codex"
				lede="Thoughts on React, TypeScript, and the craft of building for the web."
			>
				<Seal name="humanTransmutation" shared />
			</PageIntro>
			<Suspense fallback={<ListSkeleton />}>
				<Await resolve={results}>
					{(results) => <Codex posts={results ?? []} />}
				</Await>
			</Suspense>
		</section>
	);
}
