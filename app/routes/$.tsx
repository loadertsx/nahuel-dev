import { ArmLink } from "~/components/alchemy/arm-link";
import { PageIntro } from "~/components/alchemy/page-intro";
import { Seal } from "~/components/alchemy/seal";

import type { Route } from "./+types/$";

export const meta: Route.MetaFunction = () => {
	return [
		{ title: "Page Not Found - Loadertsx" },
		{
			name: "description",
			content: "This page could not be found.",
		},
	];
};

export default function NotFound() {
	return (
		<section>
			<PageIntro
				title="Page not found"
				lede="It was taken as the toll. Whatever you were looking for, it isn't here — perhaps it never was."
			>
				<Seal name="bloodSeal" shared />
			</PageIntro>
			<ArmLink to="/">Back to home</ArmLink>
		</section>
	);
}
