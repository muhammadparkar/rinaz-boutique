import type { Snapshot } from "./admin/model";

// Full-bleed artwork that opens a category rail as the page scrolls. One entry per category slug.
const sectionCovers: Record<
	string,
	{ src: string; alt: string; eyebrow: string; title: string; text: string }
> = {
	"pakistani-couture": {
		src: "/sections/kurti-sets.webp",
		alt: "Elegant Kurti Sets: four embroidered kurti sets with palazzos and dupattas in blush, sage, indigo and ivory",
		eyebrow: "The Kurti Edit",
		title: "Elegant Kurti Sets",
		text: "Embroidered kurtis paired with palazzos and sheer dupattas, in soft shades made for every day of the season.",
	},
};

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
		return categorySection && category?.active && ids.length
			? [
					{
						kind: "rail" as const,
						id: `category-${slug}`,
						section: categorySection,
						title: category.name || fallback,
						href: `/category/${slug}`,
						productIds: ids,
						spaced: false,
						cover: sectionCovers[slug],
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
						cover: undefined,
						productIds: products
							.filter((item) => arrivals.productIds.includes(item.id))
							.slice(0, 4)
							.map((item) => item.id),
					},
				]
			: []),
		...rail("haute-abayas", "Abayas"),
		...sectionItems(sections.filter((section) => section.type === "feature" || section.id === "pairings")),
		...rail("pakistani-couture", "Elegant Kurtis"),
		...rail("fine-jewelry", "Jewelry"),
		...sectionItems(
			sections.filter(
				(section) =>
					section.type !== "hero" &&
					section.type !== "categories" &&
					section.type !== "feature" &&
					section.id !== "pairings" &&
					section.id !== "bestsellers",
			),
		),
	];
}

// Hero artwork per category slug (files in public/hero/). Until one is set, the panel falls back to the
// category's own image, then to its first product's photo.
const heroImages: Record<string, string> = {
	"pakistani-couture": "/hero/kurtis-v3.webp",
	"haute-abayas": "/hero/abayas-v3.webp",
	"fine-jewelry": "/hero/jewelry-v5.webp",
	footwear: "/hero/footwear-v5.webp",
	handbags: "/hero/handbags-v4.webp",
};
// Hero panel order, independent of the header menu: the full-length looks sit in the middle.
// Slugs not listed keep their navigation order after these.
const heroOrder = ["fine-jewelry", "footwear", "pakistani-couture", "haute-abayas", "handbags"];
// Full-length looks: sized to fill their panel on desktop, framed on the top half on phones.
const heroFullLength = new Set(["pakistani-couture", "haute-abayas"]);

// The hero shows one panel per navigation link, in heroOrder.
export function heroSections(
	{ content, categories }: Pick<Snapshot, "content" | "categories">,
	products: { categoryId: string | null; images: string[] }[],
) {
	const slugOf = (href: string) => href.match(/^\/category\/([^/?#]+)/)?.[1] ?? "";
	const rank = (href: string) => {
		const index = heroOrder.indexOf(slugOf(href));
		return index < 0 ? heroOrder.length : index;
	};
	return content.navigation
		.toSorted((a, b) => rank(a.href) - rank(b.href))
		.map((link) => {
			const slug = slugOf(link.href);
			const category = categories.find((item) => item.slug === slug);
			const image =
				heroImages[slug] ||
				category?.image ||
				products.find((item) => item.categoryId === category?.id && item.images[0])?.images[0];
			return { label: link.label, href: link.href, image, fullLength: heroFullLength.has(slug) };
		});
}

export type HeroSection = ReturnType<typeof heroSections>[number];
