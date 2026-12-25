import { defineConfig } from "astro/config";
import shirones from "./src/integration/index.ts";

// Integrations, fonts, markdown and vite settings all come from the theme's own
// integration (`src/integration/`). Site settings live in `src/user/user-config.ts`.
export default defineConfig({
	integrations: [shirones({ paths: { content: "content" } })],
	// Pagination URLs of the previous (Next.js) site.
	redirects: {
		"/page/2": "/archive/",
		"/page/3": "/archive/",
		"/page/4": "/archive/",
	},
});
