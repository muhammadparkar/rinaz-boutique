import { expect, test } from "bun:test";
import { getAdminSeed } from "@/lib/admin/seed";
import { heroSections } from "@/lib/storefront-home";
import { type HeroPanel, heroSchema, legacyHeroPanels, reconcileHeroPanels } from "./hero";

const panel = (n: number): HeroPanel => ({
	id: `p${n}`,
	label: `Panel ${n}`,
	href: `/category/c${n}`,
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
