import { twMerge } from "tailwind-merge";

const C = 200;
const R = 190;

/** A regular polygon (or star, with `step` > 1) inscribed in a circle. */
function polygon(sides: number, radius: number, rotate = -90, step = 1) {
	const points = Array.from({ length: sides }, (_, i) => {
		const a = ((rotate + (i * step * 360) / sides) * Math.PI) / 180;
		return `${(C + radius * Math.cos(a)).toFixed(2)} ${(C + radius * Math.sin(a)).toFixed(2)}`;
	});
	return `M${points.join("L")}Z`;
}

function circle(radius: number, cx = C, cy = C) {
	return `M${cx} ${cy - radius}a${radius} ${radius} 0 1 1 0 ${2 * radius}a${radius} ${radius} 0 1 1 0 ${-2 * radius}`;
}

type Drawing = { lines: string[]; stone?: [x: number, y: number] };

/** One transmutation circle per section, all drawn with the same few parts. */
const SEALS = {
	/** Two triangles, as above so below: the circle under the Gate. */
	hexagram: {
		lines: [circle(R), polygon(3, R), polygon(3, R, 90), circle(R / 2)],
		stone: [C, C],
	},
	/** The squared circle, the emblem of the Philosopher's Stone. */
	squaredCircle: {
		lines: [
			circle(R),
			polygon(3, R),
			"M123.6 142.3h152.8V295H123.6Z",
			circle(76.4, C, 218.6),
		],
		stone: [C, 218.6],
	},
	/** The five-pointed array. */
	pentagram: {
		lines: [circle(R), polygon(5, R, -90, 2), circle(72.6)],
		stone: [C, C],
	},
	/** Two circles that share an equal part: equivalent exchange. */
	exchange: {
		lines: [circle(R), circle(95, 152.5), circle(95, 247.5)],
		stone: [C, C],
	},
	/** A circle that was never closed. The Stone fell out of it. */
	broken: {
		lines: ["M332.5 336.2A190 190 0 1 1 387.1 167", polygon(3, R)],
		stone: [372, 268],
	},
} satisfies Record<string, Drawing>;

/** Drawings of the three steps of alchemy, built from the same parts. */
const STEPS = {
	comprehension: { lines: [circle(R), circle(4)] },
	deconstruction: {
		lines: [
			"M118 20 200 162H36Z",
			"M236 62h128v128H236Z",
			circle(84, 122, 290),
			"M300 232l28 40-28 40-28-40Z",
		],
	},
	reconstruction: SEALS.squaredCircle,
} satisfies Record<string, Drawing>;

const DRAWINGS: Record<keyof typeof SEALS | keyof typeof STEPS, Drawing> = {
	...SEALS,
	...STEPS,
};

/**
 * A transmutation circle in hairlines. It draws itself once; with `shared` it
 * also turns into the seal of the next page during view transitions.
 */
export function Seal({
	name,
	still = false,
	shared = false,
	className,
}: {
	name: keyof typeof DRAWINGS;
	still?: boolean;
	shared?: boolean;
	className?: string;
}) {
	const { lines, stone } = DRAWINGS[name];
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 400 400"
			fill="none"
			stroke="currentColor"
			className={twMerge("seal", className)}
			data-still={still}
			style={shared ? { viewTransitionName: "seal" } : undefined}
		>
			{lines.map((d, i) => (
				<path
					key={d}
					d={d}
					pathLength={1}
					style={{ animationDelay: `${i * 0.18}s` }}
				/>
			))}
			{stone && (
				<path
					className="seal-stone"
					d={`M${stone[0]} ${stone[1] - 15}l11 15-11 15-11-15Z`}
				/>
			)}
		</svg>
	);
}
