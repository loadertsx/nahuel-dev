import { CONTACT_LINKS } from "~/utils/contact";

export default function Footer() {
	return (
		<footer className="flex flex-col md:flex-row md:items-center md:justify-between gap-x-8 gap-y-2 mt-24 md:mt-36 pb-8 md:pb-10 text-[var(--muted)]">
			<p className="italic">One is all, all is one.</p>
			<div className="flex gap-7">
				{CONTACT_LINKS.map((link) => {
					const external = !link.href.startsWith("mailto:");
					return (
						<a
							key={link.href}
							href={link.href}
							target={external ? "_blank" : undefined}
							rel={external ? "noopener noreferrer" : undefined}
							className="inline-flex items-center min-h-11 hover:text-[var(--ink)] transition-colors"
						>
							{link.label}
						</a>
					);
				})}
			</div>
		</footer>
	);
}
