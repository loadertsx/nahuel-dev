/** A group of rows under a shared heading: a year of posts, a topic of notes. */
export function Volume({
	title,
	children,
}: {
	title: string;
	children: React.ReactNode;
}) {
	return (
		<section className="grid md:grid-cols-[1fr_3fr] gap-x-10 pt-8 md:pt-0 md:pb-14 md:border-t border-[var(--rule)]">
			<h2 className="text-[1.375rem] md:text-[1.75rem] leading-[1.2] text-[var(--muted)] pb-3 md:py-6">
				{title}
			</h2>
			<div className="min-w-0 divide-y divide-[var(--rule)] border-t md:border-t-0 border-[var(--rule)]">
				{children}
			</div>
		</section>
	);
}
