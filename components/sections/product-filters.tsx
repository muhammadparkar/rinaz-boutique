"use client";

import { SlidersHorizontalIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, startTransition, useOptimistic, useState } from "react";
import { useFormatPrice } from "@/components/currency";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import type { APIProductFiltersResult } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { encodeVts, parseVts } from "@/lib/vts";

// Search params owned by the filters, cleared by "Clear all".
const FILTER_KEYS = ["category", "collection", "brand", "priceMin", "priceMax", "vts"] as const;

// Max entries shown per filter group before collapsing the rest behind "Show more".
const VISIBLE_ENTRY_LIMIT = 10;

/** Renders a list of filter entries, truncated to `limit` with a "Show more"/"Show less" toggle. */
function CollapsibleList<T>({
	items,
	className,
	renderItem,
	limit = VISIBLE_ENTRY_LIMIT,
}: {
	items: T[];
	className?: string;
	renderItem: (item: T) => ReactNode;
	limit?: number;
}) {
	const [expanded, setExpanded] = useState(false);
	const visible = expanded ? items : items.slice(0, limit);
	const hasMore = items.length > limit;

	return (
		<>
			<ul className={className}>{visible.map(renderItem)}</ul>
			{hasMore && (
				<button
					type="button"
					onClick={() => setExpanded((prev) => !prev)}
					className="mt-2 px-2 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
				>
					{expanded ? "Show less" : "Show more"}
				</button>
			)}
		</>
	);
}

type FilterControlsProps = {
	facets: APIProductFiltersResult;
	showCategories?: boolean;
	showCollections?: boolean;
};

