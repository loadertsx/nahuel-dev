import { twMerge } from "tailwind-merge";

/** Serpent devouring its tail — the logo mark. */
export function Ouroboros({ size = 22 }: { size?: number }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 40 40"
			width={size}
			height={size}
			className="flex-none"
		>
			<path
				d="M30.4 8.1A15.5 15.5 0 1 1 13 6.6"
				fill="none"
				stroke="currentColor"
				strokeWidth="3"
				strokeLinecap="round"
			/>
			<ellipse
				cx="21.2"
				cy="5.6"
				rx="3.6"
				ry="2.5"
				transform="rotate(14 21.2 5.6)"
				fill="currentColor"
			/>
		</svg>
	);
}

/** The Philosopher's Stone: the only red thing on the site. */
export function Stone({ className }: { className?: string }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 10 14"
			className={twMerge("h-[9px] w-auto flex-none", className)}
		>
			<path d="M5 0 10 7 5 14 0 7Z" fill="var(--stone)" />
		</svg>
	);
}

/**
 * One of the arms from behind the Gate. It crawls out and becomes the
 * underline of its (positioned) parent when the closest `.group` is hovered
 * or focused.
 */
export function ArmUnderline() {
	return (
		<span aria-hidden="true" className="arm">
			<svg
				aria-hidden="true"
				className="arm-body"
				viewBox="0 0 100 12"
				preserveAspectRatio="none"
			>
				<path
					d="M0 6C14 1 26 10 44 7 60 4 74 10 88 7 94 6 97 5 100 5"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.8"
					strokeLinecap="round"
					vectorEffect="non-scaling-stroke"
				/>
			</svg>
			<svg
				aria-hidden="true"
				className="arm-hand"
				viewBox="0 0 18 14"
				width="18"
				height="14"
				fill="currentColor"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			>
				<ellipse cx="5" cy="7" rx="4.2" ry="3" stroke="none" />
				<path d="M8 4.9 14.5 2.6M8.8 6.3l7.4-.7M8.8 7.8l7.4 1M8 9.2l5.8 2.4M5 4.4l1.8-3.2" />
			</svg>
		</span>
	);
}
