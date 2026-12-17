"use client";

import {
	ArrowClockwise,
	ArrowCounterClockwise,
	type Icon,
	LinkBreak,
	LinkSimple,
	ListBullets,
	ListNumbers,
	TextAlignCenter,
	TextAlignLeft,
	TextAlignRight,
	TextB,
	TextHFour,
	TextHThree,
	TextItalic,
	TextStrikethrough,
	TextT,
	TextUnderline,
} from "@phosphor-icons/react";
import { TextAlign } from "@tiptap/extension-text-align";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import type { JSONContent } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { IconButton } from "./operations/components/ui";

/**
 * One large formatted-text box with a toolbar, for product details. Its output is the Tiptap JSON the
 * storefront renders (components/tiptap-renderer.tsx), so keep the extensions in step with that file.
 * Pasted content keeps bold, italics, lists, links and headings; colours and fonts are dropped so
 * pasted text always matches the store's typography.
 */
export function RichTextEditor({
	id,
	value,
	onChange,
}: {
	id: string;
	value: JSONContent | undefined;
	onChange: (doc: JSONContent) => void;
}) {
	const editor = useEditor({
		immediatelyRender: false,
		shouldRerenderOnTransaction: true,
		extensions: [
			StarterKit.configure({
				heading: { levels: [3, 4] },
				code: false,
				codeBlock: false,
				link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
			}),
			TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right"] }),
		],
		content: value ?? "",
		editorProps: {
			attributes: {
				id,
				role: "textbox",
				"aria-multiline": "true",
				class:
					"prose prose-sm dark:prose-invert max-w-none min-h-[320px] px-4 py-3 text-[14px] text-ops-ink focus:outline-none prose-headings:font-semibold prose-headings:text-ops-ink prose-p:my-2 prose-li:my-0.5",
			},
			// Pasted page titles (h1/h2) become section headings instead of huge text.
			transformPastedHTML: (html) => html.replace(/<(\/?)h[12](\s|>)/gi, "<$1h3$2"),
		},
		onUpdate: ({ editor }) => onChange(editor.getJSON() as JSONContent),
	});

	const tool = (label: string, icon: Icon, active: boolean, run: () => void, disabled = false) => (
		<IconButton
			key={label}
			icon={icon}
			label={label}
			size={16}
			aria-pressed={active}
			disabled={!editor || disabled}
			onMouseDown={(e) => e.preventDefault()}
			onClick={run}
			className={cn(active && "bg-ops-ink text-ops-bg hover:bg-ops-ink hover:text-ops-bg")}
		/>
	);
	const chain = () => editor?.chain().focus();
	const is = (name: string, attrs?: Record<string, unknown>) => Boolean(editor?.isActive(name, attrs));
	const align = (side: string) => Boolean(editor?.isActive({ textAlign: side }));
	const setLink = () => {
		const current = String(editor?.getAttributes("link").href ?? "");
		const input = window.prompt("Link address (https://…, mailto:… or /page)", current);
		if (input === null) return;
		const href = input.trim().replace(/^(?!https?:\/\/|mailto:|\/|#)(?=\S)/i, "https://");
		if (!href) chain()?.extendMarkRange("link").unsetLink().run();
		else if (/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href))
			chain()?.extendMarkRange("link").setLink({ href }).run();
		else window.alert("Links must start with https://, mailto: or /.");
	};
	const divider = <span aria-hidden className="mx-1 h-5 w-px bg-ops-line" />;

	return (
		<div className="overflow-clip rounded-[14px] border border-ops-line-strong bg-[var(--cb-glass-2)] focus-within:border-ops-ink">
			<div
				role="toolbar"
				aria-label="Formatting"
				aria-controls={id}
				className="sticky top-16 z-10 flex flex-wrap items-center gap-0.5 border-ops-line border-b bg-ops-surface/90 px-2 py-1.5 backdrop-blur"
			>
				{tool("Undo", ArrowCounterClockwise, false, () => chain()?.undo().run(), !editor?.can().undo())}
				{tool("Redo", ArrowClockwise, false, () => chain()?.redo().run(), !editor?.can().redo())}
				{divider}
				{tool("Normal text", TextT, is("paragraph"), () => chain()?.setParagraph().run())}
				{tool("Heading", TextHThree, is("heading", { level: 3 }), () =>
					chain()?.toggleHeading({ level: 3 }).run(),
				)}
				{tool("Small heading", TextHFour, is("heading", { level: 4 }), () =>
					chain()?.toggleHeading({ level: 4 }).run(),
				)}
				{divider}
				{tool("Bold", TextB, is("bold"), () => chain()?.toggleBold().run())}
				{tool("Italic", TextItalic, is("italic"), () => chain()?.toggleItalic().run())}
				{tool("Underline", TextUnderline, is("underline"), () => chain()?.toggleUnderline().run())}
				{tool("Strikethrough", TextStrikethrough, is("strike"), () => chain()?.toggleStrike().run())}
				{divider}
				{tool("Bulleted list", ListBullets, is("bulletList"), () => chain()?.toggleBulletList().run())}
				{tool("Numbered list", ListNumbers, is("orderedList"), () => chain()?.toggleOrderedList().run())}
				{divider}
				{tool("Align left", TextAlignLeft, align("left"), () => chain()?.setTextAlign("left").run())}
				{tool("Align centre", TextAlignCenter, align("center"), () => chain()?.setTextAlign("center").run())}
				{tool("Align right", TextAlignRight, align("right"), () => chain()?.setTextAlign("right").run())}
				{divider}
				{tool("Add or edit link", LinkSimple, is("link"), setLink)}
				{tool(
					"Remove link",
					LinkBreak,
					false,
					() => chain()?.extendMarkRange("link").unsetLink().run(),
					!is("link"),
				)}
			</div>
			<EditorContent editor={editor} />
		</div>
	);
}
