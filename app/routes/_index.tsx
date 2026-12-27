import { ArmLink } from "~/components/alchemy/arm-link";
import { Seal } from "~/components/alchemy/seal";
import { LazyGateScene } from "~/components/gate-scene/lazy-gate-scene";

import type { Route } from "./+types/_index";

export const meta: Route.MetaFunction = () => {
	return [
		{ title: "Loadertsx - Software Developer" },
		{
			name: "description",
			content:
				"Software developer crafting thoughtful web experiences. Building products with React, TypeScript, and modern web technologies.",
		},
	];
};

const STEPS = [
	{
		seal: "comprehension",
		title: "Comprehension",
		body: "Understand the problem, the people and the constraints before a single line is written.",
	},
	{
		seal: "deconstruction",
		title: "Deconstruction",
		body: "Break it into simple, honest parts. Keep only what earns its place.",
	},
	{
		seal: "reconstruction",
		title: "Reconstruction",
		body: "Rebuild it as a product that feels inevitable — nothing lost, nothing wasted.",
	},
] as const;

export default function Index() {
	return (
		<>
			{/* The Gate, alone in the white void */}
			<section className="flex flex-col items-center text-center">
				{/* The stage is wider than the text column, so no arm is cut off. */}
				<LazyGateScene className="w-screen h-[min(84vw,60svh)]" />
				<h1 className="display text-balance">
					Building products with intention
				</h1>
				<p className="max-w-[30em] mt-5 text-[1.25rem] md:text-[1.375rem] leading-[1.45] text-[var(--muted)] text-pretty">
					I'm a software developer. I craft web experiences that feel natural
					and work beautifully, currently with React, TypeScript and the modern
					web platform.
				</p>
				<div className="flex gap-10 mt-7">
					<ArmLink to="/projects">View my work</ArmLink>
					<ArmLink to="/blog">Read the blog</ArmLink>
				</div>
			</section>

			{/* The three steps of alchemy */}
			<section className="pt-32 md:pt-48">
				<h2 className="text-[2.25rem] md:text-[3rem] leading-[1.1] text-balance">
					To build something, I first take it apart.
				</h2>
				<ol className="grid md:grid-cols-3 gap-x-14 lg:gap-x-20 gap-y-10 pt-12 md:pt-20">
					{STEPS.map((step) => (
						<li
							key={step.title}
							className="grid grid-cols-[96px_1fr] md:block gap-6 items-center"
						>
							<Seal name={step.seal} still className="w-full max-w-[280px]" />
							<div>
								<h3 className="text-[1.75rem] md:pt-8">{step.title}</h3>
								<p className="max-w-[24em] pt-1.5 text-[1.1875rem] leading-[1.45] text-[var(--muted)] text-pretty">
									{step.body}
								</p>
							</div>
						</li>
					))}
				</ol>
			</section>
		</>
	);
}
