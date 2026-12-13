/**
 * Brute-force protection for the login endpoints.
 *
 * The /admin/login action calls Better Auth's server API directly, which
 * bypasses Better Auth's own rate limiter, and that limiter keeps its counters
 * in isolate memory anyway. Limiting here, before React Router runs, covers
 * both login paths with Cloudflare's Rate Limiting binding.
 */
export function isLoginAttempt(request: Request): boolean {
	if (request.method !== "POST") return false;
	const { pathname } = new URL(request.url);
	return (
		pathname === "/admin/login" ||
		pathname === "/admin/login.data" ||
		pathname.startsWith("/api/auth/sign-in")
	);
}

export async function limitLoginAttempt(
	request: Request,
	limiter: RateLimit,
): Promise<Response | null> {
	if (!isLoginAttempt(request)) return null;

	// Set by Cloudflare's edge; clients cannot override it.
	const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
	const { success } = await limiter.limit({ key: `login:${ip}` });
	if (success) return null;

	return new Response("Too many login attempts. Try again in a minute.", {
		status: 429,
		headers: { "Content-Type": "text/plain", "Retry-After": "60" },
	});
}
