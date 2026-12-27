import { Link, NavLink } from "react-router";
import { Theme, useTheme } from "~/utils/theme-provider";
import { Ouroboros, Stone } from "./alchemy/glyphs";

const LINKS = [
	{ href: "/projects", text: "Projects" },
	{ href: "/blog", text: "Blog" },
	{ href: "/notes", text: "Notes" },
	{ href: "/about", text: "About" },
	{ href: "/contact", text: "Contact" },
];

/** Sol and luna in one mark: a disc, half of it in shadow. */
function ThemeToggle() {
	const [theme, setTheme] = useTheme();
	return (
		<button
			type="button"
			aria-label="Switch between light and dark theme"
			className="grid place-items-center size-11 -mr-3 text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
			onClick={() => setTheme(theme === Theme.DARK ? Theme.LIGHT : Theme.DARK)}
		>
			<svg
				aria-hidden="true"
				viewBox="0 0 20 20"
				className="size-[18px] transition-transform duration-500 dark:rotate-180"
			>
				<circle
					cx="10"
					cy="10"
					r="8.5"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.3"
				/>
				<path d="M10 1.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" />
			</svg>
		</button>
	);
}

export default function Header() {
	return (
		<header className="flex flex-wrap items-center gap-x-8 pt-4 md:pt-7">
			<Link
				to="/"
				viewTransition
				className="flex items-center gap-2 min-h-11 mr-auto text-[1.375rem] tracking-[-0.01em]"
			>
				<Ouroboros />
				loader.tsx
			</Link>
			{/* On phones the links take a second line of their own. */}
			<nav
				aria-label="Main"
				className="order-last md:order-none w-full md:w-auto flex justify-between md:justify-end md:gap-8"
			>
				{LINKS.map((link) => (
					<NavLink
						key={link.href}
						to={link.href}
						prefetch="intent"
						viewTransition
						className="group/nav relative inline-flex items-center min-h-11 text-[var(--muted)] hover:text-[var(--ink)] aria-[current=page]:text-[var(--ink)] transition-colors"
					>
						{link.text}
						<Stone className="absolute left-1/2 -translate-x-1/2 bottom-0 opacity-0 group-aria-[current=page]/nav:opacity-100" />
					</NavLink>
				))}
			</nav>
			<ThemeToggle />
		</header>
	);
}
