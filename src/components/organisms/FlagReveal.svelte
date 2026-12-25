<script lang="ts">
/**
 * Click-to-reveal CTF flag, shown after a writeup that sets `flag:` in frontmatter.
 * Cosmetic only: the flag is plain text in the page source, as it was on the old site.
 */
import Button from "@components/atoms/action/Button.svelte";
import Icon from "@iconify/svelte";
import type { BlogLang } from "@utils/blog-content";
import { tick } from "svelte";

let { flag, lang = "vi" }: { flag: string; lang?: BlogLang } = $props();

const TEXT = {
	vi: {
		locked: "Flag đang ẩn",
		open: "Flag đã mở",
		reveal: "Bấm để hiện flag",
		copy: "Sao chép",
		copied: "Đã sao chép",
	},
	en: {
		locked: "Flag hidden",
		open: "Flag revealed",
		reveal: "Click to reveal the flag",
		copy: "Copy",
		copied: "Copied",
	},
	ja: {
		locked: "フラグは非表示",
		open: "フラグを表示中",
		reveal: "クリックしてフラグを表示",
		copy: "コピー",
		copied: "コピーしました",
	},
} as const;
const TYPE_INTERVAL_MS = 45;

const text = $derived(TEXT[lang]);
let revealed = $state(false);
let typed = $state("");
let copied = $state(false);
let output = $state<HTMLElement>();
let typing: ReturnType<typeof setInterval> | undefined;

function reveal(): void {
	revealed = true;
	// The button that had focus is gone; hand focus to what replaced it.
	void tick().then(() => output?.focus({ preventScroll: true }));
	const reduceMotion =
		document.documentElement.classList.contains("motion-reduced") ||
		window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	if (reduceMotion) {
		typed = flag;
		return;
	}
	typing = setInterval(() => {
		typed = flag.slice(0, typed.length + 1);
		if (typed.length >= flag.length) clearInterval(typing);
	}, TYPE_INTERVAL_MS);
}

async function copy(): Promise<void> {
	try {
		await navigator.clipboard.writeText(flag);
		copied = true;
		setTimeout(() => {
			copied = false;
		}, 2000);
	} catch {
		// Clipboard access can be denied; the flag is on screen and selectable.
	}
}

$effect(() => () => clearInterval(typing));
</script>

<section class="flag-reveal" data-pagefind-ignore>
	<div class="flag-reveal__bar">
		<span class="flag-reveal__status">
			<Icon icon={revealed ? "material-symbols:lock-open-outline-rounded" : "material-symbols:lock-outline"} />
			{revealed ? text.open : text.locked}
		</span>
		{#if revealed}
			<Button variant="text" size="xsmall" label={copied ? text.copied : text.copy} onclick={copy} />
		{/if}
	</div>
	{#if revealed}
		<code class="flag-reveal__value" bind:this={output} tabindex="-1" aria-label={flag}>{typed}</code>
	{:else}
		<Button variant="tonal" full icon="material-symbols:flag-rounded" label={text.reveal} onclick={reveal} />
	{/if}
</section>

<style lang="stylus">
.flag-reveal
	padding: var(--m3e-space-4)
	border: 1px solid var(--outline-variant)
	border-radius: var(--shape-corner-l)
	background: var(--surface-container-low)

	&__bar
		display: flex
		align-items: center
		justify-content: space-between
		min-height: 2rem
		margin-bottom: var(--m3e-space-3)

	&__status
		display: inline-flex
		align-items: center
		gap: var(--m3e-space-2)
		color: var(--on-surface-variant)
		font: var(--m3e-type-label-large)

	&__value
		display: block
		min-height: 3rem
		padding: var(--m3e-space-3) var(--m3e-space-4)
		border-radius: var(--shape-corner-m)
		background: var(--codeblock-bg)
		color: var(--primary)
		font-family: var(--m3e-font-mono-family)
		font-size: 0.9375rem
		line-height: 1.5rem
		overflow-wrap: anywhere
</style>
