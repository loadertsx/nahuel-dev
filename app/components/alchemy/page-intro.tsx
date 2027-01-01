/** The opening of a section: its name, one paragraph, and its seal. */
export function PageIntro({
	title,
	lede,
	children,
}: {
	title: string;
	lede: React.ReactNode;
	/** The drawing that sits beside the title. */
	children: React.ReactNode;
}) {
	return (
		<header className="flex flex-col-reverse md:flex-row md:items-center md:justify-between gap-8 md:gap-12 pt-10 md:pt-16 pb-14 md:pb-24">
			<div className="space-y-5 md:space-y-6">
				<h1 className="display">{title}</h1>
				<p className="max-w-[30em] text-[1.25rem] md:text-[1.375rem] leading-[1.45] text-[var(--muted)] text-pretty">
					{lede}
				</p>
			</div>
			<div className="flex-none size-[150px] md:size-[260px] lg:size-[320px]">
				{children}
			</div>
		</header>
	);
}
