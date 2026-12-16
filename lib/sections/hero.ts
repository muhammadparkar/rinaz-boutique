// The hero's editable shape lives next to the code that renders it. The CMS reads these limits
// instead of hardcoding its own, so changing them here changes what editors can do.
export const heroSchema = {
	name: "Hero",
	panels: { min: 1, max: 5 },
} as const;

export type HeroPanel = {
	id: string;
	label: string;
	href: string;
	image: string;
	/** Full-length looks fill their panel on desktop and are framed on the top half on phones. */
	fullLength: boolean;
};

// Panels the storefront showed before the hero became CMS-managed. Used only when a store has
// never saved hero panels, so the live hero looks the same until someone edits it.
const legacyImages: Record<string, string> = {
	"pakistani-couture": "/hero/kurtis-v3.webp",
	"haute-abayas": "/hero/abayas-v3.webp",
	"fine-jewelry": "/hero/jewelry-v5.webp",
	footwear: "/hero/footwear-v5.webp",
	handbags: "/hero/handbags-v4.webp",
};
const legacyOrder = ["fine-jewelry", "footwear", "pakistani-couture", "haute-abayas", "handbags"];
const legacyFullLength = new Set(["pakistani-couture", "haute-abayas"]);
const slugOf = (href: string) => href.match(/^\/category\/([^/?#]+)/)?.[1] ?? "";

export function legacyHeroPanels(navigation: { id: string; label: string; href: string }[]): HeroPanel[] {
	const rank = (href: string) => {
		const index = legacyOrder.indexOf(slugOf(href));
		return index < 0 ? legacyOrder.length : index;
	};
	return navigation
		.toSorted((a, b) => rank(a.href) - rank(b.href))
		.map((link) => ({
			id: `hero-${link.id}`,
			label: link.label,
			href: link.href,
			image: legacyImages[slugOf(link.href)] ?? "",
			fullLength: legacyFullLength.has(slugOf(link.href)),
		}));
}

/**
 * Fits stored panels to the current schema. Nothing is deleted: panels past the code's limit are
 * returned as `hidden` so the editor can show them and the editor can decide what to keep.
 */
export function reconcileHeroPanels(stored: HeroPanel[] | undefined, fallback: () => HeroPanel[]) {
	const panels = stored?.length ? stored : fallback();
	return {
		visible: panels.slice(0, heroSchema.panels.max),
		hidden: panels.slice(heroSchema.panels.max),
		usingFallback: !stored?.length,
	};
}
