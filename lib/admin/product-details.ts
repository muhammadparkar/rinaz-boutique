import type { JSONContent } from "@/lib/commerce-types";

/**
 * "Product details" is one rich-text document (Tiptap JSON), edited in the CMS and rendered as-is
 * under "Product details" on the product page.
 *
 * Earlier saves stored titled plain-text sections instead ("- " lines were bullets); those are
 * converted on read by contentFromDetails, which reproduces the same text the storefront showed.
 */
export type DetailSection = { heading: string; text: string };

type Node = {
	type?: string;
	text?: string;
	content?: Node[];
	marks?: { type?: string; attrs?: { href?: unknown } }[];
};

/** True when the document has no visible text, so the storefront can skip the section. */
export const isBlankDoc = (doc: JSONContent | null | undefined): boolean => {
	const visible = (node: Node): boolean => Boolean(node.text?.trim()) || (node.content ?? []).some(visible);
	return !doc || !visible(doc as Node);
};

const SAFE_HREF = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;

/** Rejects documents that are not a Tiptap doc, are huge, or link anywhere but web, mail or on-site. */
export function assertRichText(doc: unknown) {
	const node = doc as Node;
	const links = (n: Node): unknown[] => [
		...(n.marks ?? []).filter((m) => m.type === "link").map((m) => m.attrs?.href),
		...(n.content ?? []).flatMap(links),
	];
	if (
		typeof doc !== "object" ||
		doc === null ||
		node.type !== "doc" ||
		!Array.isArray(node.content) ||
		JSON.stringify(doc).length > 100_000
	)
		throw new Error("Product details must be formatted text under 100,000 characters.");
	if (links(node).some((href) => typeof href !== "string" || !SAFE_HREF.test(href)))
		throw new Error("Links in product details must start with https://, mailto: or /.");
}

const text = (value: string) => ({ type: "text", text: value });
const paragraph = (value: string) => ({ type: "paragraph", content: [text(value)] });

/** Builds the storefront's rich text; null when there is nothing to show beyond the description. */
export function contentFromDetails(
	summary: string,
	details: DetailSection[] | undefined,
): JSONContent | null {
	// A section without text (e.g. a suggested title left empty) is not shown.
	const sections = (details ?? []).filter((s) => s.text.trim());
	if (!sections.length) return null;
	const body = sections.flatMap((section) => {
		const lines = section.text
			.split("\n")
			.map((line) => line.trim())
			.filter(Boolean);
		const blocks = lines.reduce<Record<string, unknown>[]>((out, line) => {
			if (!line.startsWith("- ")) {
				out.push(paragraph(line));
				return out;
			}
			const item = { type: "listItem", content: [paragraph(line.slice(2).trim())] };
			const last = out.at(-1) as { type?: string; content?: unknown[] } | undefined;
			if (last?.type === "bulletList") {
				last.content?.push(item);
				return out;
			}
			out.push({ type: "bulletList", content: [item] });
			return out;
		}, []);
		return [
			...(section.heading.trim()
				? [{ type: "heading", attrs: { level: 3 }, content: [text(section.heading.trim())] }]
				: []),
			...blocks,
		];
	});
	return { type: "doc", content: [...(summary.trim() ? [paragraph(summary.trim())] : []), ...body] };
}
