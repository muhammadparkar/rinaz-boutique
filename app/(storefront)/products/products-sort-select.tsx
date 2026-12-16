"use client";

import Link from "next/link";
import { type ReadonlyURLSearchParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

type SortOption = { value: string; label: string };

// Build a sort href that preserves every active filter and resets to the first page.
function buildSortHref(
	searchParams: ReadonlyURLSearchParams,
	pathname: string,
	value: string,
	defaultValue: string | undefined,
): string {
	const params = new URLSearchParams(searchParams.toString());
	// Any sort change keeps the result set but reorders it — return to the first page.
	params.delete("page");
	if (value === defaultValue) {
		params.delete("sort");
	} else {
		params.set("sort", value);
	}
	return params.size ? `${pathname}?${params}` : pathname;
}

/**
 * Segmented sort control for desktop. The black highlight slides to the chosen option and
 * squashes as it lands; the choice shows immediately while the URL update navigates.
 */
export function SortLinks({ options }: { options: readonly SortOption[] }) {
	const searchParams = useSearchParams();
	const pathname = usePathname();
	const defaultValue = options[0]?.value;
	const current = searchParams.get("sort") ?? defaultValue;
	const [selected, setSelected] = useState(current);
	const links = useRef(new Map<string, HTMLAnchorElement>());
	const indicator = useRef<HTMLSpanElement>(null);
	const [box, setBox] = useState<{ left: number; width: number } | null>(null);

	useEffect(() => setSelected(current), [current]);

	useLayoutEffect(() => {
		const link = selected ? links.current.get(selected) : undefined;
		if (!link) return;
		setBox((previous) => {
			const next = { left: link.offsetLeft, width: link.offsetWidth };
			if (
				previous &&
				previous.left !== next.left &&
				!matchMedia("(prefers-reduced-motion: reduce)").matches
			) {
				indicator.current?.animate(
					[
						{ transform: "scale(1, 1)" },
						{ transform: "scale(1.12, 0.78)", offset: 0.45 },
						{ transform: "scale(0.96, 1.06)", offset: 0.75 },
						{ transform: "scale(1, 1)" },
					],
					{ duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
				);
			}
			return next;
		});
	}, [selected]);

	return (
		<nav aria-label="Sort products" className="relative inline-flex rounded-md border border-border p-1">
			<span
				ref={indicator}
				aria-hidden="true"
				className="absolute top-1 bottom-1 rounded-sm bg-foreground transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
				style={box ? { left: box.left, width: box.width } : { opacity: 0 }}
			/>
			{options.map((option) => {
				const isActive = option.value === selected;
				return (
					<Link
						key={option.value}
						ref={(node) => {
							if (node) links.current.set(option.value, node);
						}}
						href={buildSortHref(searchParams, pathname, option.value, defaultValue)}
						onClick={() => setSelected(option.value)}
						aria-current={isActive ? "true" : undefined}
						scroll={false}
						className={cn(
							"relative z-10 rounded-sm px-4 py-1.5 text-sm transition-colors duration-300",
							isActive ? "font-medium text-background" : "text-foreground/75 hover:text-foreground",
						)}
					>
						{option.label}
					</Link>
				);
			})}
		</nav>
	);
}

/** Compact sort dropdown for small screens. Reads the current sort from the URL (client-side). */
export function SortSelect({ options, className }: { options: readonly SortOption[]; className?: string }) {
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const defaultValue = options[0]?.value;
	const current = searchParams.get("sort") ?? defaultValue;

	const onChange = (value: string) => {
		router.push(buildSortHref(searchParams, pathname, value, defaultValue), { scroll: false });
	};

	return (
		<Select value={current} onValueChange={onChange}>
			<SelectTrigger size="sm" className={cn("w-auto min-w-[9rem]", className)} aria-label="Sort products">
				<SelectValue />
			</SelectTrigger>
			<SelectContent align="end">
				{options.map((option) => (
					<SelectItem key={option.value} value={option.value}>
						{option.label}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
