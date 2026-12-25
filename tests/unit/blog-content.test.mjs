import assert from "node:assert/strict";
import { test } from "node:test";
import {
	adaptPostFrontmatter,
	hasTagPage,
	lastUpdatedLabel,
	postIdFromFile,
	splitPostId,
	toTimeline,
} from "../../src/utils/blog-content.ts";

test("post ids keep the old URLs, including upper case", () => {
	assert.equal(postIdFromFile("Escaped-reality.md"), "Escaped-reality");
	assert.equal(postIdFromFile("cold-case.md"), "cold-case");
});

test("translation files map to <lang>/<slug> and back", () => {
	assert.equal(postIdFromFile("cold-case.en.md"), "en/cold-case");
	assert.equal(postIdFromFile("Escaped-reality.ja.md"), "ja/Escaped-reality");
	assert.deepEqual(splitPostId("en/cold-case"), {
		lang: "en",
		slug: "cold-case",
	});
	assert.deepEqual(splitPostId("cold-case"), { lang: "vi", slug: "cold-case" });
	assert.deepEqual(splitPostId("en-passant"), {
		lang: "vi",
		slug: "en-passant",
	});
});

test("frontmatter names of this blog map onto the theme's", () => {
	const adapted = adaptPostFrontmatter({
		title: "Demo",
		date: "2026-03-08",
		excerpt: "Summary",
		featured: "/thumbnails/demo.jpg",
		flag: "demo{flag}",
		tags: ["CTF"],
	});
	assert.deepEqual(adapted, {
		title: "Demo",
		published: new Date("2026-03-08T00:00:00.000Z"),
		description: "Summary",
		image: "../public/thumbnails/demo.jpg",
		flag: "demo{flag}",
		tags: ["CTF"],
	});
});

test("quoted `updated`, blank keys and numeric values are accepted", () => {
	const adapted = adaptPostFrontmatter({
		date: "2026-03-08",
		updated: "2026-12-25",
		excerpt: null,
		category: null,
		flag: 1337,
		tags: ["CTF", 2026, null, " Web "],
	});
	assert.deepEqual(adapted.updated, new Date("2026-12-25T00:00:00.000Z"));
	assert.equal(adapted.description, undefined);
	assert.ok(!("category" in adapted));
	assert.equal(adapted.flag, "1337");
	assert.deepEqual(adapted.tags, ["CTF", "2026", "Web"]);
});

test("tags that cannot be a path segment get no page", () => {
	assert.ok(hasTagPage(".NET") && hasTagPage("Heap Exploitation"));
	for (const tag of ["CI/CD", "C#", "What?"]) assert.ok(!hasTagPage(tag));
});

test("covers the image pipeline cannot resize are left alone", () => {
	for (const featured of [
		"https://example.com/a.jpg",
		"/img/a.png",
		"/thumbnails/2026/a.jpg",
		"/thumbnails/a.svg",
	])
		assert.equal(adaptPostFrontmatter({ featured }).image, featured);
	assert.equal(adaptPostFrontmatter({}).image, undefined);
});

test("unquoted YAML dates and comma-separated tags are accepted", () => {
	const date = new Date("2026-03-08T00:00:00.000Z");
	const adapted = adaptPostFrontmatter({ date, tags: "CTF, Web ,," });
	assert.equal(adapted.published, date);
	assert.deepEqual(adapted.tags, ["CTF", "Web"]);
});

test("an unreadable date reaches the schema instead of becoming a wrong one", () => {
	assert.equal(adaptPostFrontmatter({ date: "soon" }).published, "soon");
	assert.equal(adaptPostFrontmatter({}).published, undefined);
});

test("page timelines become theme timeline items with one category per label", () => {
	const { items, categories } = toTimeline([
		{ year: "2026", place: "Demo CTF", role: "Web", category: "CTF" },
		{ year: "2025", place: "Other CTF", category: "CTF", detail: "Notes" },
		{ year: "Present", place: "Study" },
	]);
	assert.deepEqual(
		categories.map(({ key, label }) => [key, label]),
		[["ctf", "CTF"]],
	);
	assert.deepEqual(items[0], {
		title: "Demo CTF",
		date: "2026",
		category: "ctf",
		subtitle: "Web",
		description: undefined,
	});
	assert.equal(items[2].category, undefined);
});

test("last-updated label uses DD/MM/YYYY", () => {
	assert.equal(
		lastUpdatedLabel(new Date("2026-10-21")),
		"Cập nhật lần cuối: 21/10/2026",
	);
	assert.equal(lastUpdatedLabel(undefined), "");
});
