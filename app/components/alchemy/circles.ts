/**
 * The transmutation circles of Fullmetal Alchemist, redrawn as vectors. They
 * are plain data, shared by the SVG seals and the floor under the Gate.
 * Each one is drawn around its own centre, at (0, 0).
 */

type Point = readonly [x: number, y: number];

export type Circle = {
	/** The square that holds the drawing: left, top, side. */
	box: readonly [x: number, y: number, side: number];
	/** Construction lines. `bold` ones are the heavier strokes. */
	lines: { d: string; bold?: boolean }[];
	/** Hand-drawn symbols, whose stroke grows with the drawing. */
	marks?: { d: string; width: number }[];
	/** Solid shapes. */
	fills?: string[];
	/** Writing that runs clockwise around a circle, centred on `angle`. */
	texts?: {
		content: string;
		center: Point;
		radius: number;
		angle: number;
		size: number;
	}[];
	/** Drawn in blood rather than in ink. */
	blood?: boolean;
};

const n = (value: number) => Number(value.toFixed(1));

function polar(radius: number, degrees: number, [cx, cy]: Point = [0, 0]) {
	const a = (degrees * Math.PI) / 180;
	return [n(cx + radius * Math.cos(a)), n(cy + radius * Math.sin(a))] as const;
}

function ring(r: number, [x, y]: Point = [0, 0]) {
	return `M${n(x)} ${n(y - r)}a${r} ${r} 0 1 1 0 ${2 * r}a${r} ${r} 0 1 1 0 ${-2 * r}`;
}

