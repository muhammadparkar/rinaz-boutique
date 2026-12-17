"use client";

import { Check, Loader2, X } from "lucide-react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { type ReactNode, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { EASE } from "./kestrel";

/**
 * Hold to confirm, for destructive actions. Pressing and holding fills the button; letting go
 * early springs the fill back to empty; holding to the end pops the button and runs `onConfirm`.
 * Keyboard: hold Enter or Space. With reduced motion a single press confirms.
 */
export function HoldButton({
	onConfirm,
	children,
	duration = 1.1,
	className,
	disabled,
}: {
	onConfirm: () => void;
	children: ReactNode;
	duration?: number;
	className?: string;
	disabled?: boolean;
}) {
	const reduce = useReducedMotion();
	const progress = useMotionValue(0);
	const scale = useMotionValue(1);
	// The white label is revealed exactly as far as the fill has reached.
	const reveal = useTransform(progress, (p) => `inset(0 ${(1 - p) * 100}% 0 0)`);
	const run = useRef<ReturnType<typeof animate> | null>(null);
	const done = useRef(false);

	const start = () => {
		if (disabled || done.current) return;
		if (reduce) {
			done.current = true;
			onConfirm();
			return;
		}
		run.current?.stop();
		run.current = animate(progress, 1, {
			duration: duration * (1 - progress.get()),
			ease: "linear",
			onComplete: () => {
				done.current = true;
				animate(scale, [1, 1.06, 1], { duration: 0.32, ease: EASE });
				onConfirm();
			},
		});
	};
	const cancel = () => {
		if (done.current) return;
		run.current?.stop();
		animate(progress, 0, { type: "spring", bounce: 0, duration: 0.3 });
	};

	return (
		<motion.button
			type="button"
			disabled={disabled}
			style={{ scale }}
			onPointerDown={start}
			onPointerUp={cancel}
			onPointerLeave={cancel}
			onPointerCancel={cancel}
			onKeyDown={(event) => {
				if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
					event.preventDefault();
					start();
				}
			}}
			onKeyUp={(event) => {
				if (event.key === "Enter" || event.key === " ") cancel();
			}}
			className={cn(
				"relative isolate inline-flex h-10 items-center justify-center overflow-hidden rounded-full bg-ops-bad-soft px-4 text-[13.5px] font-semibold text-ops-bad select-none disabled:opacity-60",
				className,
			)}
		>
			<span className="relative">{children}</span>
			<motion.span
				aria-hidden
				className="absolute inset-0 flex items-center justify-center bg-ops-bad text-white"
				style={{ clipPath: reveal }}
			>
				{children}
			</motion.span>
			<span className="sr-only">Press and hold to confirm</span>
		</motion.button>
	);
}

type Phase = "idle" | "busy" | "done" | "failed";

/**
 * Button to progress: on click the button shrinks into a spinner in place, then shows a check
 * on success or shakes on failure, and returns to its label. `onAction` resolves to `false`
 * to signal failure.
 */
export function ActionButton({
	onAction,
	children,
	variant = "primary",
	className,
	disabled,
}: {
	/** Resolve to `false` to signal failure; anything else counts as success. */
	onAction: () => unknown;
	children: ReactNode;
	/** publish = solid green: the action that puts something live on the storefront. */
	variant?: "primary" | "outline" | "publish";
	className?: string;
	disabled?: boolean;
}) {
	const [phase, setPhase] = useState<Phase>("idle");
	const run = async () => {
		if (phase !== "idle") return;
		setPhase("busy");
		const ok = (await onAction()) !== false;
		setPhase(ok ? "done" : "failed");
		window.setTimeout(() => setPhase("idle"), ok ? 1100 : 700);
	};
	const compact = phase === "busy" || phase === "done";
	return (
		<motion.button
			type="button"
			layout
			disabled={disabled || phase === "busy"}
			onClick={run}
			aria-busy={phase === "busy"}
			animate={phase === "failed" ? { x: [0, -7, 7, -5, 5, -2, 0] } : { x: 0 }}
			transition={{ layout: { type: "spring", bounce: 0, duration: 0.26 }, x: { duration: 0.36 } }}
			className={cn(
				"relative inline-flex h-10 items-center justify-center gap-[7px] overflow-hidden rounded-full text-[13.5px] font-semibold whitespace-nowrap transition-colors duration-300 disabled:cursor-default",
				compact ? "w-10 px-0" : "px-4",
				phase === "done"
					? "bg-ops-ok text-white dark:text-ops-bg"
					: phase === "failed"
						? "bg-ops-bad text-white"
						: variant === "publish"
							? "bg-ops-ok text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] hover:brightness-110 dark:text-ops-bg dark:hover:brightness-95"
							: variant === "primary"
								? "bg-ops-primary text-ops-primary-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] hover:bg-[color-mix(in_srgb,var(--ops-primary)_84%,var(--ops-muted))]"
								: "bg-[var(--cb-glass-2)] text-ops-ink shadow-[inset_0_0_0_1px_var(--ops-line-strong)] hover:bg-[var(--cb-glass-3)]",
				className,
			)}
		>
			<motion.span
				key={phase}
				className="inline-flex items-center gap-2"
				initial={{ opacity: 0, scale: 0.6 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ duration: 0.25, ease: EASE }}
			>
				{phase === "busy" ? (
					<Loader2 className="size-[18px] animate-spin" aria-label="Working" />
				) : phase === "done" ? (
					<Check className="size-[18px]" strokeWidth={2.6} aria-label="Done" />
				) : phase === "failed" ? (
					<>
						<X className="size-4" strokeWidth={2.6} aria-hidden />
						Try again
					</>
				) : (
					children
				)}
			</motion.span>
		</motion.button>
	);
}
