import type { Config } from "@react-router/dev/config";

export default {
	ssr: true,
	future: {
		v8_viteEnvironmentApi: true,
		unstable_previewServerPrerendering: true,
	},
	prerender: ["/contact", "/about", "/projects"],
} satisfies Config;
