import type { Snapshot } from "./admin/model";
import { legacyHeroPanels, reconcileHeroPanels } from "./sections/hero";

export function storefrontHome(
	{ content, categories }: Pick<Snapshot, "content" | "categories">,
	products: { id: string; categoryId: string | null }[],
) {
	const sections = content.sections.filter(
		(section) => section.enabled && !["about", "newsletter", "trust"].includes(section.type),
	);
	const categorySection = sections.find((section) => section.type === "categories");
	const arrivals = sections.find((section) => section.id === "bestsellers");
	const sectionItems = (items: typeof sections) =>
		items.map((section) => ({
			kind: "section" as const,
			id: section.id,
			section,
		}));
	const rail = (slug: string, fallback: string) => {
		const category = categories.find((item) => item.slug === slug);
		const ids = products.filter((item) => item.categoryId === category?.id).map((item) => item.id);
		// An active category with no products keeps its rail; the storefront shows placeholder cards.
		return categorySection && category?.active
			? [
					{
						kind: "rail" as const,
						id: `category-${slug}`,
						section: categorySection,
						title: category.name || fallback,
						href: `/category/${slug}`,
						productIds: ids,
						spaced: false,
					},
				]
			: [];
	};
	return [
		...sectionItems(sections.filter((section) => section.type === "hero")),
		...(arrivals
			? [
					{
						kind: "rail" as const,
						id: arrivals.id,
						section: arrivals,
						title: "New Arrivals",
						href: "/collection/new-in",
						spaced: true,
						productIds: products
							.filter((item) => arrivals.productIds.includes(item.id))
							.slice(0, 4)
							.map((item) => item.id),
					},
				]
			: []),
		...rail("haute-abayas", "Abayas"),
		...sectionItems(sections.filter((section) => section.type === "feature")),
		...rail("pakistani-couture", "Elegant Kurtis"),
		...rail("fine-jewelry", "Jewelry"),
		...sectionItems(
			sections.filter(
				(section) =>
					section.type !== "hero" &&
					section.type !== "categories" &&
					section.type !== "feature" &&
					section.id !== "bestsellers",
			),
		),
	];
}

// Hero artwork per category slug (files in public/hero/). Until one is set, the panel falls back to the
// category's own image, then to its first product's photo.
// The hero renders the CMS's hero panels, fitted to the limits in lib/sections/hero.ts. A panel
// without its own image falls back to its category's image, then a product image.
export function heroSections(
	{ content, categories }: Pick<Snapshot, "content" | "categories">,
	products: { categoryId: string | null; images: string[] }[],
) {
	const { visible } = reconcileHeroPanels(content.heroPanels, () => legacyHeroPanels(content.navigation));
	return visible.flatMap((panel) => {
		const slug = panel.href.match(/^\/category\/([^/?#]+)/)?.[1];
		const category = categories.find((item) => item.slug === slug);
		// A panel for a hidden or deleted category would link to a page that no longer exists.
		if (slug && !category?.active) return [];
		const image =
			panel.image ||
			category?.image ||
			products.find((item) => item.categoryId === category?.id && item.images[0])?.images[0];
		return [{ label: panel.label, href: panel.href, image, fullLength: panel.fullLength }];
	});
}

export type HeroSection = ReturnType<typeof heroSections>[number];
