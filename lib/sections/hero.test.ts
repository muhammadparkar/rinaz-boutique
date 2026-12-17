import { expect, test } from "bun:test";
import { getAdminSeed } from "@/lib/admin/seed";
import { heroSections } from "@/lib/storefront-home";
import { type HeroPanel, heroSchema, legacyHeroPanels, reconcileHeroPanels } from "./hero";

const panel = (n: number): HeroPanel => ({
	id: `p${n}`,
	label: `Panel ${n}`,
	href: `/collection/c${n}`,
	image: "",
	fullLength: false,
});

test("panels past the code limit are hidden, not deleted", () => {
	const stored = Array.from({ length: heroSchema.panels.max + 2 }, (_, i) => panel(i));
	const { visible, hidden } = reconcileHeroPanels(stored, () => []);
	expect(visible).toHaveLength(heroSchema.panels.max);
	expect(hidden.map((p) => p.id)).toEqual(stored.slice(heroSchema.panels.max).map((p) => p.id));
});

test("stores that never saved panels keep the hero they had", async () => {
	const { snapshot } = await getAdminSeed();
	const { visible, usingFallback } = reconcileHeroPanels(undefined, () =>
		legacyHeroPanels(snapshot.content.navigation),
	);
	expect(usingFallback).toBe(true);
	expect(visible[0]?.href).toBe("/category/fine-jewelry");
});

test("the storefront hero renders the CMS panels in their saved order", async () => {
	const { snapshot } = await getAdminSeed();
	const content = { ...snapshot.content, heroPanels: [panel(2), panel(1)] };
	const sections = heroSections({ content, categories: snapshot.categories }, []);
	expect(sections.map((s) => s.label)).toEqual(["Panel 2", "Panel 1"]);
});

test("panels for hidden or deleted categories are left out of the storefront hero", async () => {
	const { snapshot } = await getAdminSeed();
	const [shown, hidden] = snapshot.categories;
	if (!shown || !hidden) throw new Error("seed needs two categories");
	const content = {
		...snapshot.content,
		heroPanels: [
			{ ...panel(1), href: `/category/${shown.slug}` },
			{ ...panel(2), href: `/category/${hidden.slug}` },
			{ ...panel(3), href: "/category/deleted" },
		],
	};
	const categories = snapshot.categories.map((c) => (c.id === hidden.id ? { ...c, active: false } : c));
	expect(heroSections({ content, categories }, []).map((s) => s.label)).toEqual(["Panel 1"]);
});
