import { Link } from "react-router";
import { ArmUnderline } from "./glyphs";

const CLASS_NAME = "group relative w-fit text-[1.25rem] underline-hairline";

/** A call to action. The arm takes the place of its underline on hover. */
export function ArmLink({
	children,
	...target
}: ({ to: string; href?: never } | { href: string; to?: never }) & {
	children: React.ReactNode;
}) {
	const content = (
		<>
			{children}
			<ArmUnderline />
		</>
	);
	if (target.href !== undefined) {
		return (
			<a
				href={target.href}
				target="_blank"
				rel="noopener noreferrer"
				className={CLASS_NAME}
			>
				{content}
			</a>
		);
	}
	return (
		<Link
			to={target.to}
			prefetch="intent"
			viewTransition
			className={CLASS_NAME}
		>
			{content}
		</Link>
	);
}
