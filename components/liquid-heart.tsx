"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

const HEART =
	"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z";
// A wave wider than the heart, so sliding it sideways reads as liquid moving.
const WAVE = "M-24 3 Q-18 0 -12 3 T0 3 T12 3 T24 3 T36 3 V30 H-24 Z";
const PARTICLES = Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2);

/**
 * Liquid heart: on save it squashes, pops with a spring overshoot, fills from the bottom with a
 * moving wave and throws a small burst of particles. Unsaving drains it. Reduced motion: instant.
 */
export function LiquidHeart({ filled, className = "size-6" }: { filled: boolean; className?: string }) {
	const uid = useId();
	const reduce = useReducedMotion();
	const [burst, setBurst] = useState(0);
	const was = useRef(filled);
	useEffect(() => {
		if (filled && !was.current && !reduce) setBurst((n) => n + 1);
		was.current = filled;
	}, [filled, reduce]);

	return (
		<motion.span
			className={`relative inline-grid place-items-center ${className}`}
			key={burst}
			animate={burst && !reduce ? { scaleX: [1, 1.18, 0.9, 1], scaleY: [1, 0.78, 1.14, 1] } : undefined}
			transition={{ duration: 0.55, times: [0, 0.25, 0.6, 1], ease: "easeOut" }}
		>
			<svg viewBox="0 0 24 24" className="size-full overflow-visible" aria-hidden>
				<defs>
					<clipPath id={`${uid}-clip`}>
						<path d={HEART} />
					</clipPath>
				</defs>
				<g clipPath={`url(#${uid}-clip)`}>
					<motion.path
						d={WAVE}
						fill="currentColor"
						initial={false}
						animate={{ y: filled ? -2 : 24, x: reduce ? 0 : [0, 12] }}
						transition={{
							y: reduce ? { duration: 0 } : { type: "spring", bounce: 0.25, duration: 0.7 },
							x: { duration: 1.4, repeat: Number.POSITIVE_INFINITY, ease: "linear" },
						}}
					/>
				</g>
				<path d={HEART} fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinejoin="round" />
			</svg>
			<AnimatePresence>
				{burst > 0 &&
					!reduce &&
					PARTICLES.map((angle) => (
						<motion.span
							key={`${burst}-${angle}`}
							aria-hidden
							className="pointer-events-none absolute size-1.5 rounded-full bg-current"
							initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
							animate={{ x: Math.cos(angle) * 16, y: Math.sin(angle) * 16, opacity: 0, scale: 0.4 }}
							transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
						/>
					))}
			</AnimatePresence>
		</motion.span>
	);
}
