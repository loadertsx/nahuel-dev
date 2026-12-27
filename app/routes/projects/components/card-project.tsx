import { ArmLink } from "~/components/alchemy/arm-link";

/** One project: its name on one side, what it is and where to find it on the other. */
export default function CardProject({
	title,
	content,
	deployLink,
	codeLink,
	tags,
}: {
	title: string;
	content: string;
	/** Omitted for projects without a public site (e.g. packages). */
	deployLink?: string;
	codeLink: string;
	tags: string[];
}) {
	return (
		<article className="grid md:grid-cols-2 gap-x-10 gap-y-3 py-10 md:py-14">
			<h2 className="text-[1.875rem] md:text-[2.25rem] leading-[1.1] max-w-[14em] text-balance">
				{title}
			</h2>
			<div className="space-y-3">
				<p className="text-[1.1875rem] leading-[1.5] text-pretty">{content}</p>
				<p className="text-[var(--muted)]">{tags.join(", ")}</p>
				<div className="flex gap-8 pt-2">
					{deployLink && <ArmLink href={deployLink}>Visit</ArmLink>}
					<ArmLink href={codeLink}>Source</ArmLink>
				</div>
			</div>
		</article>
	);
}
