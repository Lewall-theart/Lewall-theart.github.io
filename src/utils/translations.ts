/** EN/JA versions of posts: loading, language links, and same-language neighbours. */
import { type CollectionEntry, getCollection } from "astro:content";
import {
	type BlogLang,
	DEFAULT_LANG,
	LANG_LABELS,
	splitPostId,
	TRANSLATION_LANGS,
} from "@utils/blog-content";
import type { PostForList } from "@utils/content-utils";
import type { PostNavigation, PostNavLink } from "@utils/post-visibility";
import { getPostUrl, getPostUrlBySlug } from "@utils/url-utils";

export type Translation = CollectionEntry<"translations">;
/** Keyed by id, e.g. `en/cold-case`. */
export type TranslationMap = ReadonlyMap<string, Translation>;

export interface LanguageLink {
	lang: BlogLang;
	label: string;
	url: string;
}

export async function getTranslationMap(): Promise<TranslationMap> {
	const entries = await getCollection("translations", ({ data }) =>
		import.meta.env.PROD ? data.draft !== true : true,
	);
	for (const { data } of entries) {
		// Copied from the Vietnamese post by translate.mjs; they would point back at its URL.
		data.alias = undefined;
		data.permalink = undefined;
	}
	return new Map(entries.map((entry) => [entry.id, entry]));
}

/** Every language a post exists in, Vietnamese first. A single entry means "no translation". */
export function getLanguageLinks(
	slug: string,
	translations: TranslationMap,
): LanguageLink[] {
	const links: LanguageLink[] = [
		{
			lang: DEFAULT_LANG,
			label: LANG_LABELS[DEFAULT_LANG],
			url: getPostUrlBySlug(slug),
		},
	];
	for (const lang of TRANSLATION_LANGS) {
		const entry = translations.get(`${lang}/${slug}`);
		if (entry)
			links.push({ lang, label: LANG_LABELS[lang], url: getPostUrl(entry) });
	}
	return links;
}

/** Swap listed posts for their version in `lang`, keeping the original where none exists. */
export function localizePosts(
	posts: PostForList[],
	lang: BlogLang,
	translations: TranslationMap,
): PostForList[] {
	return posts.map((post) => {
		const entry = translations.get(`${lang}/${post.slug}`);
		return entry
			? { slug: entry.id, data: entry.data, url: getPostUrl(entry) }
			: post;
	});
}

export function localizeNavigation(
	navigation: PostNavigation,
	lang: BlogLang,
	translations: TranslationMap,
): PostNavigation {
	const localize = (link: PostNavLink | null): PostNavLink | null => {
		const entry =
			link && translations.get(`${lang}/${splitPostId(link.slug).slug}`);
		return entry
			? { slug: entry.id, title: entry.data.title, url: getPostUrl(entry) }
			: link;
	};
	return {
		prev: localize(navigation.prev),
		next: localize(navigation.next),
	};
}
