const WIDTHS = ["62%", "48%", "71%", "55%", "40%"];

export default function ListSkeleton() {
	return (
		<div className="divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
			{WIDTHS.map((width) => (
				<div key={width} className="py-7">
					<div
						className="h-5 bg-[var(--rule)] animate-pulse"
						style={{ width }}
					/>
				</div>
			))}
		</div>
	);
}
