import { CanvasTexture, SRGBColorSpace } from "three";
import { CIRCLES, type Circle } from "~/components/alchemy/circles";

export type Palette = {
	stone: string;
	ink: string;
	arms: string;
};

export const PALETTES: Record<"light" | "dark", Palette> = {
	light: { stone: "#f1efea", ink: "#0a0a0a", arms: "#0a0a0a" },
	dark: { stone: "#3a3a3a", ink: "#f2f2f2", arms: "#f5f5f5" },
};

function canvas(width: number, height: number) {
	const c = document.createElement("canvas");
	c.width = width;
	c.height = height;
	const ctx = c.getContext("2d");
	if (!ctx) throw new Error("2D canvas not available");
	return { c, ctx };
}

/** Writes clockwise around a circle, centred on `angle` (degrees). */
function textOnArc(
	ctx: CanvasRenderingContext2D,
	{
		content,
		center,
		radius,
		angle,
		size,
	}: NonNullable<Circle["texts"]>[number],
) {
	ctx.font = `italic ${size}px "EB Garamond", Georgia, serif`;
	const widths = [...content].map((char) => ctx.measureText(char).width);
	const total = widths.reduce((sum, width) => sum + width, 0);
	let a = (angle * Math.PI) / 180 - total / 2 / radius;
	[...content].forEach((char, i) => {
		const half = widths[i] / 2 / radius;
		a += half;
		ctx.save();
		ctx.translate(center[0], center[1]);
		ctx.rotate(a + Math.PI / 2);
		ctx.fillText(char, 0, -radius);
		ctx.restore();
		a += half;
	});
}

/**
 * The human transmutation circle, the one that opens the Gate, drawn on a
 * transparent floor texture.
 */
export function makeCircleTexture(p: Palette) {
	const S = 2048;
	const { c, ctx } = canvas(S, S);
	const { box, lines, marks, fills, texts }: Circle =
		CIRCLES.humanTransmutation;
	ctx.scale(S / box[2], S / box[2]);
	ctx.translate(-box[0], -box[1]);
	ctx.strokeStyle = p.ink;
	ctx.fillStyle = p.ink;
	ctx.textAlign = "center";

	for (const { d, bold } of lines) {
		ctx.lineWidth = bold ? 7 : 4;
		ctx.stroke(new Path2D(d));
	}
	for (const { d, width } of marks ?? []) {
		ctx.lineWidth = width;
		ctx.stroke(new Path2D(d));
	}
	for (const d of fills ?? []) ctx.fill(new Path2D(d));
	for (const text of texts ?? []) textOnArc(ctx, text);

	const tex = new CanvasTexture(c);
	tex.colorSpace = SRGBColorSpace;
	tex.anisotropy = 8;
	return tex;
}

const TREE: Record<string, [number, number]> = {
	K: [0.5, 0.08],
	Ch: [0.78, 0.2],
	Bi: [0.22, 0.2],
	Che: [0.78, 0.42],
	Ge: [0.22, 0.42],
	Ti: [0.5, 0.53],
	Ne: [0.78, 0.72],
	Ho: [0.22, 0.72],
	Ye: [0.5, 0.82],
	Ma: [0.5, 0.93],
};
const PATHS =
	"K-Ch K-Bi K-Ti Ch-Bi Ch-Ti Bi-Ti Ch-Che Bi-Ge Che-Ge Che-Ti Ge-Ti Che-Ne Ge-Ho Ti-Ne Ti-Ho Ti-Ye Ne-Ho Ne-Ye Ho-Ye Ne-Ma Ho-Ma Ye-Ma".split(
		" ",
	);

/**
 * The Tree of Life carving spanning both doors. Returns a colour map and a
 * bump map; each door samples its half via texture offset/repeat.
 */
export function makeDoorTextures(p: Palette) {
	const W = 1024;
	const H = 1536;
	const draw = (ctx: CanvasRenderingContext2D, bg: string, ink: string) => {
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, W, H);
		ctx.strokeStyle = ink;
		ctx.globalAlpha = 0.22;
		ctx.lineWidth = 1.5;
		for (let x = 40; x < W - 40; x += 9) {
			ctx.beginPath();
			ctx.moveTo(x, 40);
			ctx.lineTo(x, H - 40);
			ctx.stroke();
		}
		ctx.globalAlpha = 1;
		ctx.lineWidth = 8;
		ctx.strokeRect(24, 24, W - 48, H - 48);
		ctx.lineWidth = 3;
		ctx.strokeRect(44, 44, W - 88, H - 88);
		ctx.lineWidth = 12;
		ctx.lineCap = "round";
		for (const e of PATHS) {
			const [a, b] = e.split("-").map((k) => TREE[k]);
			ctx.beginPath();
			ctx.moveTo(a[0] * W, a[1] * H);
			ctx.lineTo(b[0] * W, b[1] * H);
			ctx.stroke();
		}
		for (const [x, y] of Object.values(TREE)) {
			ctx.fillStyle = bg;
			ctx.beginPath();
			ctx.arc(x * W, y * H, 58, 0, Math.PI * 2);
			ctx.fill();
			ctx.lineWidth = 10;
			ctx.stroke();
			ctx.lineWidth = 4;
			ctx.beginPath();
			ctx.arc(x * W, y * H, 26, 0, Math.PI * 2);
			ctx.stroke();
			ctx.lineWidth = 12;
		}
	};

	const color = canvas(W, H);
	draw(color.ctx, p.stone, p.ink);
	const bump = canvas(W, H);
	draw(bump.ctx, "#ffffff", "#000000");

	const map = new CanvasTexture(color.c);
	map.colorSpace = SRGBColorSpace;
	map.anisotropy = 8;
	const bumpMap = new CanvasTexture(bump.c);
	return { map, bumpMap };
}