/** A clockwise arc between two angles, in degrees. */
export function arc(r: number, from: number, to: number, center?: Point) {
	const [x1, y1] = polar(r, from, center);
	const [x2, y2] = polar(r, to, center);
	return `M${x1} ${y1}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
}

function path(points: Point[], close = false) {
	return `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}${close ? "Z" : ""}`;
}

const shape = (...points: Point[]) => path(points, true);

/** A line along a radius. */
const spoke = (angle: number, from: number, to: number) =>
	path([polar(from, angle), polar(to, angle)]);

/** The angle at which two circles meet, seen from the centre of the first. */
function crossing(r: number, distance: number, otherRadius: number) {
	const cos = (r ** 2 + distance ** 2 - otherRadius ** 2) / (2 * r * distance);
	return (Math.acos(cos) * 180) / Math.PI;
}

/* ---- The Elrics' human transmutation: the circle that opens the Gate ---- */

const HEX = 553;
const NODE = 276;
const NODE_R = 89;
/** Corners of the triangle, and the nodes in the middle of its sides. */
const CORNERS = [-150, -30, 90];
const NODES = [-90, 30, 150];
const BAND = [204, 272] as const;

function humanTransmutation(): Circle {
	const inner = 456;
	const [near, far] = BAND.map((r) => crossing(inner, HEX, r));
	const behind = crossing(247, NODE, NODE_R);
	return {
		box: [-700, -700, 1400],
		lines: [
			{ d: ring(686), bold: true },
			{ d: ring(659), bold: true },
			{ d: ring(HEX), bold: true },
			{
				d: shape(...[-90, -30, 30, 90, 150, 210].map((a) => polar(HEX, a))),
			},
			// the triangle, open where the nodes sit
			{
				d: [
					path([polar(HEX, -150), [-NODE_R, -276.5]]),
					path([[NODE_R, -276.5], polar(HEX, -30)]),
					...[
						[-30, 30],
						[90, 150],
					].map(([corner, node]) =>
						sideAroundNode(polar(HEX, corner), polar(NODE, node)),
					),
					...[
						[90, 30],
						[-150, 150],
					].map(([corner, node]) =>
						sideAroundNode(polar(HEX, corner), polar(NODE, node)),
					),
				].join(""),
				bold: true,
			},
			// the written bands around each corner
			{
				d: CORNERS.map((a) =>
					arc(BAND[1], a + 120, a + 240, polar(HEX, a)),
				).join(""),
				bold: true,
			},
			{
				d: CORNERS.map((a) =>
					arc(BAND[0], a + 120, a + 240, polar(HEX, a)),
				).join(""),
			},
			// the inner circle passes under the bands
			{
				d: CORNERS.map(
					(a) =>
						arc(inner, a - near, a + near) + arc(inner, a + far, a + 120 - far),
				).join(""),
			},
			{
				d: [
					...NODES.map(
						(a) => spoke(a, HEX, NODE + NODE_R) + spoke(a, NODE - NODE_R, 165),
					),
					...CORNERS.map(
						(a) => spoke(a, HEX, HEX - BAND[0]) + spoke(a, HEX - BAND[1], 165),
					),
					...[-90, -30, 30].map((a) =>
						path([polar(133, a), polar(133, a + 180)]),
					),
				].join(""),
			},
			{ d: NODES.map((a) => ring(NODE_R, polar(NODE, a))).join("") },
			// a broken line behind the nodes
			{
				d: NODES.flatMap((a) =>
					Array.from({ length: 12 }, (_, i) => {
						const start = a + behind + 2 + i * ((116 - 2 * behind) / 12);
						return arc(247, start, start + 4);
					}),
				).join(""),
			},
			{ d: ring(165) + ring(133) },
		],
		marks: [
			{
				d: "M0-631V-568M-51-594H49M25-614H-12C-53-614-53-571-12-571H25",
				width: 10,
			},
			{ d: arc(29, 13, 290, [532, -300]), width: 11 },
			{
				d: "M551 297C530 299 519 288 520 274C521 258 535 250 547 253C556 256 561 262 562 268M558 277 568 263M503 294 550 318M527 299 514 326M501 299 510 289M544 322 551 311M506 323 520 331",
				width: 8,
			},
			{
				d: "M0 567V627M-26 597H26M-19 578 19 616M19 578-19 616",
				width: 8,
			},
			{
				d: `${ring(22.6, [-533, 304])}M-512 316-478 332M-488 316-478 332-499 335`,
				width: 7,
			},
			{
				d: `${ring(18, [-542, -302])}M-526-291-500-279M-507-305-524-272M-495-289-504-271`,
				width: 7,
			},
			{
				d: `${ring(30, [0, -287])}M-43-302C-34-348 34-348 43-302M-60-312-40-301M60-312 40-301M-14-262-40-230M14-262 40-230M-54-239-26-221M54-239 26-221`,
				width: 11,
			},
			{
				d: `${ring(26, [233, 133])}M242 90 179 100 198 157M179 100 211 120M258 140C275 128 290 124 308 123M312 111 307 137M253 156C252 172 253 186 259 200M250 206 274 192`,
				width: 10,
			},
			{
				d: `${arc(43, 0, 307, [-262, 146])}M-236 111-242 72H-262M-219 146-182 167-193 187M-293 167-242 139M-279 137-242 139-259 167`,
				width: 11,
			},
		],
		fills: [ring(10, [532, -300]), ring(8, [-533, 304])],
		// George Ripley, "Recapitulation of the Twelve Gates" (1591)
		texts: [
			...[
				"pale and black with false citrine",
				"imperfect white and red",
				"the peacock's feathers, the rainbow",
				"the spotted panther, the lion green",
				"the crow's bill, blue as lead",
				"these shall appear before thee",
			].map((content, i) => ({
				content,
				center: [0, 0] as const,
				radius: 578,
				angle: -60 + i * 60,
				size: 34,
			})),
			...[
				"after the perfect white, grey and",
				"perfect white, and many more",
				"then shall appear the body red",
			].map((content, i) => ({
				content,
				center: polar(HEX, CORNERS[i]),
				radius: 226,
				angle: CORNERS[i] + 180,
				size: 32,
			})),
		],
	};
}

/** Half a side of the triangle: from a corner to the edge of a node. */
function sideAroundNode(corner: Point, node: Point) {
	const dx = node[0] - corner[0];
	const dy = node[1] - corner[1];
	const k = 1 - NODE_R / Math.hypot(dx, dy);
	return path([corner, [corner[0] + dx * k, corner[1] + dy * k]]);
}

/* ---- Roy Mustang's gloves ---- */

const flame: Circle = {
	box: [-404, -438, 808],
	lines: [
		{
			// both circles run behind the triangles and the flame
			d: [
				arc(367, -82.7, -42.3),
				arc(367, -40.3, 40.2),
				arc(367, 42.1, 137.9),
				arc(367, 139.8, 220.3),
				arc(367, 222.3, 262.7),
			].join(""),
		},
		{
			d: [
				arc(320, -81.5, -50.5),
				arc(320, -37.3, 37.3),
				arc(320, 50.2, 129.8),
				arc(320, 142.7, 217.3),
				arc(320, 230.5, 261.5),
			].join(""),
		},
		{ d: shape([-282, -247], [282, -247], [0, 246]) },
		{ d: shape([0, -247], [282, 246], [-282, 246]) },
		{ d: shape([0, -187], [92, -29], [-92, -29]) },
		{ d: "M-200-104H-83M83-104H200M-200 103H-83M83 103H200" },
		{ d: arc(48, -75, 255, [0, -344]) + ring(20, [0, -344]) },
		{
			d: "M-12.4-390.4C-22-396-27-406-23-419C-20-411-16-406-11-404C-17-414-17-422-11-429C-8-420-3-413 2-409C2-416 5-421 11-423C10-418 13-415 17-419C18-411 14-407 18-402C21-398 18-393 12.4-390.4",
		},
	],
	marks: [
		{
			d: "M-52 268C-40 267-36 272-36 281C-36 290-40 295-52 294M0 257C12 258 19 264 18 272M0 304C12 303 19 297 18 290",
			width: 4,
		},
	],
	// the salamander
	fills: [
		"M-86 281C-86 268-74 268-66 272C-58 277-50 279-40 278C-20 277 0 267 14 267C24 267 30 276 40 278C52 276 62 271 72 274C84 278 82 292 64 294C74 290 78 282 70 279C60 276 52 283 38 285C30 288 24 295 14 295C0 295-20 285-40 284C-50 284-58 286-66 290C-74 294-86 294-86 281Z",
	],
};

/* ---- The circles the brothers draw every day ---- */

const edward: Circle = {
	box: [-270, -250, 540],
	lines: [
		{ d: ring(246) },
		{ d: ring(204) },
		{ d: shape([-245, -145], [245, -145], [0, 285]) },
		{ d: shape([0, -173], [150, 83], [-150, 83]) },
		{ d: "M0-204V-173M-150 83-177 98M150 83 177 98" },
	],
};

const alphonse: Circle = {
	box: [-266, -290, 532],
	lines: [
		{ d: ring(230) },
		{ d: ring(172) },
		{ d: shape([0, -282], [247, 147], [-247, 147]) },
		{ d: shape([-196, -113], [-71, -113], [-133.5, -5]) },
		{ d: shape([196, -113], [71, -113], [133.5, -5]) },
		{ d: shape([-62, 114], [62, 114], [0, 223]) },
		{ d: shape([-9, -223], [9, -223], [0, -180]) },
	],
};

/* ---- The first circle anyone learns, whole and in parts ---- */

const diamond = (r: number, [x, y]: Point = [0, 0]) =>
	shape([x, y - r], [x + r, y], [x, y + r], [x - r, y]);
const square = (r: number, [x, y]: Point = [0, 0]) =>
	shape([x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]);

const BASIC_BOX = [-262, -262, 524] as const;

const basic: Circle = {
	box: BASIC_BOX,
	lines: [
		{ d: ring(256) },
		{ d: ring(218) },
		{ d: diamond(256) },
		{ d: square(128) },
	],
};

const basicWhole: Circle = {
	box: BASIC_BOX,
	lines: [{ d: ring(256) }, { d: ring(218) }],
};

const basicParts: Circle = {
	box: BASIC_BOX,
	lines: [
		{ d: ring(130, [-124, -124]) },
		{ d: ring(111, [-124, -124]) },
		{ d: diamond(122, [132, 20]) },
		{ d: square(64, [-50, 160]) },
	],
};

/* ---- The blood seal that binds Alphonse's soul to the armour ---- */

const bloodSeal: Circle = {
	box: [-320, -320, 640],
	blood: true,
	lines: [],
	marks: [
		{
			d: "M5-284C165-284 290-150 290-4C290 152 166 276 8 276C-150 276-286 148-284-6C-282-160-150-284 5-284Z",
			width: 19,
		},
		{ d: "M-112-252Q133-139 242 148", width: 13 },
		{ d: "M165-230Q98 10 100 258", width: 12 },
		{ d: "M286-15Q84 104-78 262", width: 16 },
		{ d: "M242 148Q0 60-246 134", width: 13 },
		{ d: "M100 258Q-98 44-280-55", width: 12 },
		{ d: "M-78 262Q-108-10-112-252", width: 15 },
		{ d: "M-246 134Q-138-81 165-230", width: 14 },
		{ d: "M-280-55Q0-146 286-15", width: 12 },
		{
			d: "M5-306C2-240-10-170-34-112C4-84 46-46 48 4C48 54 2 66-14 38C-22 22-32 6-18-6",
			width: 17,
		},
	],
};

export const CIRCLES = {
	humanTransmutation: humanTransmutation(),
	flame,
	edward,
	alphonse,
	basic,
	basicWhole,
	basicParts,
	bloodSeal,
} satisfies Record<string, Circle>;

export type CircleName = keyof typeof CIRCLES;
