"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

// Motion language from the Kestrel dashboard: one ease for entrances, a critically damped
// spring (no overshoot) for anything that slides into place.
export const EASE = [0.22, 1, 0.36, 1] as const;
export const SMOOTH = { type: "spring", bounce: 0, duration: 0.45 } as const;

/** Cards land in reading order when a view mounts: a short rise, a fade, a hint of scale. */
export function Land({
	i = 0,
	className,
	children,
	as = "section",
}: {
	i?: number;
	className?: string;
	children: ReactNode;
	as?: "section" | "div";
}) {
	const Component = as === "div" ? motion.div : motion.section;
	return (
		<Component
			className={className}
			initial={{ opacity: 0, y: 22, scale: 0.985 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			transition={{ duration: 0.85, delay: i * 0.07, ease: EASE }}
		>
			{children}
		</Component>
	);
}

/** Page title block: large semibold title, optional badge beside it, muted one-line description. */
export function PageHead({
	title,
	sub,
	badge,
	children,
}: {
	title: ReactNode;
	sub?: ReactNode;
	badge?: ReactNode;
	children?: ReactNode;
}) {
	return (
		<Land as="div" className="mb-6 flex flex-col gap-4 px-1 pt-2 sm:flex-row sm:items-end sm:justify-between">
			<div className="min-w-0">
				<div className="flex items-center gap-3.5">
					<h1 className="text-[1.65rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[2rem]">
						{title}
					</h1>
					{badge}
				</div>
				{sub && <p className="mt-1 max-w-[60ch] text-ops-muted">{sub}</p>}
			</div>
			{children && <div className="flex flex-none flex-wrap items-center gap-2">{children}</div>}
		</Land>
	);
}

/** Pulsing green "Live" marker. */
export function LiveBadge({ label = "Live" }: { label?: string }) {
	return (
		<span className="ks-live">
			<i aria-hidden />
			{label}
		</span>
	);
}

/** Brand mark: accent square with the RINAZ initial. */
export function Mark({ size = 36 }: { size?: number }) {
	return (
		<span
			aria-hidden
			className="grid flex-none place-items-center font-semibold text-white"
			style={{
				width: size,
				height: size,
				borderRadius: size * 0.3,
				fontSize: size * 0.5,
				background: "var(--ks-brand)",
				boxShadow: "0 6px 16px -6px color-mix(in oklab, var(--ks-brand) 70%, transparent)",
			}}
		>
			R
		</span>
	);
}
