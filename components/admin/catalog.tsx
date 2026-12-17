"use client";
import { Archive, PencilSimple } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
	ArrowLeft,
	FileStack,
	FlaskConical,
	Globe,
	Plus,
	Save,
	Search,
} from "@/components/admin/preset-icons";
import { Button } from "@/components/admin/ui/button";
import { Checkbox } from "@/components/admin/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/admin/ui/dialog";
import { Input } from "@/components/admin/ui/input";
import { Label } from "@/components/admin/ui/label";
import { Switch } from "@/components/admin/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/admin/ui/table";
import type { Category, DemoState, Product, Variant } from "@/lib/admin/model";
import { contentFromDetails } from "@/lib/admin/product-details";
import { CURRENCY, LOCALE, PLACEHOLDER_IMAGE } from "@/lib/constants";
import { formatMoney, toMinor as toPaise, toMajor as toRupees } from "@/lib/money";
import { slugify } from "@/lib/utils";
import { ActionButton } from "./motion";
import { Badge, IconButton, StatusBadge } from "./operations/components/ui";
import { useAdmin } from "./provider";
import { RichTextEditor } from "./rich-text-editor";
import {
	AdminImage,
	Confirm,
	EmptyState,
	Field,
	ImagePickerDialog,
	MediaPicker,
	PageHeading,
	SelectField,
	SlugField,
} from "./shared";

const money = (amount: string) => formatMoney({ amount, currency: CURRENCY, locale: LOCALE });
const newVariant = (): Variant => ({
	id: crypto.randomUUID(),
	sku: "",
	label: "Default",
	price: "0",
	originalPrice: "0",
	stock: 0,
	images: [],
	attributes: {},
});
// A product is "unpublished" when its draft differs from what the storefront serves.
const isUnpublished = (draft: Product, published: Product[]) =>
	JSON.stringify(draft) !== JSON.stringify(published.find((p) => p.id === draft.id));

// Copies the given draft products (and the category list they reference) to the published catalog.
const publishProducts = (state: DemoState, products: Product[]): DemoState => ({
	...state,
	published: {
		...state.published,
		categories: structuredClone(state.draft.categories),
		products: [
			...state.published.products.map((p) => products.find((item) => item.id === p.id) ?? p),
			...products.filter((item) => !state.published.products.some((p) => p.id === item.id)),
		].map((p) => structuredClone(p)),
	},
	publishedAt: new Date().toISOString(),
});

/** Everything in the catalog draft that differs from what is live: edits, new and deleted products, categories. */
export function catalogChanges(state: DemoState) {
	const changed = state.draft.products.filter((p) => isUnpublished(p, state.published.products));
	const removed = state.published.products.filter((p) => !state.draft.products.some((d) => d.id === p.id));
	const categories = JSON.stringify(state.draft.categories) !== JSON.stringify(state.published.categories);
	return { changed, removed, categories, count: changed.length + removed.length + (categories ? 1 : 0) };
}

// Makes the whole catalog draft live: product edits, additions, deletions, stock and categories.
const publishCatalogDraft = (state: DemoState): DemoState => ({
	...state,
	published: {
		...state.published,
		categories: structuredClone(state.draft.categories),
		products: structuredClone(state.draft.products),
	},
	publishedAt: new Date().toISOString(),
});

/** Shown on Products, Categories and Inventory whenever the catalog draft is ahead of the live store. */
export function CatalogPublishBar() {
	const { state, commit, role } = useAdmin();
	const { changed, removed, categories, count } = catalogChanges(state);
	if (!count) return null;
	const parts = [
		changed.length && `${changed.length} ${changed.length === 1 ? "product" : "products"} edited or added`,
		removed.length && `${removed.length} deleted`,
		categories && "category changes",
	].filter(Boolean);
	return (
		<div
			role="status"
			className="mb-5 flex items-center justify-between gap-3 rounded-[18px] bg-ops-warn-soft py-2.5 pr-2.5 pl-4 sm:flex-wrap sm:py-3 sm:pr-3"
		>
			<p className="min-w-0 text-sm text-ops-ink">
				<span className="sm:hidden">
					{count} {count === 1 ? "change" : "changes"} not live yet
				</span>
				<span className="hidden sm:inline">
					Not live yet: {parts.join(", ")}. The storefront updates when you publish.
				</span>
			</p>
			{role === "Owner" ? (
				<ActionButton
					variant="publish"
					onAction={() =>
						confirmImages(changed)
							? commit(publishCatalogDraft(state), `Published ${count} catalog changes`, "catalog")
							: false
					}
				>
					<span className="sm:hidden">Publish ({count})</span>
					<span className="hidden sm:inline">Publish catalog changes ({count})</span>
				</ActionButton>
			) : (
				<span className="text-xs text-muted-foreground">Waiting for an Owner to publish</span>
			)}
		</div>
	);
}

