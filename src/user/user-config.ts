/**
 * Every setting of this blog that differs from the Shirone defaults.
 *
 * `withUserConfig()` merges these over `src/config/*Config.ts` (objects merge, arrays
 * replace), so the theme's own files stay untouched and easy to update.
 * All available options and their comments are in `src/config/`.
 */
import type { ProfileConfig, SiteConfig } from "../types/config.ts";
import type { FontConfig } from "../types/fontConfig.ts";
import type { LlmsConfig } from "../types/llmsConfig.ts";
import type { MusicConfig } from "../types/musicConfig.ts";
import type { NavBarConfigOverride } from "../types/navBarConfig.ts";
import type { SidebarConfig } from "../types/sidebarConfig.ts";

type Override<T> = T extends readonly unknown[]
	? T
	: T extends object
		? { [K in keyof T]?: Override<T[K]> }
		: T;

interface UserConfig {
	site: Override<SiteConfig>;
	profile: Override<ProfileConfig>;
	navBar: NavBarConfigOverride;
	sidebar: Override<SidebarConfig>;
	music: Override<MusicConfig>;
	font: Override<FontConfig>;
	llms: Override<LlmsConfig>;
	[feature: string]: unknown;
}

const siteName = "5u!g3t$u_70uy4's Blog";
const tagline = "Security | Reverse | CTF Research";
const banners = (kind: "desktop" | "mobile", count: number): string[] =>
	Array.from(
		{ length: count },
		(_, index) => `assets/images/banner/${kind}/${index + 1}.webp`,
	);
const github = "https://github.com/Lewall-theart";

const overrides: UserConfig = {
	site: {
		site: "https://lewall-theart.github.io/",
		title: siteName,
		subtitle: tagline,
		lang: "vi",
		timeZone: "Asia/Ho_Chi_Minh",
		banner: {
			src: { desktop: banners("desktop", 8), mobile: banners("mobile", 3) },
			homeText: {
				title: siteName,
				subtitle: [
					"特別なことはないけど、君がいると十分です",
					"今日はなんでもない日。でも、ちょっとだけいい日",
					"CTF Writeups, Reverse Engineering, Binary Exploitation & Security Research.",
					"Something about infosec, reverse engineering & binary analysis!...",
				],
			},
		},
		texture: { defaultPreset: "sakura", defaultOpacity: 0.2 },
		themeColor: { hue: 250 },
		toc: { depth: 3 },
		favicon: [
			{ src: "/favicon.svg" },
			{ src: "/favicon-32x32.png", sizes: "32x32" },
		],
	},
	profile: {
		avatar: "assets/images/avatar.webp",
		name: "5u!g3t$u_70uy4",
		bio: "Ghi chép và chia sẻ kiến thức về CTF, Reverse Engineering, Binary, Cryptography và Web Security.",
		links: [
			{ name: "GitHub", icon: "fa7-brands:github", url: github },
			{
				name: "LinkedIn",
				icon: "fa7-brands:linkedin",
				url: "https://www.linkedin.com/in/lewall1005/",
			},
		],
	},
	navBar: {
		links: [
			{ preset: "Home" },
			{ preset: "Archive" },
			{ preset: "Tags" },
			{
				name: "Thành tích",
				url: "/achievement/",
				icon: "material-symbols:trophy-outline-rounded",
				pageKey: "achievement",
			},
			{ preset: "About" },
			{ preset: "GitHub", url: github },
		],
	},
	sidebar: {
		components: [
			{ type: "profile", enable: true, slot: "top" },
			{ type: "music", enable: true, slot: "top" },
			{ type: "tags", enable: true, slot: "sticky", collapseAfter: 12 },
			{
				type: "stats",
				enable: true,
				slot: "top",
				column: "secondary",
				pages: ["home", "archive", "tags"],
			},
			{ type: "calendar", enable: true, slot: "top", column: "secondary" },
			{
				type: "toc",
				enable: true,
				slot: "sticky",
				column: "secondary",
				pages: ["post"],
			},
		],
	},
	music: {
		// Self-hosted only: the theme default also calls a third-party playlist API.
		provider: "local",
		tracks: [
			{
				id: "inochi",
				title: "いのち (Inochi)",
				artist: "AZKi",
				source: "/azki/inochi-azki.mp3",
				cover: "assets/images/music/azki.webp",
			},
		],
	},
	font: {
		// The default fonts have no Vietnamese diacritics; CJK text uses system fonts.
		fontFamilies: [
			{
				id: "be-vietnam-pro",
				family: "Be Vietnam Pro",
				role: "body",
				source: "local",
				variants: [
					{
						file: "src/assets/fonts/BeVietnamPro-Regular.ttf",
						weight: 400,
						style: "normal",
					},
					{
						file: "src/assets/fonts/BeVietnamPro-Medium.ttf",
						weight: 500,
						style: "normal",
					},
					{
						file: "src/assets/fonts/BeVietnamPro-Bold.ttf",
						weight: 700,
						style: "normal",
					},
				],
				fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
				display: "swap",
				preload: false,
				licenseFile: "src/assets/fonts/BeVietnamPro-OFL.txt",
			},
			{
				id: "jetbrains-mono",
				family: "JetBrains Mono",
				role: "mono",
				source: "local",
				variants: [
					{
						file: "src/assets/fonts/JetBrainsMono-wght.ttf",
						weight: "100 800",
						style: "normal",
					},
				],
				fallback: ["ui-monospace", "Consolas", "monospace"],
				display: "swap",
				preload: false,
				licenseFile: "src/assets/fonts/JetBrainsMono-OFL.txt",
			},
		],
		subsetting: { allowRemoteText: false },
	},
	llms: {
		siteSummary:
			"CTF writeups, reverse engineering, binary exploitation and security research, mostly in Vietnamese.",
	},
	// The old site stated no licence for the writeups; the theme would add CC BY-NC-SA 4.0.
	license: { enable: false },

	// Theme features this blog has no content for. Their routes are not in `src/pages/`.
	albums: { enable: false },
	anime: { enable: false },
	compass: { enable: false },
	devices: { enable: false },
	friends: { enable: false },
	games: { enable: false },
	moments: { enable: false },
	projects: { enable: false },
	series: { enable: false },
	skills: { enable: false },
	timeline: { enable: false },
};

export const userConfigOverrides: Readonly<Record<string, unknown>> = overrides;

/** Only filled by the theme's external-content mode, which this blog does not use. */
export const userConfigSources: readonly string[] = [];
