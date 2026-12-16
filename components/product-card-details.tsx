import type { ReactNode } from "react";

export function ProductCardDetails({ name, price }: { name: string; price: ReactNode }) {
	return (
		<div className="product-card-details flex items-baseline justify-between gap-4 text-left">
			<h3 className="card-name min-w-0 truncate" title={name}>
				{name}
			</h3>
			<p className="card-price shrink-0">{price}</p>
		</div>
	);
}
