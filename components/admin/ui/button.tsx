"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";
import type * as React from "react";

// Kestrel buttons: full pills, 14px medium text, a soft press-in on click.
const buttonVariants = cva(
	"group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-[transform,background-color,color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none select-none active:not-aria-[haspopup]:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
	{
		variants: {
			variant: {
				default:
					"bg-ks-brand text-white shadow-[0_8px_20px_-10px_color-mix(in_oklab,var(--ks-brand)_80%,transparent)] hover:bg-[color-mix(in_oklab,var(--ks-brand)_88%,var(--ops-ink))]",
				outline:
					"border-ops-line-strong bg-transparent text-ops-ink hover:bg-ops-sunken aria-expanded:bg-ops-sunken",
				secondary: "bg-ks-soft text-ks-brand-ink hover:bg-ks-soft2 aria-expanded:bg-ks-soft2",
				ghost: "text-ops-muted hover:bg-ops-sunken hover:text-ops-ink aria-expanded:bg-ops-sunken",
				destructive: "bg-ops-bad text-white hover:bg-[color-mix(in_oklab,var(--ops-bad)_86%,#000)]",
				link: "text-ks-brand underline-offset-4 hover:underline",
			},
			size: {
				default: "h-[38px] gap-2 px-4 text-sm",
				xs: "h-7 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
				sm: "h-8 gap-1.5 px-3 text-[13px] [&_svg:not([class*='size-'])]:size-3.5",
				lg: "h-11 gap-2 px-5 text-[15px]",
				icon: "size-9 rounded-[9px] [&_svg:not([class*='size-'])]:size-[18px]",
				"icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
				"icon-sm": "size-8 rounded-[9px] [&_svg:not([class*='size-'])]:size-4",
				"icon-lg": "size-10 rounded-[10px] [&_svg:not([class*='size-'])]:size-5",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

// Magnetic pull for primary buttons: the button drifts toward the pointer (at most 5px) and
// springs back to centre on leave. Mouse only; reduced motion turns it off in CSS.
const magnetic = (event: React.PointerEvent<HTMLElement>) => {
	if (event.pointerType !== "mouse") return;
	const el = event.currentTarget;
	const box = el.getBoundingClientRect();
	const dx = (event.clientX - (box.left + box.width / 2)) / (box.width / 2);
	const dy = (event.clientY - (box.top + box.height / 2)) / (box.height / 2);
	el.style.setProperty("--mx", `${(dx * 5).toFixed(2)}px`);
	el.style.setProperty("--my", `${(dy * 4).toFixed(2)}px`);
};
const release = (event: React.PointerEvent<HTMLElement>) => {
	event.currentTarget.style.setProperty("--mx", "0px");
	event.currentTarget.style.setProperty("--my", "0px");
};

function Button({
	className,
	variant = "default",
	size = "default",
	asChild = false,
	onPointerMove,
	onPointerLeave,
	...props
}: React.ComponentProps<"button"> &
	VariantProps<typeof buttonVariants> & {
		asChild?: boolean;
	}) {
	const Comp = asChild ? Slot.Root : "button";
	const isMagnetic = variant === "default" && !String(size).startsWith("icon");

	return (
		<Comp
			data-slot="button"
			data-variant={variant}
			data-size={size}
			data-magnetic={isMagnetic || undefined}
			className={cn(buttonVariants({ variant, size, className }))}
			onPointerMove={(event: React.PointerEvent<HTMLButtonElement>) => {
				if (isMagnetic) magnetic(event);
				onPointerMove?.(event);
			}}
			onPointerLeave={(event: React.PointerEvent<HTMLButtonElement>) => {
				if (isMagnetic) release(event);
				onPointerLeave?.(event);
			}}
			{...props}
		/>
	);
}

export { Button, buttonVariants };
