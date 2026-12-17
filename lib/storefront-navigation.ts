import type { Snapshot } from "@/lib/admin/model";

export const storefrontNavigation = [
	{ id: "couture", label: "Elegant Kurtis", href: "/category/pakistani-couture" },
	{ id: "abayas", label: "Abayas", href: "/category/haute-abayas" },
	{ id: "jewelry", label: "Jewelry", href: "/category/fine-jewelry" },
	{ id: "footwear", label: "Footwear", href: "/category/footwear" },
	{ id: "handbags", label: "Handbags", href: "/category/handbags" },
];

/**
 * The published menu, minus links to categories that are hidden or deleted in the CMS, so the
 * storefront never links to a category page that would 404.
 */
export function liveMenu({ content, categories }: Pick<Snapshot, "content" | "categories">) {
	const live = new Set(categories.filter((item) => item.active).map((item) => `/category/${item.slug}`));
	return content.navigation.filter(
		(link) => !link.href.startsWith("/category/") || live.has(link.href.split("?")[0] ?? ""),
	);
}
