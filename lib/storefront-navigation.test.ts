import { expect, test } from "bun:test";
import { getAdminSeed } from "@/lib/admin/seed";
import { liveMenu } from "@/lib/storefront-navigation";

test("the storefront menu drops links to hidden or deleted categories", async () => {
	const { snapshot } = await getAdminSeed();
	const hidden = snapshot.categories[0];
	if (!hidden) throw new Error("seed needs a category");
	const content = {
		...snapshot.content,
		navigation: [
			{ id: "a", label: "Hidden", href: `/category/${hidden.slug}` },
			{ id: "b", label: "Gone", href: "/category/deleted" },
			{ id: "c", label: "About", href: "/about" },
		],
	};
	const categories = snapshot.categories.map((c) => (c.id === hidden.id ? { ...c, active: false } : c));
	expect(liveMenu({ content, categories }).map((link) => link.label)).toEqual(["About"]);
});
