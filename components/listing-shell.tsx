import Link from "next/link";
import { Fragment, type ReactNode, Suspense } from "react";
import { SortLinks, SortSelect } from "@/app/(storefront)/products/products-sort-select";
import { ProductGridSkeleton } from "@/components/product-grid-skeleton";
import { ProductFilters, ProductFiltersMobile } from "@/components/sections/product-filters";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { APIProductFiltersResult } from "@/lib/commerce-types";
import { LISTING_SORT_OPTIONS } from "@/lib/facets";

type Crumb = { name: string; href?: string };

// Shared listing layout keeps heading in the shell and request-time controls with the grid.
// The controls read useSearchParams(), so they share one Suspense boundary with the grid while the
// breadcrumb and heading stay in the prerendered shell.
export function ListingShell({
	crumbs,
	title,
	description,
	facets,
	showCategories = true,
	showCollections = true,
	children,
}: {
	crumbs: Crumb[];
	title: string;
	description?: string | null;
	facets: APIProductFiltersResult;
	showCategories?: boolean;
	showCollections?: boolean;
	children: ReactNode;
}) {
	const filtersAvailable =
		(showCategories && facets.categories.length > 0) ||
		(showCollections && facets.collections.length > 0) ||
		facets.brands.length > 0 ||
		facets.variantTypes.length > 0 ||
		facets.priceBounds.max > 0;
	const filterProps = { facets, showCategories, showCollections };
	// The heading renders in both the fallback and the resolved tree, so it is in the prerendered
	// shell while the sort control (request-time: it reads the URL) shares the grid's boundary.
	const heading = (aside: ReactNode) => (
		<div className="mb-8 flex items-end justify-between gap-8 lg:mb-10">
			<div className="min-w-0">
				<h1>{title}</h1>
				{description && (
					<p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">{description}</p>
				)}
			</div>
			{aside}
		</div>
	);

	return (
		<div className="mx-auto max-w-7xl px-5 py-8 sm:px-6 lg:px-12 lg:py-12">
			<Breadcrumb className="mb-6">
				<BreadcrumbList>
					<BreadcrumbItem>
						<BreadcrumbLink asChild>
							<Link href="/">Home</Link>
						</BreadcrumbLink>
					</BreadcrumbItem>
					{crumbs.map((crumb) => (
						<Fragment key={crumb.name}>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								{crumb.href ? (
									<BreadcrumbLink asChild>
										<Link href={crumb.href}>{crumb.name}</Link>
									</BreadcrumbLink>
								) : (
									<BreadcrumbPage>{crumb.name}</BreadcrumbPage>
								)}
							</BreadcrumbItem>
						</Fragment>
					))}
				</BreadcrumbList>
			</Breadcrumb>

			<Suspense
				fallback={
					<>
						{heading(null)}
						<ProductGridSkeleton />
					</>
				}
			>
				{heading(
					<div className="hidden shrink-0 items-center gap-4 lg:flex">
						<span className="text-sm text-muted-foreground">Sort by</span>
						<SortLinks options={LISTING_SORT_OPTIONS} />
					</div>,
				)}
				<div
					className={filtersAvailable ? "lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12 xl:gap-16" : ""}
				>
					{filtersAvailable && <ProductFilters {...filterProps} />}

					<div className="min-w-0">
						<div className="mb-6 flex items-center justify-between gap-3 border-y border-border py-3 lg:hidden">
							{filtersAvailable ? <ProductFiltersMobile {...filterProps} /> : <span />}
							<SortSelect options={LISTING_SORT_OPTIONS} />
						</div>
						{children}
					</div>
				</div>
			</Suspense>
		</div>
	);
}
