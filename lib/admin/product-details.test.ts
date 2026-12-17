import { expect, test } from "bun:test";
import { mockCommerce } from "@/lib/mock-store";
import { parseDemoState } from "./model";
import { assertRichText, contentFromDetails, type DetailSection, isBlankDoc } from "./product-details";
import { newDemo } from "./repository";
import { getAdminSeed } from "./seed";

// How the previous editor split rich text into sections; used to rebuild data saved in that form.
type Node = { type?: string; text?: string; content?: Node[] };
const plain = (node: Node): string =>
	node.text ?? (node.content ?? []).map(plain).join(node.type === "listItem" ? " " : "");
const sectionsOf = (content: unknown) =>
	(((content as Node | null)?.content ?? []) as Node[]).reduce<DetailSection[]>((sections, node) => {
		if (node.type === "heading") sections.push({ heading: plain(node).trim(), text: "" });
		const last = sections.at(-1);
		if (last && node.type !== "heading") {
			const lines =
				node.type === "bulletList"
					? (node.content ?? []).map((item) => `- ${plain(item).trim()}`)
					: [plain(node).trim()];
			last.text = [last.text, ...lines].filter(Boolean).join("\n");
		}
		return sections;
	}, []);

test("details saved as sections load back as the exact rich text shoppers saw", async () => {
	const { data } = await mockCommerce.productBrowse({ active: true, limit: 100 });
	const seed = await getAdminSeed();
	const state = newDemo(seed.snapshot, seed.media);
	const legacy = JSON.parse(JSON.stringify(state));
	legacy.published.products = legacy.published.products.map(
		(p: { content?: unknown; details?: unknown }) => ({
			...p,
			details: sectionsOf(p.details),
		}),
	);
	const upgraded = parseDemoState(legacy);
	for (const product of data) {
		expect(upgraded.published.products.find((p) => p.id === product.id)?.details).toEqual(
			product.content ?? undefined,
		);
	}
	expect(Array.isArray(legacy.published.products[0].details)).toBe(true);
});

test("blank documents hide the section and unsafe links are refused", () => {
	expect(isBlankDoc({ type: "doc", content: [{ type: "paragraph" }] })).toBe(true);
	expect(isBlankDoc(contentFromDetails("", [{ heading: "Care", text: "- Dry clean" }]))).toBe(false);
	const link = (href: string) => ({
		type: "doc",
		content: [
			{
				type: "paragraph",
				content: [{ type: "text", text: "x", marks: [{ type: "link", attrs: { href } }] }],
			},
		],
	});
	expect(() => assertRichText(link("https://rinaz.studio"))).not.toThrow();
	expect(() => assertRichText(link("/category/haute-abayas"))).not.toThrow();
	expect(() => assertRichText(link("javascript:alert(1)"))).toThrow();
	expect(() => assertRichText(link("//evil.example"))).toThrow();
});
