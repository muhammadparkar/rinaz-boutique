"use client";

import { motion } from "motion/react";
import Image from "next/image";
import type { ReactNode } from "react";

// Motion language from the Kestrel dashboard: one ease for entrances, a critically damped
// spring (no overshoot) for anything that slides into place.
export const EASE = [0.22, 1, 0.36, 1] as const;
export const SMOOTH = { type: "spring", bounce: 0, duration: 0.26 } as const;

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
			initial={{ opacity: 0, y: 8 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.3, delay: Math.min(i, 6) * 0.045, ease: EASE }}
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
		<Land as="div" className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-1 pt-2">
			<div className="min-w-[min(100%,22rem)] flex-1">
				<div className="flex items-center gap-3.5">
					<h1>
						<RiseTitle text={title} />
					</h1>
					{badge}
				</div>
				{sub && <p className="mt-1.5 max-w-[60ch] text-[14px] text-ops-muted">{sub}</p>}
			</div>
			{children && (
				<div className="flex max-w-full flex-wrap items-center gap-2 max-sm:w-full">{children}</div>
			)}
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

/** Brand mark: the RINAZ gold "R" on a black tile, used when the sidebar is collapsed. */
export function Mark({ size = 36 }: { size?: number }) {
	return (
		<span
			aria-hidden
			className="grid flex-none place-items-center bg-[#0b0b0b]"
			style={{
				width: size,
				height: size,
				borderRadius: size * 0.3,
				boxShadow: "0 6px 16px -8px rgb(0 0 0 / 0.5)",
			}}
		>
			<Image
				src="/brand/rinaz-R-v3.png"
				alt=""
				width={924}
				height={758}
				style={{ width: size * 0.62, height: "auto" }}
			/>
		</span>
	);
}

/** Full RINAZ STUDIO wordmark in logo gold, for the expanded sidebar. */
export function Logo({ height = 30 }: { height?: number }) {
	return (
		<Image
			src="/brand/rinaz-v3.png"
			alt=""
			width={1220}
			height={361}
			priority
			style={{ height, width: "auto" }}
		/>
	);
}

/**
 * Corbel title entrance: each letter rides up out of a per-word mask. Non-text titles render as-is;
 * screen readers get the plain string.
 */
export function RiseTitle({ text }: { text: ReactNode }) {
	if (typeof text !== "string") return <>{text}</>;
	let n = 0;
	return (
		<>
			<span className="sr-only">{text}</span>
			{text.split(" ").map((word, wi, words) => (
				<span key={`${text}-${wi}`} aria-hidden>
					<span className="-mb-[.08em] inline-block overflow-hidden pb-[.08em] align-top">
						{[...word].map((ch, ci) => {
							const delay = Math.min(n++, 24) * 0.018;
							return (
								<motion.span
									key={`${ci}-${ch}`}
									className="inline-block"
									initial={{ y: "110%" }}
									animate={{ y: 0 }}
									transition={{ duration: 0.55, ease: EASE, delay }}
								>
									{ch}
								</motion.span>
							);
						})}
					</span>
					{wi < words.length - 1 ? " " : null}
				</span>
			))}
		</>
	);
}
