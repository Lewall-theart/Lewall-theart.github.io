/** Runs against `dist/` after `pnpm build`: nothing the old site published may 404. */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import matter from "gray-matter";
import {
	adaptPostFrontmatter,
	hasTagPage,
	postIdFromFile,
} from "../../src/utils/blog-content.ts";

const files = readdirSync("content").filter((name) => name.endsWith(".md"));
const isTranslation = (name) => /\.(en|ja)\.md$/.test(name);
const frontmatter = (name) =>
	adaptPostFrontmatter(
		matter(readFileSync(join("content", name), "utf8")).data,
	);
const posts = files
	.filter((name) => !isTranslation(name))
	.map((name) => ({ slug: postIdFromFile(name), ...frontmatter(name) }))
	.filter((post) => !post.draft);
const listed = posts.filter((post) => !post.hidden);
const published = new Set(posts.map((post) => post.slug));
const read = (...path) => readFileSync(join("dist", ...path), "utf8");

/** Exact-case check, because GitHub Pages is case-sensitive and Windows is not. */
function assertPage(...path) {
	let directory = "dist";
	for (const part of path) {
		assert.ok(
			existsSync(directory) && readdirSync(directory).includes(part),
			`missing: /${path.join("/")}/`,
		);
		directory = join(directory, part);
	}
	assert.ok(existsSync(join(directory, "index.html")));
}

test("every post keeps its URL and every translation has a page", () => {
	assert.ok(posts.length > 0);
	for (const { slug } of posts) assertPage("posts", slug);
	for (const name of files.filter(isTranslation)) {
		const [lang, slug] = postIdFromFile(name).split("/");
		if (frontmatter(name).draft || !published.has(slug)) continue;
		assertPage("posts", lang, slug);
		assert.match(
			read("posts", lang, slug, "index.html"),
			new RegExp(`<html lang="${lang}"`),
		);
	}
});

test("every tag keeps its URL", () => {
	for (const tag of new Set(listed.flatMap((post) => post.tags ?? [])))
		if (hasTagPage(tag)) assertPage("tags", tag);
});

test("standalone pages, old pagination, feeds and sitemap still resolve", () => {
	for (const page of ["about", "achievement"]) assertPage(page);
	for (const page of ["2", "3", "4"]) assertPage("page", page);
	assert.ok(existsSync("dist/404.html"));
	assert.equal(read("feed.xml"), read("rss.xml"));
	assert.match(read("sitemap.xml"), /lewall-theart\.github\.io\/sitemap-0\.xml/);
	assert.match(read("robots.txt"), /lewall-theart\.github\.io\/sitemap/);
});

test("the feed lists each post once and no translation", () => {
	const items = read("feed.xml").match(/<item>/g) ?? [];
	assert.equal(items.length, listed.length);
	for (const { slug } of listed)
		assert.ok(
			read("feed.xml").includes(
				`<guid isPermaLink="true">https://lewall-theart.github.io/posts/${slug}</guid>`,
			),
			`guid changed: ${slug}`,
		);
	assert.doesNotMatch(read("feed.xml"), /\/posts\/(en|ja)\//);
});

test("nothing from the theme's demo site is published", () => {
	assert.doesNotMatch(read("index.html"), /shirone\.mysqil\.com/);
	for (const path of ["anime", "albums", "assets/music", "images/albums"])
		assert.ok(!existsSync(join("dist", path)), `demo output: ${path}`);
});
