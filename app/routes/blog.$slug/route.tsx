import { data } from "react-router";
import { MarkdownView } from "~/components/markdown";
import database from "~/db";
import { formatDate, parseBlogDate } from "~/utils/dates";
import { markdownParser } from "~/utils/md.server";
import type { Route } from "../blog.$slug/+types/route";
import { getBlogPost } from "./queries.server";

export function headers(_: Route.HeadersArgs) {
	return {
		"Cache-Control": "private, max-age=3600",
	};
}

export async function loader({ params, context }: Route.LoaderArgs) {
	const db = database(context.cloudflare.env.BLOG_DB);
	const [post] = await getBlogPost(String(params.slug), db);
	const content = post?.content && markdownParser(post.content);
	const date = parseBlogDate(post?.date ?? null);

	return data({
		content,
		tags: post?.tags,
		title: post?.title,
		date: date ? formatDate(date, { long: true }) : null,
	});
}

export const meta = ({ data }: Route.MetaArgs) => {
	return [
		{ title: data?.title || "Loadertsx" },
		{ name: "description", content: `${data?.tags}` },
	];
};

export default function BlogId({ loaderData }: Route.ComponentProps) {
	const { content, tags, date } = loaderData;

	return (
		<div className="max-w-[680px] mx-auto pt-12 md:pt-24">
			<p className="text-[var(--muted)] mb-4">
				{[date, tags].filter(Boolean).join(" — ")}
			</p>
			<div className="folio folio-post">
				{content && <MarkdownView content={content} />}
			</div>
		</div>
	);
}
