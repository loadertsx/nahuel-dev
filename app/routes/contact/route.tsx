import { IndexRow } from "~/components/alchemy/index-row";
import { PageIntro } from "~/components/alchemy/page-intro";
import { Seal } from "~/components/alchemy/seal";
import { CONTACT_LINKS } from "~/utils/contact";
import type { Route } from "../contact/+types/route";

export const meta: Route.MetaFunction = () => {
	return [
		{ title: "Contact - Loadertsx" },
		{ name: "description", content: "Get in touch with Loader" },
	];
};

export default function Contact() {
	return (
		<section>
			<PageIntro
				title="Let's work together"
				lede="I'm always open to new opportunities, collaborations, or just a good conversation about building products. I typically respond within a few days."
			>
				<Seal name="exchange" shared />
			</PageIntro>
			<ul className="divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
				{CONTACT_LINKS.map((link) => (
					<li key={link.label}>
						<IndexRow
							href={link.href}
							title={link.value}
							subtitle={link.description}
							detail={link.label}
						/>
					</li>
				))}
			</ul>
		</section>
	);
}
