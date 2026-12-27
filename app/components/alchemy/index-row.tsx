import { Link } from "react-router";
import { ArmUnderline } from "./glyphs";

type Target = { to: string; href?: never } | { href: string; to?: never };

/**
 * One line of a list: a title, what it is about, and a short detail (usually
 * its date) on the far side.
 */
export function IndexRow({
	title,
	subtitle,
	detail,
	...target
}: Target & {
	title: string;
	subtitle?: string | null;
	detail?: string | null;
}) {
	const className =
		"group flex flex-col md:flex-row md:items-baseline md:justify-between gap-x-10 gap-y-1 py-5 md:py-6";
	const content = (
		<>
			<span className="flex flex-col gap-1.5 min-w-0">
				<span className="relative w-fit max-w-full text-[1.5rem] md:text-[1.75rem] leading-[1.2] tracking-[-0.01em] text-pretty [overflow-wrap:anywhere]">
					{title}
					<ArmUnderline />
				</span>
				{subtitle && <span className="text-[var(--muted)]">{subtitle}</span>}
			</span>
			{detail && (
				<span className="flex-none text-[var(--muted)]">{detail}</span>
			)}
		</>
	);

	if (target.href !== undefined) {
		const external = !target.href.startsWith("mailto:");
		return (
			<a
				href={target.href}
				className={className}
				target={external ? "_blank" : undefined}
				rel={external ? "noopener noreferrer" : undefined}
			>
				{content}
			</a>
		);
	}
	return (
		<Link to={target.to} prefetch="intent" viewTransition className={className}>
			{content}
		</Link>
	);
}
