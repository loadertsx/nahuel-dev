import { useId } from "react";
import { twMerge } from "tailwind-merge";
import { arc, CIRCLES, type Circle, type CircleName } from "./circles";

/**
 * One of the transmutation circles. It draws itself once; with `shared` it
 * also turns into the seal of the next page during view transitions.
 */
export function Seal({
	name,
	still = false,
	shared = false,
	className,
}: {
	name: CircleName;
	still?: boolean;
	shared?: boolean;
	className?: string;
}) {
	const id = useId();
	const { box, lines, marks, fills, texts, blood }: Circle = CIRCLES[name];
	return (
		<svg
			aria-hidden="true"
			viewBox={`${box[0]} ${box[1]} ${box[2]} ${box[2]}`}
			fill="none"
			stroke="currentColor"
			strokeLinejoin="round"
			strokeLinecap={blood ? "round" : "butt"}
			className={twMerge("seal", blood && "text-[var(--stone)]", className)}
			data-still={still}
			style={shared ? { viewTransitionName: "seal" } : undefined}
		>
			{lines.map(({ d, bold }, i) => (
				<path
					key={d}
					d={d}
					pathLength={1}
					className={bold ? "seal-line seal-bold" : "seal-line"}
					style={{ animationDelay: `${i * 0.12}s` }}
				/>
			))}
			{marks?.map(({ d, width }, i) => (
				<path
					key={d}
					d={d}
					pathLength={1}
					strokeWidth={width}
					className="seal-mark"
					style={{ animationDelay: `${(lines.length + i) * 0.1}s` }}
				/>
			))}
			<g className="seal-ink" fill="currentColor" stroke="none">
				{fills?.map((d) => (
					<path key={d} d={d} />
				))}
				{texts?.map(({ content, center, radius, angle, size }, i) => (
					<g key={content}>
						<path
							id={`${id}-${i}`}
							d={arc(radius, angle - 80, angle + 80, center)}
							fill="none"
						/>
						<text fontSize={size} fontStyle="italic" textAnchor="middle">
							<textPath href={`#${id}-${i}`} startOffset="50%">
								{content}
							</textPath>
						</text>
					</g>
				))}
			</g>
		</svg>
	);
}
