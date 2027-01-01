// Everything is parsed and printed in UTC, so the server and the browser
// always agree on the day.

/** "Feb 10", or "February 10, 2025" with `long`. */
export function formatDate(date: Date, { long = false } = {}) {
	return date.toLocaleDateString("en-US", {
		timeZone: "UTC",
		day: "numeric",
		month: long ? "long" : "short",
		year: long ? "numeric" : undefined,
	});
}

/** "Feb 2025" */
export function formatMonth(date: Date) {
	return date.toLocaleDateString("en-US", {
		timeZone: "UTC",
		month: "short",
		year: "numeric",
	});
}

/** Blog dates are stored as dd/mm/yy. */
export function parseBlogDate(value: string | null): Date | null {
	if (!value) return null;
	const [day, month, year] = value.trim().split("/");
	if (!day || !month || !year) return null;
	const fullYear = year.length === 2 ? `20${year}` : year;
	const date = new Date(
		Date.UTC(Number(fullYear), Number(month) - 1, Number(day)),
	);
	return Number.isNaN(date.getTime()) ? null : date;
}

/** Note timestamps are stored as "YYYY-MM-DD HH:MM:SS" (UTC). */
export function parseTimestamp(value: string | null): Date | null {
	if (!value) return null;
	const date = new Date(`${value.replace(" ", "T")}Z`);
	return Number.isNaN(date.getTime()) ? null : date;
}
