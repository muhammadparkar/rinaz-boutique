import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { TiptapRenderer } from "./tiptap-renderer";

const text = (value: string, marks: Record<string, unknown>[] = []) => ({ type: "text", text: value, marks });

test("everything the product details editor can produce renders on the storefront", () => {
	const html = renderToStaticMarkup(
		<TiptapRenderer
			content={{
				type: "doc",
				content: [
					{ type: "heading", attrs: { level: 3, textAlign: "center" }, content: [text("Care Guide")] },
					{
						type: "paragraph",
						content: [
							text("Dry clean", [{ type: "bold" }]),
							text(" only, "),
							text("never", [{ type: "italic" }]),
							text(" bleach "),
							text("gently", [{ type: "underline" }]),
							text(" old", [{ type: "strike" }]),
							text(" see "),
							text("sizing", [{ type: "link", attrs: { href: "/faq" } }]),
						],
					},
					{
						type: "bulletList",
						content: [{ type: "listItem", content: [{ type: "paragraph", content: [text("Steam")] }] }],
					},
					{
						type: "orderedList",
						content: [{ type: "listItem", content: [{ type: "paragraph", content: [text("Fold")] }] }],
					},
					{ type: "heading", attrs: { level: 4 }, content: [text("Notes")] },
				],
			}}
		/>,
	);
	for (const fragment of [
		"Care Guide</h3>",
		"text-align:center",
		"<strong>Dry clean</strong>",
		"<em>never</em>",
		"<u>gently</u>",
		"<s> old</s>",
		'href="/faq"',
		"<ul><li>",
		"Steam</p></li></ul>",
		"<ol><li>",
		"Fold</p></li></ol>",
		"Notes</h4>",
	])
		expect(html).toContain(fragment);
});
