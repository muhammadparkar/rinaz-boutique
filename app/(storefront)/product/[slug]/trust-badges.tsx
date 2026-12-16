import type { LucideIcon } from "lucide-react";
import { RotateCcw, ShieldCheck, Truck } from "lucide-react";

type TrustBadge = {
	icon: LucideIcon;
	title: string;
	description: string;
};

const defaultBadges: TrustBadge[] = [
	{ icon: Truck, title: "DHL Express", description: "Free over ₹33,400" },
	{ icon: ShieldCheck, title: "Certified Authentic", description: "18K gold · VVS1" },
	{ icon: RotateCcw, title: "14-Day Returns", description: "Doorstep pickup" },
];

export function TrustBadges({ badges = defaultBadges }: { badges?: TrustBadge[] }) {
	return (
		<div className="grid grid-cols-3 gap-4 rounded-lg border border-border p-5">
			{badges.map((badge) => (
				<div key={badge.title} className="flex flex-col items-center text-center">
					<badge.icon className="mb-2 size-5 text-foreground/70" aria-hidden="true" />
					<span className="text-sm font-medium">{badge.title}</span>
					<span className="mt-0.5 text-xs text-muted-foreground">{badge.description}</span>
				</div>
			))}
		</div>
	);
}