function FilterControls({ facets, showCategories = true, showCollections = true }: FilterControlsProps) {
	const formatPrice = useFormatPrice();
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();

	const selectedVts = parseVts(searchParams.get("vts"));
	const [optimisticVts, setOptimisticVts] = useOptimistic(selectedVts);

	// KNOWN LIMITATION: the filters endpoint reports price bounds — and matches
	// priceMin/priceMax — in NET minor units, with no gross twin. On a tax-inclusive
	// store the slider therefore reads slightly below the prices shown on the cards.
	// Grossing them up here would desync the slider from the query the API actually
	// runs, so the bounds stay net until the endpoint exposes gross bounds of its own.
	const { min: priceFloor, max: priceCeil } = facets.priceBounds;
	const priceMinParam = searchParams.get("priceMin");
	const priceMaxParam = searchParams.get("priceMax");
	const [priceRange, setPriceRange] = useState<[number, number]>([
		priceMinParam ? Number(priceMinParam) : priceFloor,
		priceMaxParam ? Number(priceMaxParam) : priceCeil,
	]);

	const commit = (mutate: (params: URLSearchParams) => void) => {
		const params = new URLSearchParams(searchParams.toString());
		mutate(params);
		// Any filter change can shrink the result set — return to the first page.
		params.delete("page");
		startTransition(() => {
			router.push(params.size ? `${pathname}?${params}` : pathname, { scroll: false });
		});
	};

	const setSingle = (key: string, value: string) => {
		commit((params) => {
			if (params.get(key) === value) {
				params.delete(key);
			} else {
				params.set(key, value);
			}
		});
	};

	const toggleVariantValue = (label: string, value: string, checked: boolean) => {
		const current = optimisticVts[label] ?? [];
		const next = checked ? [...new Set([...current, value])] : current.filter((v) => v !== value);
		const nextRecord = { ...optimisticVts, [label]: next };
		startTransition(() => {
			setOptimisticVts(nextRecord);
			const encoded = encodeVts(nextRecord);
			commit((params) => {
				if (encoded) {
					params.set("vts", encoded);
				} else {
					params.delete("vts");
				}
			});
		});
	};

	const clearAll = () => {
		setPriceRange([priceFloor, priceCeil]);
		commit((params) => {
			for (const key of FILTER_KEYS) {
				params.delete(key);
			}
		});
	};

	const hasActiveFilters = FILTER_KEYS.some((key) => searchParams.has(key));
	const hasPrice = priceCeil > priceFloor;

	const optionRow = (id: string, label: string, checked: boolean, onChange: (checked: boolean) => void) => (
		<li key={id} className="flex items-center gap-3">
			<Checkbox id={id} checked={checked} onCheckedChange={(state) => onChange(state === true)} />
			<label
				htmlFor={id}
				className={cn("cursor-pointer text-[15px]", checked ? "text-foreground" : "text-foreground/80")}
			>
				{label}
			</label>
		</li>
	);
	const singleGroup = (key: string, title: string, items: { name: string; slug: string }[]) => (
		<FilterGroup title={title}>
			<CollapsibleList
				items={items}
				className="space-y-3"
				renderItem={(item) =>
					optionRow(`${key}-${item.slug}`, item.name, searchParams.get(key) === item.slug, () =>
						setSingle(key, item.slug),
					)
				}
			/>
		</FilterGroup>
	);

	return (
		<div>
			<div className="flex items-center justify-between border-b border-border pb-4">
				<h2 className="font-(family-name:--font-storefront-body)! text-[17px]! font-medium! tracking-normal!">
					Filters
				</h2>
				<button
					type="button"
					onClick={clearAll}
					disabled={!hasActiveFilters}
					className="text-sm text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
				>
					Clear all
				</button>
			</div>

			{showCategories &&
				facets.categories.length > 0 &&
				singleGroup("category", "Category", facets.categories)}
			{showCollections &&
				facets.collections.length > 0 &&
				singleGroup("collection", "Collection", facets.collections)}

			{facets.variantTypes.map((vt) => {
				const selectedValues = optimisticVts[vt.label] ?? [];
				return (
					<FilterGroup key={vt.label} title={vt.label}>
						<CollapsibleList
							items={vt.values}
							className="space-y-3"
							renderItem={(value) =>
								optionRow(`${vt.label}-${value}`, value, selectedValues.includes(value), (checked) =>
									toggleVariantValue(vt.label, value, checked),
								)
							}
						/>
					</FilterGroup>
				);
			})}

			{facets.brands.length > 0 && singleGroup("brand", "Brand", facets.brands)}

			{hasPrice && (
				<FilterGroup title="Price">
					<div className="px-1 pt-2">
						<Slider
							value={priceRange}
							min={priceFloor}
							max={priceCeil}
							step={1}
							minStepsBetweenThumbs={1}
							onValueChange={(value) => setPriceRange(value as [number, number])}
							onValueCommit={([min = priceFloor, max = priceCeil]) =>
								commit((params) => {
									if (min <= priceFloor) {
										params.delete("priceMin");
									} else {
										params.set("priceMin", String(min));
									}
									if (max >= priceCeil) {
										params.delete("priceMax");
									} else {
										params.set("priceMax", String(max));
									}
								})
							}
						/>
						<div className="mt-4 flex justify-between text-[15px] text-foreground tabular-nums">
							<span>{formatPrice(priceRange[0])}</span>
							<span>{formatPrice(priceRange[1])}</span>
						</div>
					</div>
				</FilterGroup>
			)}
		</div>
	);
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="border-b border-border py-6">
			<h3 className="mb-4 font-(family-name:--font-storefront-body)! text-sm! font-medium! tracking-[0.08em]! text-foreground uppercase">
				{title}
			</h3>
			{children}
		</section>
	);
}

/** Desktop sidebar filters (hidden on small screens — use `ProductFiltersMobile` there). */
export function ProductFilters({ className, ...props }: FilterControlsProps & { className?: string }) {
	return (
		<aside
			className={cn(
				"hidden lg:sticky lg:top-36 lg:block lg:max-h-[calc(100vh-10rem)] lg:self-start lg:overflow-y-auto",
				className,
			)}
		>
			<FilterControls {...props} />
		</aside>
	);
}

/** Mobile filters trigger + slide-over sheet (hidden on large screens). */
export function ProductFiltersMobile(props: FilterControlsProps) {
	const searchParams = useSearchParams();
	const activeCount = FILTER_KEYS.filter((key) => searchParams.has(key)).length;

	return (
		<Sheet>
			<SheetTrigger asChild>
				<Button variant="outline" size="sm" className="lg:hidden">
					<SlidersHorizontalIcon className="size-4" />
					Filters
					{activeCount > 0 && (
						<span className="ml-1 rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
							{activeCount}
						</span>
					)}
				</Button>
			</SheetTrigger>
			<SheetContent side="left" className="w-[85vw] max-w-sm overflow-y-auto">
				<SheetHeader>
					<SheetTitle>Filters</SheetTitle>
					<SheetDescription className="sr-only">Refine the product list</SheetDescription>
				</SheetHeader>
				<div className="px-4 pb-8">
					<FilterControls {...props} />
				</div>
			</SheetContent>
		</Sheet>
	);
}
