import { cacheLife } from "next/cache";
import { placeholderCards } from "@/components/placeholder-card";
import { ProductCard } from "@/components/product-card";
import { commerce } from "@/lib/commerce";
import type {
	APICollectionGetByIdResult,
	APIProductGetByIdResult,
	APIProductsBrowseResult,
} from "@/lib/commerce-types";
import { ProductGridLayout } from "./product-grid-layout";

export type Product = APIProductsBrowseResult["data"][number];

type ProductGridProps = {
	title?: string;
	description?: string;
	products?: (
		| Product
		| APICollectionGetByIdResult["productCollections"][number]["product"]
		| NonNullable<APIProductGetByIdResult>
	)[];
	limit?: number;
	showViewAll?: boolean;
	viewAllHref?: string;
	/** Cards to show when there are no products, so an empty section keeps its layout. */
	placeholders?: number;
};

export async function ProductGrid({
	title = "Featured Products",
	description = "Handpicked favorites from our collection",
	products,
	limit = 6,
	showViewAll = true,
	viewAllHref = "/products",
	placeholders = 0,
}: ProductGridProps) {
	"use cache";
	cacheLife("minutes");

	const displayProducts = products ?? (await commerce.productBrowse({ active: true, limit })).data;

	return (
		<ProductGridLayout
			title={title}
			description={description}
			showViewAll={showViewAll}
			viewAllHref={viewAllHref}
		>
			{displayProducts.length
				? displayProducts.map((product) => <ProductCard key={product.id} product={product} />)
				: placeholderCards(placeholders)}
		</ProductGridLayout>
	);
}