// Publishing a hidden ("draft") product means putting it on the store, so it goes live as published.
const goLive = (p: Product): Product => (p.status === "draft" ? { ...p, status: "published" } : p);

/** Publishes only the chosen pending products: edits and additions go live, chosen deletions leave. */
export const publishSelected = (state: DemoState, ids: string[]): DemoState => {
	const { changed, removed } = catalogChanges(state);
	const live = changed.filter((p) => ids.includes(p.id)).map(goLive);
	const next = publishProducts(
		{
			...state,
			draft: {
				...state.draft,
				products: state.draft.products.map((p) => live.find((l) => l.id === p.id) ?? p),
			},
		},
		live,
	);
	const gone = removed.filter((p) => ids.includes(p.id)).map((p) => p.id);
	return {
		...next,
		published: { ...next.published, products: next.published.products.filter((p) => !gone.includes(p.id)) },
	};
};

/** "Drafts (n)": pick which pending products to publish, like a drafts folder. */
function DraftsButton() {
	const { state, commit, role } = useAdmin();
	const { changed, removed, categories } = catalogChanges(state);
	const items = [
		...changed.map((p) => ({
			product: p,
			kind: state.published.products.some((l) => l.id === p.id) ? "Edited" : "New",
		})),
		...removed.map((p) => ({ product: p, kind: "Deleted" })),
	];
	const [open, setOpen] = useState(false);
	const [picked, setPicked] = useState<string[]>([]);
	if (!items.length) return null;
	const all = picked.length === items.length;
	const toggle = (id: string) =>
		setPicked((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<Button
				variant="outline"
				onClick={() => {
					setPicked(items.map((i) => i.product.id));
					setOpen(true);
				}}
			>
				<FileStack aria-hidden />
				Drafts
				<span className="ops-num rounded-full bg-ops-ink px-1.5 text-[11px] leading-5 text-ops-bg">
					{items.length}
				</span>
			</Button>
			<DialogContent className="admin-workspace max-w-lg">
				<DialogHeader>
					<DialogTitle>Drafts</DialogTitle>
					<DialogDescription>
						Products saved but not live yet. Choose what to publish; the rest stay as drafts.
					</DialogDescription>
				</DialogHeader>
				<label
					htmlFor="drafts-all"
					className="flex items-center gap-3 border-ops-line border-b pb-3 text-sm font-medium"
				>
					<Checkbox
						id="drafts-all"
						checked={all ? true : picked.length ? "indeterminate" : false}
						onCheckedChange={() => setPicked(all ? [] : items.map((i) => i.product.id))}
					/>
					Select all ({items.length})
				</label>
				<ul className="-mx-1 max-h-[50vh] space-y-1 overflow-y-auto px-1">
					{items.map(({ product, kind }) => (
						<li key={product.id}>
							<label
								htmlFor={`draft-${product.id}`}
								className="flex cursor-pointer items-center gap-3 rounded-[14px] p-2 hover:bg-ops-surface-2"
							>
								<Checkbox
									id={`draft-${product.id}`}
									checked={picked.includes(product.id)}
									onCheckedChange={() => toggle(product.id)}
								/>
								<AdminImage
									src={product.images[0] ?? PLACEHOLDER_IMAGE}
									alt=""
									sizes="40px"
									className="h-12 w-9 flex-none rounded-lg object-cover"
								/>
								<span className="min-w-0 flex-1">
									<span className="block truncate text-sm font-medium">
										{product.name || "Untitled product"}
									</span>
									<span className="block text-xs text-muted-foreground">
										{kind === "Deleted"
											? "Will be removed from the store"
											: product.status === "draft"
												? "Hidden now; publishing shows it on the store"
												: "Changes will go live"}
									</span>
								</span>
								<Badge tone={kind === "New" ? "ok" : kind === "Deleted" ? "bad" : "warn"}>{kind}</Badge>
							</label>
						</li>
					))}
				</ul>
				{categories && (
					<p className="text-xs text-muted-foreground">
						Category changes are published along with any selection.
					</p>
				)}
				<DialogFooter>
					<Button variant="outline" onClick={() => setOpen(false)}>
						Cancel
					</Button>
					{role === "Owner" ? (
						<ActionButton
							variant="publish"
							disabled={!picked.length}
							onAction={async () => {
								const chosen = changed.filter((p) => picked.includes(p.id)).map(goLive);
								if (!confirmImages(chosen)) return false;
								const ok = await commit(
									publishSelected(state, picked),
									`Published ${picked.length} ${picked.length === 1 ? "draft" : "drafts"}`,
									"catalog",
								);
								if (ok) window.setTimeout(() => setOpen(false), 650);
								return ok;
							}}
						>
							Publish selected ({picked.length})
						</ActionButton>
					) : (
						<span className="self-center text-xs text-muted-foreground">Waiting for an Owner to publish</span>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

// A price raised above the original price means "no discount": the original follows it up.
const withPrice = (v: Variant, patch: Partial<Pick<Variant, "price" | "originalPrice">>) => {
	const next = { ...v, ...patch };
	return "price" in patch && Number(next.price) > Number(next.originalPrice)
		? { ...next, originalPrice: next.price }
		: next;
};

const confirmImages = (products: Product[]) => {
	const bare = products.filter((p) => p.status === "published" && p.images.length === 0);
	return (
		!bare.length ||
		window.confirm(
			`${bare.map((p) => p.name).join(", ")} ${bare.length === 1 ? "has" : "have"} no photos yet and will show the RINAZ placeholder image on the storefront. Publish anyway?`,
		)
	);
};

function ProductEditor({ original, onClose }: { original: Product; onClose: () => void }) {
	const { state, commit, setDirty, dirty, role } = useAdmin();
	const [product, setProduct] = useState(original);
	const productLive = state.published.products.some((p) => p.id === original.id);
	// The address follows the name until it is live or someone sets it by hand.
	const [slugFollows, setSlugFollows] = useState(
		!productLive && (original.slug === "" || original.slug === slugify(original.name)),
	);
	// null = picker closed; -1 = add a new image; n = replace image n.
	const [picking, setPicking] = useState<number | null>(null);
	const edit = (next: Product) => {
		setProduct(next);
		setDirty(true);
	};
	const variant = (id: string, patch: Partial<Variant>) =>
		edit({ ...product, variants: product.variants.map((v) => (v.id === id ? { ...v, ...patch } : v)) });
	// One price for every variant: on by default when all variants already share it.
	const [samePrice, setSamePrice] = useState(() =>
		original.variants.every(
			(v) =>
				v.price === original.variants[0]?.price && v.originalPrice === original.variants[0]?.originalPrice,
		),
	);
	const shared = product.variants[0];
	const isNew = !state.draft.products.some((p) => p.id === original.id);
	// Remounts the editor when Load sample replaces the details from outside it.
	const [detailsKey, setDetailsKey] = useState(0);
	// Testing aid: fills a new product with made-up details (no image) and two equally priced sizes.
	const loadSample = () => {
		const pick = (items: string[]) => items[Math.floor(Math.random() * items.length)] ?? "";
		const name = [
			pick(["Ivory", "Emerald", "Rose Gold", "Midnight", "Sage", "Champagne"]),
			pick(["Embroidered", "Chiffon", "Silk Crepe", "Zari"]),
			pick(["Abaya", "Kurti Set", "Anarkali", "Kaftan"]),
		].join(" ");
		const price = String(Number(pick(["3499", "4250", "5999", "7500"])) * 100);
		const sku = `TEST-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
		edit({
			...product,
			name,
			// A sample is a fresh product: its address always comes from the sample name.
			slug: slugify(name),
			summary: `Sample product for testing: ${name.toLowerCase()} with delicate hand finishing.`,
			details:
				contentFromDetails(
					`Sample product for testing: ${name.toLowerCase()} with delicate hand finishing.`,
					[
						{
							heading: "Craftsmanship",
							text: "- Hand-finished seams and hems\n- Soft lining for all-day comfort",
						},
						{
							heading: "Composition & Origin",
							text: "Silk crepe with a cotton-blend lining. Made in India.",
						},
					],
				) ?? undefined,
			categoryId: state.draft.categories.find((c) => c.active)?.id ?? product.categoryId,
			variants: ["S", "M"].map((label, i) => ({
				...newVariant(),
				sku: `${sku}-${i + 1}`,
				label,
				attributes: { Size: label },
				price,
				originalPrice: price,
				stock: 5,
			})),
		});
		setSamePrice(true);
		setSlugFollows(true);
		setDetailsKey((k) => k + 1);
	};
	const priceAll = (patch: Pick<Variant, "price"> | Pick<Variant, "originalPrice">) =>
		edit({ ...product, variants: product.variants.map((v) => withPrice(v, patch)) });
	// Back with unsaved edits asks first: keep editing, discard, or save as a draft.
	const [leaving, setLeaving] = useState(false);
	const close = () => (dirty ? setLeaving(true) : onClose());
	const discard = () => {
		setDirty(false);
		setLeaving(false);
		onClose();
	};
	const save = async (publish = false) => {
		if (publish && !confirmImages([product])) return false;
		const prior = state.draft.products.find((p) => p.id === product.id);
		const changes = product.variants
			.filter((v) => prior?.variants.find((p) => p.id === v.id)?.stock !== v.stock)
			.map((v) => ({
				id: crypto.randomUUID(),
				variantId: v.id,
				productName: product.name,
				before: prior?.variants.find((p) => p.id === v.id)?.stock || 0,
				after: v.stock,
				reason: "Stock set in product editor",
				at: new Date().toISOString(),
			}));
		const products = prior
			? state.draft.products.map((p) => (p.id === product.id ? product : p))
			: [...state.draft.products, product];
		const drafted: DemoState = {
			...state,
			draft: { ...state.draft, products },
			adjustments: [...changes, ...state.adjustments],
		};
		const live = goLive(product);
		const ok = await commit(
			publish
				? publishProducts(
						{
							...drafted,
							draft: { ...drafted.draft, products: products.map((p) => (p.id === live.id ? live : p)) },
						},
						[live],
					)
				: drafted,
			publish ? `Published ${product.name || "product"}` : "Product draft saved",
			"catalog",
		);
		// Let the button's check mark land before leaving the editor.
		if (ok) window.setTimeout(onClose, 650);
		return ok;
	};
	return (
		<>
			<PageHeading
				title={original.name || "A new addition"}
				description={
					role === "Owner"
						? "Save keeps changes as a draft. Publish puts them on the storefront."
						: "Your changes are saved as a draft. An Owner publishes them to the storefront."
				}
			>
				{/* Phones: Back and Load sample on one row, the two saves sharing the row below. */}
				<div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
					<div className="flex items-center justify-between gap-2">
						<Button variant="ghost" onClick={close}>
							<ArrowLeft />
							Back
						</Button>
						{isNew && (
							<Button
								variant="ghost"
								onClick={loadSample}
								className="border border-ops-line-strong border-dashed text-ops-muted"
							>
								<FlaskConical />
								Load sample
							</Button>
						)}
					</div>
					<div className="grid grid-cols-[repeat(auto-fit,minmax(0,1fr))] gap-2 sm:flex">
						<ActionButton
							variant={role === "Owner" ? "outline" : "primary"}
							onAction={() => save()}
							className="max-sm:w-full"
						>
							<Save className="size-4" aria-hidden />
							Save draft
						</ActionButton>
						{role === "Owner" && (
							<ActionButton variant="publish" onAction={() => save(true)} className="max-sm:w-full">
								<Globe className="size-4" aria-hidden />
								Save &amp; publish
							</ActionButton>
						)}
					</div>
				</div>
			</PageHeading>
			<Dialog open={leaving} onOpenChange={setLeaving}>
				<DialogContent className="admin-workspace max-w-md">
					<DialogHeader>
						<DialogTitle>Save changes before leaving?</DialogTitle>
						<DialogDescription>
							{product.name || "This product"} has unsaved edits. Discarding them can't be undone.
						</DialogDescription>
					</DialogHeader>
					{/* Phones: full-width stack, main action first. Larger screens: Keep editing left, the rest right. */}
					<DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
						<Button
							variant="outline"
							onClick={() => setLeaving(false)}
							className="max-sm:order-3 max-sm:w-full"
						>
							Keep editing
						</Button>
						<div className="flex flex-col gap-2 max-sm:contents sm:flex-row">
							<Button
								variant="ghost"
								onClick={discard}
								className="bg-ops-bad-soft text-ops-bad hover:bg-ops-bad-soft hover:text-ops-bad hover:brightness-95 max-sm:order-2 max-sm:w-full"
							>
								Discard
							</Button>
							<ActionButton
								className="max-sm:order-1 max-sm:w-full"
								onAction={async () => {
									const ok = await save();
									if (!ok) setLeaving(false);
									return ok;
								}}
							>
								<Save className="size-4" aria-hidden />
								Save draft
							</ActionButton>
						</div>
					</DialogFooter>
				</DialogContent>
			</Dialog>
			<div className="grid grid-cols-1 gap-8 xl:grid-cols-[1.5fr_1fr]">
				<section className="space-y-6 rounded-lg border bg-background p-6">
					<h2 className="text-xl">Product information</h2>
					<Field
						label="Product name"
						value={product.name}
						onChange={(name) => edit({ ...product, name, slug: slugFollows ? slugify(name) : product.slug })}
						required
					/>
					<SlugField
						prefix="/product/"
						value={product.slug}
						following={slugFollows}
						live={productLive}
						onUnlock={() => setSlugFollows(false)}
						onChange={(slug) => edit({ ...product, slug })}
					/>
					<Field
						label="Description"
						value={product.summary}
						onChange={(summary) => edit({ ...product, summary })}
						multiline
					/>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<SelectField
							label="Category"
							value={product.categoryId}
							onChange={(categoryId) => edit({ ...product, categoryId })}
							options={[
								{ value: "", label: "Select a category" },
								...state.draft.categories.map((c) => ({ value: c.id, label: c.name })),
							]}
						/>
						<SelectField
							label="Visibility"
							value={product.status}
							onChange={(status) => edit({ ...product, status: status as Product["status"] })}
							options={STATUS_OPTIONS}
						/>
					</div>
				</section>
				<section className="space-y-4 rounded-lg border bg-background p-6">
					<h2 className="text-xl">Product imagery</h2>
					{product.images.map((src, index) => (
						<div key={`${src}-${index}`} className="space-y-2">
							<AdminImage
								src={src}
								alt={product.name}
								className="aspect-[3/4] w-full max-w-56 rounded-xl object-cover"
							/>
							<div className="flex flex-wrap gap-2">
								{index === 0 ? (
									<span className="self-center text-xs text-muted-foreground">Main image</span>
								) : (
									<Button
										variant="outline"
										size="sm"
										onClick={() =>
											edit({
												...product,
												images: [src, ...product.images.filter((_, i) => i !== index)],
											})
										}
									>
										Make main image
									</Button>
								)}
								<Button variant="outline" size="sm" onClick={() => setPicking(index)}>
									Replace
								</Button>
								<Button
									variant="ghost"
									size="sm"
									onClick={() => edit({ ...product, images: product.images.filter((_, i) => i !== index) })}
								>
									Remove image
								</Button>
							</div>
						</div>
					))}
					<Button variant="outline" onClick={() => setPicking(-1)}>
						Add image
					</Button>
					<ImagePickerDialog
						open={picking !== null}
						onOpenChange={(open) => !open && setPicking(null)}
						title={picking === -1 ? "Add a product image" : "Replace image"}
						onPick={(src) =>
							edit({
								...product,
								images:
									picking === -1 || picking === null
										? [...product.images, src]
										: product.images.map((image, i) => (i === picking ? src : image)),
							})
						}
					/>
				</section>
			</div>
			<section className="mt-8 space-y-4 rounded-lg border bg-background p-6">
				<div>
					<h2 className="text-xl">
						<label htmlFor="product-details-editor">Product details</label>
					</h2>
					<p className="mt-1 text-xs text-muted-foreground">
						The full write-up shown under "Product details" on the product page. Paste formatted text or use
						the toolbar; leave it empty to hide the section.
					</p>
				</div>
				<RichTextEditor
					key={detailsKey}
					id="product-details-editor"
					value={product.details}
					onChange={(details) => edit({ ...product, details })}
				/>
			</section>
			<section className="mt-8 rounded-lg border bg-background p-6">
				<div className="mb-6 flex flex-wrap items-center justify-between gap-3">
					<div>
						<h2 className="text-xl">Variants & pricing</h2>
						<p className="mt-1 text-xs text-muted-foreground">
							Prices in rupees. The sale price must not exceed the original price.
						</p>
					</div>
					<Button
						variant="outline"
						onClick={() =>
							edit({
								...product,
								variants: [
									...product.variants,
									samePrice && shared
										? { ...newVariant(), price: shared.price, originalPrice: shared.originalPrice }
										: newVariant(),
								],
							})
						}
					>
						<Plus />
						Add variant
					</Button>
				</div>
				<div className="mb-6 space-y-4 rounded-[14px] bg-ops-sunken/60 p-4">
					<div className="flex items-center justify-between gap-4">
						<Label htmlFor="same-price" className="block text-sm leading-snug">
							Same price for all variants
							<span className="block text-xs font-normal text-muted-foreground">
								Set one price here instead of on each size.
							</span>
						</Label>
						<Switch
							id="same-price"
							checked={samePrice}
							onCheckedChange={(on) => {
								setSamePrice(on);
								if (on && shared)
									edit({
										...product,
										variants: product.variants.map((v) => ({
											...v,
											price: shared.price,
											originalPrice: shared.originalPrice,
										})),
									});
							}}
						/>
					</div>
					{samePrice && shared && (
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Field
								label="Price for every variant (₹)"
								value={toRupees(shared.price)}
								type="number"
								min={0}
								step={0.01}
								onChange={(rupees) => priceAll({ price: toPaise(rupees) })}
							/>
							<Field
								label="Original price for every variant (₹)"
								value={toRupees(shared.originalPrice)}
								type="number"
								min={0}
								step={0.01}
								onChange={(rupees) => priceAll({ originalPrice: toPaise(rupees) })}
							/>
						</div>
					)}
				</div>
				<div className="space-y-6">
					{product.variants.map((v) => (
						<div key={v.id} className="space-y-4 border-t pt-5">
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
								<Field label="Variant label" value={v.label} onChange={(label) => variant(v.id, { label })} />
								<Field label="Unique SKU" value={v.sku} onChange={(sku) => variant(v.id, { sku })} />
								<Field
									label="Sale / current price (₹)"
									value={toRupees(v.price)}
									type="number"
									min={0}
									step={0.01}
									disabled={samePrice}
									onChange={(rupees) => variant(v.id, withPrice(v, { price: toPaise(rupees) }))}
								/>
								<Field
									label="Original price (₹)"
									value={toRupees(v.originalPrice)}
									type="number"
									min={0}
									step={0.01}
									disabled={samePrice}
									onChange={(rupees) => variant(v.id, { originalPrice: toPaise(rupees) })}
								/>
								<Field
									label="Stock units"
									value={v.stock}
									type="number"
									min={0}
									step={1}
									onChange={(stock) => variant(v.id, { stock: Number(stock) })}
								/>
							</div>
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<Field
									label="Size attribute"
									value={v.attributes.Size || ""}
									onChange={(Size) => variant(v.id, { attributes: { ...v.attributes, Size } })}
								/>
								<MediaPicker
									label="Variant image"
									value={v.images[0] || ""}
									onChange={(src) => variant(v.id, { images: src ? [src] : [] })}
								/>
							</div>
							<Button
								variant="ghost"
								size="sm"
								disabled={product.variants.length < 2}
								onClick={() =>
									edit({ ...product, variants: product.variants.filter((item) => item.id !== v.id) })
								}
							>
								Remove variant
							</Button>
						</div>
					))}
				</div>
			</section>
		</>
	);
}
const STATUS_OPTIONS = [
	{ value: "published", label: "Published" },
	{ value: "draft", label: "Draft" },
	{ value: "archived", label: "Archived" },
];

export function Products() {
	const { state, commit, setDirty } = useAdmin();
	const [editing, setEditing] = useState<Product | null>(null);
	const searchParams = useSearchParams();
	const search = searchParams.get("search") ?? "";
	const [query, setQuery] = useState(search);
	useEffect(() => setQuery(search), [search]);
	const [status, setStatus] = useState("all");
	// The editor replaces the list, so remember where the list was and return there on close.
	const listScroll = useRef(0);
	useEffect(() => {
		if (!editing) window.scrollTo({ top: listScroll.current, behavior: "instant" });
		else window.scrollTo({ top: 0, behavior: "instant" });
	}, [editing]);
	const openEditor = (product: Product) => {
		listScroll.current = window.scrollY;
		setEditing(product);
	};
	if (editing) return <ProductEditor key={editing.id} original={editing} onClose={() => setEditing(null)} />;
	const filtered = state.draft.products.filter(
		(p) =>
			`${p.name} ${p.variants.map((v) => v.sku).join(" ")}`.toLowerCase().includes(query.toLowerCase()) &&
			(status === "all" || p.status === status),
	);
	return (
		<>
			<PageHeading title="Products" description="Manage products, pricing, and availability.">
				<Button
					onClick={() => {
						setDirty(false);
						openEditor({
							id: crypto.randomUUID(),
							name: "",
							slug: "",
							summary: "",
							categoryId: state.draft.categories[0]?.id || "",
							status: "draft",
							images: [],
							variants: [newVariant()],
						});
					}}
				>
					<Plus />
					Add product
				</Button>
				{/* Phones: Drafts sits beside Add product so the search field keeps the full width. */}
				<div className="sm:hidden">
					<DraftsButton />
				</div>
			</PageHeading>
			<CatalogPublishBar />
			<div className="mb-5 flex flex-wrap items-end gap-4">
				<div className="min-w-[min(100%,14rem)] flex-1 space-y-2 sm:max-w-sm">
					<Label htmlFor="product-search">Search</Label>
					<div className="relative">
						<Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
						<Input
							id="product-search"
							placeholder="Name or SKU"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							className="pl-8"
						/>
					</div>
				</div>
				<SelectField
					label="Product status"
					value={status}
					onChange={setStatus}
					options={[{ value: "all", label: "All products" }, ...STATUS_OPTIONS]}
				/>
				<div className="ml-auto hidden sm:block">
					<DraftsButton />
				</div>
			</div>
			{filtered.length ? (
				<div className="overflow-hidden rounded-lg border bg-background">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Product</TableHead>
								<TableHead>Category</TableHead>
								<TableHead>Price from</TableHead>
								<TableHead>Stock</TableHead>
								<TableHead>Status</TableHead>
								<TableHead className="w-0 whitespace-nowrap">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{filtered.map((p) => (
								<TableRow key={p.id}>
									<TableCell>
										<div className="flex min-w-56 items-center gap-3">
											<AdminImage
												src={p.images[0] || PLACEHOLDER_IMAGE}
												alt={p.name}
												className="h-16 w-12 shrink-0 rounded object-cover"
												sizes="48px"
											/>
											{/* Long names end in "…" instead of running into the next column. */}
											<div className="min-w-0 max-w-[12rem] sm:max-w-xs lg:max-w-md">
												<button
													type="button"
													title={p.name}
													className="block w-full truncate text-left font-medium hover:underline"
													onClick={() => openEditor(p)}
												>
													{p.name}
												</button>
												<p className="mt-1 text-xs text-muted-foreground">
													{p.variants.length} variants
													{isUnpublished(p, state.published.products) && (
														<span className="ml-2 font-medium text-amber-600 dark:text-amber-400">
															· Unpublished changes
														</span>
													)}
												</p>
											</div>
										</div>
									</TableCell>
									<TableCell>{state.draft.categories.find((c) => c.id === p.categoryId)?.name}</TableCell>
									<TableCell>{money(String(Math.min(...p.variants.map((v) => Number(v.price)))))}</TableCell>
									<TableCell>{p.variants.reduce((sum, v) => sum + v.stock, 0)}</TableCell>
									<TableCell>
										<StatusBadge status={p.status} />
									</TableCell>
									<TableCell>
										<div className="flex items-center gap-1">
											<IconButton icon={PencilSimple} label="Edit" size={14} onClick={() => openEditor(p)} />
											<IconButton
												icon={Archive}
												label="Archive"
												size={14}
												disabled={p.status === "archived"}
												onClick={() =>
													commit(
														{
															...state,
															draft: {
																...state.draft,
																products: state.draft.products.map((item) =>
																	item.id === p.id ? { ...item, status: "archived" } : item,
																),
															},
														},
														"Product archived in draft",
														"catalog",
													)
												}
											/>
											<Confirm
												icon
												label="Delete"
												title="Delete product draft?"
												description="Removes the product and its draft featured selections. The published snapshot remains unchanged until publishing."
												onConfirm={() =>
													commit(
														{
															...state,
															draft: {
																...state.draft,
																products: state.draft.products.filter((item) => item.id !== p.id),
																content: {
																	...state.draft.content,
																	sections: state.draft.content.sections.map((s) => ({
																		...s,
																		productIds: s.productIds.filter((id) => id !== p.id),
																	})),
																},
															},
														},
														"Product deleted from draft",
														"catalog",
													)
												}
											/>
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			) : (
				<EmptyState
					title="No products found"
					description={
						query || status !== "all"
							? "Nothing matches this search and status."
							: "Add the first product to your collection."
					}
					action={
						(query || status !== "all") && (
							<Button
								variant="outline"
								onClick={() => {
									setQuery("");
									setStatus("all");
								}}
							>
								Clear filters
							</Button>
						)
					}
				/>
			)}
		</>
	);
}
function CategoryEditor({ original, onClose }: { original: Category; onClose: () => void }) {
	const { state, commit, setDirty, dirty } = useAdmin();
	const [category, setCategory] = useState(original);
	const categoryLive = state.published.categories.some((c) => c.id === original.id);
	const [slugFollows, setSlugFollows] = useState(
		!categoryLive && (original.slug === "" || original.slug === slugify(original.name)),
	);
	const edit = (patch: Partial<Category>) => {
		setCategory({ ...category, ...patch });
		setDirty(true);
	};
	return (
		<>
			<PageHeading
				title={original.name || "New category"}
				description="Organize the collection with clear names and thoughtful imagery."
			>
				<Button
					variant="outline"
					onClick={() => {
						if (!dirty || window.confirm("Discard category edits?")) {
							setDirty(false);
							onClose();
						}
					}}
				>
					Back
				</Button>
				<Button
					onClick={async () => {
						const exists = state.draft.categories.some((c) => c.id === category.id);
						if (
							await commit(
								{
									...state,
									draft: {
										...state.draft,
										categories: exists
											? state.draft.categories.map((c) => (c.id === category.id ? category : c))
											: [...state.draft.categories, category],
									},
								},
								"Category draft saved",
								"catalog",
							)
						)
							onClose();
					}}
				>
					Save category draft
				</Button>
			</PageHeading>
			<div className="max-w-2xl space-y-6 rounded-lg border bg-background p-6">
				<Field
					label="Category name"
					value={category.name}
					onChange={(name) => edit({ name, slug: slugFollows ? slugify(name) : category.slug })}
				/>
				<SlugField
					prefix="/category/"
					value={category.slug}
					following={slugFollows}
					live={categoryLive}
					onUnlock={() => setSlugFollows(false)}
					onChange={(slug) => edit({ slug })}
				/>
				<SelectField
					label="Parent category"
					value={category.parentId || ""}
					onChange={(parentId) => edit({ parentId: parentId || null })}
					options={[
						{ value: "", label: "Top-level category" },
						...state.draft.categories
							.filter((c) => c.id !== category.id)
							.map((c) => ({ value: c.id, label: c.name })),
					]}
				/>
				<Field
					label="Display position"
					type="number"
					min={0}
					step={1}
					value={category.position}
					onChange={(position) => edit({ position: Number(position) })}
				/>
				<SelectField
					label="Visibility"
					value={String(category.active)}
					onChange={(active) => edit({ active: active === "true" })}
					options={[
						{ value: "true", label: "Visible" },
						{ value: "false", label: "Hidden" },
					]}
				/>
				<MediaPicker label="Category image" value={category.image} onChange={(image) => edit({ image })} />
				<AdminImage src={category.image} alt={category.name} className="h-64 w-full rounded object-cover" />
			</div>
		</>
	);
}
export function Categories() {
	const { state, commit } = useAdmin();
	const [editing, setEditing] = useState<Category | null>(null);
	if (editing) return <CategoryEditor key={editing.id} original={editing} onClose={() => setEditing(null)} />;
	return (
		<>
			<PageHeading title="Categories" description="Organize products into categories.">
				<Button
					onClick={() =>
						setEditing({
							id: crypto.randomUUID(),
							name: "",
							slug: "",
							parentId: null,
							image: "",
							active: true,
							position: state.draft.categories.length,
						})
					}
				>
					<Plus />
					Add category
				</Button>
			</PageHeading>
			<CatalogPublishBar />
			<div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
				{[...state.draft.categories]
					.sort((a, b) => a.position - b.position)
					.map((c) => (
						<article key={c.id} className="overflow-hidden rounded-lg border bg-background">
							<AdminImage src={c.image} alt={c.name} className="h-52 w-full object-cover" />
							<div className="space-y-4 p-5">
								<div className="flex justify-between gap-3">
									<h2 className="text-xl">{c.name}</h2>
									<StatusBadge status={c.active ? "active" : "draft"} />
								</div>
								<p className="text-xs text-muted-foreground">
									{c.parentId
										? state.draft.categories.find((item) => item.id === c.parentId)?.name
										: "Top-level"}{" "}
									· Position {c.position} · {state.draft.products.filter((p) => p.categoryId === c.id).length}{" "}
									products
								</p>
								<div className="flex justify-between gap-2">
									<Button variant="outline" size="sm" onClick={() => setEditing(c)}>
										Edit category
									</Button>
									<Confirm
										label="Delete"
										title="Delete category?"
										description="Categories with products or child categories must be reassigned before deletion."
										onConfirm={() => {
											if (
												state.draft.products.some((p) => p.categoryId === c.id) ||
												state.draft.categories.some((item) => item.parentId === c.id)
											) {
												window.alert("Reassign products and child categories first.");
												return;
											}
											commit(
												{
													...state,
													draft: {
														...state.draft,
														categories: state.draft.categories.filter((item) => item.id !== c.id),
													},
												},
												"Category deleted from draft",
												"catalog",
											);
										}}
									/>
								</div>
							</div>
						</article>
					))}
			</div>
			{!state.draft.categories.length && (
				<EmptyState
					title="Your category structure starts here"
					description="Add a category before adding products."
				/>
			)}
		</>
	);
}
