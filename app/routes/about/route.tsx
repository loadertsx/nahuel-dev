import { PageIntro } from "~/components/alchemy/page-intro";
import type { Route } from "../about/+types/route";

export const meta: Route.MetaFunction = () => {
	return [
		{ title: "About - Loadertsx" },
		{ name: "description", content: "About Loadertsx - Software Developer" },
	];
};

const REAGENTS = [
	"React",
	"TypeScript",
	"Next.js",
	"Remix",
	"Tailwind",
	"Supabase",
	"Cloudflare",
];

function Chapter({
	title,
	children,
}: {
	title: string;
	children: React.ReactNode;
}) {
	return (
		<section className="grid md:grid-cols-[1fr_2fr] gap-x-10 gap-y-3 py-10 md:py-12 border-t border-[var(--rule)]">
			<h2 className="text-[1.75rem]">{title}</h2>
			<div className="max-w-[36em] space-y-4 text-[1.1875rem] md:text-[1.25rem] leading-[1.55] text-pretty">
				{children}
			</div>
		</section>
	);
}

export default function About() {
	return (
		<div>
			<PageIntro
				title="A bit about me"
				lede="Hello! I'm Loader, a software developer passionate about building products that people love to use."
			>
				<img
					src="/me.png"
					alt="Loader"
					className="size-full rounded-full border border-[var(--ink)] bg-white object-cover grayscale contrast-125"
					style={{ viewTransitionName: "seal" }}
				/>
			</PageIntro>

			<Chapter title="The craft">
				<p>
					I believe in the craft of software development — writing code that's
					not just functional, but elegant and maintainable.
				</p>
				<p>
					My expertise lies in the modern web stack: React, TypeScript, Next.js
					and Remix. I use Tailwind CSS to style my work with both precision and
					efficiency. Beyond the frontend, I enjoy working with databases and
					APIs, currently favoring tools like Supabase and Cloudflare's edge
					platform.
				</p>
			</Chapter>

			<Chapter title="My approach">
				<p>
					I care deeply about the details. Every interaction, every transition,
					every piece of feedback matters. Good software should feel invisible —
					it should work so naturally that users don't have to think about it.
				</p>
				<p>
					When I build products, I think about the person on the other side of
					the screen. What do they need? What might frustrate them? How can I
					make their experience just a little bit better?
				</p>
			</Chapter>

			<Chapter title="Currently">
				<p>
					I'm exploring the edges of what's possible on the web — from edge
					computing to AI integrations, from real-time collaboration to
					offline-first applications. The web platform keeps evolving, and I'm
					excited to evolve with it.
				</p>
			</Chapter>

			<Chapter title="Reagents">
				<p>The elements I transmute with most often.</p>
				<ul className="flex flex-wrap gap-x-6 gap-y-1 text-[1.5rem] md:text-[1.75rem] leading-[1.35]">
					{REAGENTS.map((name) => (
						<li key={name}>{name}</li>
					))}
				</ul>
			</Chapter>
		</div>
	);
}
