/**
 * Adapter between this blog's `content/` files and the Shirone theme.
 *
 * The writing format predates the theme (`date` / `excerpt` / `featured` / `flag`,
 * translations as `<slug>.en.md` next to `<slug>.md`) and `scripts/translate.mjs`
 * depends on it, so the theme adapts to the content and not the other way round.
 *
 * Pure functions only: no `astro:content` import, so `node --test` can load this.
 */
import type {
	TimelineCategory,
	TimelineItem,
} from "../types/timelineConfig.ts";

export type BlogLang = "vi" | "en" | "ja";

export const DEFAULT_LANG: BlogLang = "vi";
export const TRANSLATION_LANGS: readonly BlogLang[] = ["en", "ja"];
export const LANG_LABELS: Readonly<Record<BlogLang, string>> = {
	vi: "Tiếng Việt",
	en: "English",
	ja: "日本語",
};

/**
 * `Escaped-reality.md` -> `Escaped-reality`, `cold-case.en.md` -> `en/cold-case`.
 * Case is preserved because the old site published `/posts/Escaped-reality`.
 */
export function postIdFromFile(file: string): string {
	const name = file.replace(/\.md$/i, "");
	const match = name.match(/^(.+)\.(en|ja)$/);
	return match ? `${match[2]}/${match[1]}` : name;
}

/** Inverse view of `postIdFromFile`: which language an id is in, and its base slug. */
export function splitPostId(id: string): { lang: BlogLang; slug: string } {
	const match = id.match(/^(en|ja)\/(.+)$/);
	return match
		? { lang: match[1] as BlogLang, slug: match[2] }
		: { lang: DEFAULT_LANG, slug: id };
}

/** Quoted `'YYYY-MM-DD'` becomes a UTC date; anything unreadable is left for zod to reject. */
function toDate(value: unknown): unknown {
	if (typeof value !== "string") return value;
	const parsed = new Date(value.trim());
	return Number.isNaN(parsed.getTime()) ? value : parsed;
}

/**
 * `/thumbnails/x.jpg` -> the file itself, relative to `content/`, so the build can resize it.
 * The pattern matches the glob in project-images.ts; anything else is served from public/ as is.
 */
function toCover(value: unknown): unknown {
	return typeof value === "string" &&
		/^\/thumbnails\/[^/]+\.(png|jpe?g|webp|avif)$/.test(value)
		? `../public${value}`
		: value;
}

function toTags(value: unknown): unknown {
	const list = typeof value === "string" ? value.split(",") : value;
	return Array.isArray(list)
		? list.map((tag) => String(tag ?? "").trim()).filter(Boolean)
		: list;
}

/** Tags with these characters cannot be one URL path segment, so they get no `/tags/<tag>/` page. */
export function hasTagPage(tag: string): boolean {
	return !/[/#?]/.test(tag);
}

/** Map this blog's frontmatter names onto the theme's. Theme names win when both exist. */
export function adaptPostFrontmatter(raw: unknown): unknown {
	if (typeof raw !== "object" || raw === null) return raw;
	// `key:` with nothing after it is YAML null: treat it as absent.
	const { date, excerpt, featured, ...rest } = Object.fromEntries(
		Object.entries(raw).filter(([, value]) => value !== null),
	) as Record<string, unknown>;
	const adapted: Record<string, unknown> = {
		...rest,
		published: rest.published ?? date,
		description: rest.description ?? excerpt,
		image: toCover(rest.image ?? featured),
		tags: toTags(rest.tags),
	};
	for (const key of ["published", "publishedAt", "updated", "updatedAt"]) {
		if (key in adapted) adapted[key] = toDate(adapted[key]);
	}
	if ("flag" in adapted) adapted.flag = String(adapted.flag);
	return adapted;
}

export interface PageTimelineEntry {
	year: string;
	place: string;
	role?: string;
	category?: string;
	detail?: string;
}

const CATEGORY_ICONS: Record<string, string> = {
	ctf: "material-symbols:flag-rounded",
	learning: "material-symbols:school-rounded",
	milestone: "material-symbols:rocket-launch-rounded",
};

/** Turn the `timeline:` block of `content/pages/*.md` into the theme's timeline data. */
export function toTimeline(entries: readonly PageTimelineEntry[]): {
	items: TimelineItem[];
	categories: TimelineCategory[];
} {
	const categories = new Map<string, TimelineCategory>();
	const items = entries.map((entry) => {
		const key = entry.category?.trim().toLowerCase();
		if (key && !categories.has(key)) {
			categories.set(key, {
				key,
				label: entry.category?.trim() ?? key,
				icon: CATEGORY_ICONS[key],
			});
		}
		return {
			title: entry.place,
			date: entry.year,
			category: key,
			subtitle: entry.role,
			description: entry.detail,
		};
	});
	return { items, categories: [...categories.values()] };
}

/** `2026-10-21` -> `Cập nhật lần cuối: 21/10/2026`. */
export function lastUpdatedLabel(date: Date | undefined): string {
	if (!date) return "";
	const [year, month, day] = date.toISOString().slice(0, 10).split("-");
	return `Cập nhật lần cuối: ${day}/${month}/${year}`;
}
