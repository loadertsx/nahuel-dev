import bodyFont from "@fontsource/eb-garamond/files/eb-garamond-latin-400-normal.woff2?url";
import Footer from "./components/footer";
import Header from "./components/header";
import "./app.css";
import {
	isRouteErrorResponse,
	Links,
	Meta,
	Navigate,
	Outlet,
	Scripts,
	ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import { THEME_SCRIPT, ThemeProvider } from "./utils/theme-provider";

// The rest of the fonts load on demand; this one is on every page.
export const links = () => [
	{
		rel: "preload",
		as: "font",
		type: "font/woff2",
		href: bodyFont,
		crossOrigin: "anonymous",
	},
];

export function Layout({ children }: { children: React.ReactNode }) {
	return (
		// The theme class is set by THEME_SCRIPT before React hydrates.
		<html lang="en" suppressHydrationWarning>
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				{/* Before any stylesheet: a script after one has to wait for it. */}
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: static string
					dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
				/>
				<Meta />
				<Links />
			</head>
			<body className="overflow-x-clip font-sans">
				<ThemeProvider>
					<div className="max-w-[1200px] mx-auto px-5 md:px-10 flex flex-col min-h-svh">
						<Header />
						<main className="flex-1">{children}</main>
						<Footer />
					</div>
				</ThemeProvider>
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

export default function App() {
	return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	// Redirect 404 errors to the custom 404 page
	if (isRouteErrorResponse(error) && error.status === 404) {
		return <Navigate to="/404" replace />;
	}

	let message = "Oops!";
	let details = "An unexpected error occurred.";
	let stack: string | undefined;

	if (isRouteErrorResponse(error)) {
		message = "Error";
		details = error.statusText || details;
	} else if (import.meta.env.DEV && error && error instanceof Error) {
		details = error.message;
		stack = error.stack;
	}

	return (
		<main className="pt-16 p-4 container mx-auto">
			<h1>{message}</h1>
			<p>{details}</p>
			{stack && (
				<pre className="w-full p-4 overflow-x-auto">
					<code>{stack}</code>
				</pre>
			)}
		</main>
	);
}
