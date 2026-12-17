import { expect, test } from "bun:test";
import { newDemo } from "@/lib/admin/repository";
import { getAdminSeed } from "@/lib/admin/seed";
import { publishSelected } from "./catalog";

const seed = await getAdminSeed();

test("publishing selected drafts leaves the others as drafts", () => {
	const state = newDemo(seed.snapshot, seed.media);
	const [kept, edited] = state.draft.products;
	if (!kept || !edited) throw new Error("Missing fixture products");
	const added = { ...structuredClone(edited), id: "new-1", slug: "new-one", status: "draft" as const };
	const other = { ...structuredClone(edited), id: "new-2", slug: "new-two", status: "draft" as const };
	state.draft.products = [{ ...edited, name: "Renamed" }, added, other];

	const next = publishSelected(state, ["new-1", kept.id]);
	const live = (id: string) => next.published.products.find((p) => p.id === id);

	expect(live("new-1")?.status).toBe("published");
	expect(next.draft.products.find((p) => p.id === "new-1")?.status).toBe("published");
	expect(live("new-2")).toBeUndefined();
	expect(live(kept.id)).toBeUndefined();
	expect(live(edited.id)?.name).toBe(edited.name);
});
