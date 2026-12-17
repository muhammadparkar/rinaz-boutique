import Image from "next/image";
import { ProductCardDetails } from "@/components/product-card-details";
import { PLACEHOLDER_IMAGE } from "@/lib/mock-store";

/** Stands in for a product in a section that has none yet, so the layout keeps its shape. */
export function PlaceholderCard() {
	return (
		<div className="min-w-0">
			<div className="relative mb-4 aspect-3/4 overflow-hidden bg-secondary">
				<Image
					src={PLACEHOLDER_IMAGE}
					alt=""
					fill
					sizes="(max-width: 639px) 64vw, (max-width: 1023px) 33vw, 25vw"
					className="object-cover"
				/>
			</div>
			<ProductCardDetails name="Coming soon" price={null} />
		</div>
	);
}

export const placeholderCards = (count: number) =>
	Array.from({ length: count }, (_, i) => <PlaceholderCard key={`placeholder-${i}`} />);
