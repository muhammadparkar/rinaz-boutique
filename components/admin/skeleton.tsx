"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";

/*
 * Loading placeholders shaped like the page that is about to appear, so nothing jumps when the data
 * lands. The shape is picked from the URL: the dashboard, list pages (a filter row and a table), or
 * a plain title-and-cards page. Keep these in step with the real layouts when those change.
 */

// Ink at low opacity reads on both the page background and the glass cards, in light and dark.
const bone = "rounded-md bg-ops-ink/[0.08] motion-safe:animate-pulse";
const card = "rounded-[22px] border border-ops-line bg-[var(--cb-glass)]";
const LIST_PAGES =
	/^\/admin\/(products|categories|inventory|media|orders|payments|customers|reviews|marketing|team)(\/?$|\?)/;

function Title({ action = true }: { action?: boolean }) {
	return (
		<div className="flex flex-wrap items-start justify-between gap-4 pt-2">
			<div className="space-y-3">
				<div className={cn(bone, "h-9 w-56 rounded-lg")} />
				<div className={cn(bone, "h-4 w-72 max-w-[70vw]")} />
			</div>
			{action && <div className={cn(bone, "h-10 w-36 rounded-full")} />}
		</div>
	);
}

export function DashboardSkeleton() {
	return (
		<>
			<div className="flex flex-wrap items-center justify-between gap-4 pt-2">
				<div className={cn(bone, "h-10 w-80 max-w-[70vw] rounded-lg")} />
				<div className={cn(bone, "h-9 w-44 rounded-full")} />
			</div>
			<div className="flex flex-wrap gap-6">
				{[120, 150, 140, 130].map((w) => (
					<div key={w} className={cn(bone, "h-4")} style={{ width: w }} />
				))}
			</div>
			<div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
				{Array.from({ length: 5 }, (_, i) => (
					<div
						key={`tile-${i}`}
						className={cn(card, "h-[124px] space-y-3 p-5", i === 0 && "border-transparent bg-ops-ink/90")}
					>
						<div className={cn(bone, "size-7 rounded-lg", i === 0 && "bg-white/15")} />
						<div className={cn(bone, "h-6 w-16", i === 0 && "bg-white/15")} />
						<div className={cn(bone, "h-3.5 w-28", i === 0 && "bg-white/15")} />
					</div>
				))}
			</div>
			<div className={cn(card, "grid grid-cols-1 overflow-hidden lg:grid-cols-[1.4fr_1fr_1fr_1fr]")}>
				<div className="space-y-4 p-5 lg:row-span-2">
					<div className={cn(bone, "h-4 w-28")} />
					<div className={cn(bone, "h-10 w-56 rounded-lg")} />
					<div className={cn(bone, "h-3.5 w-36")} />
					<div className={cn(bone, "mt-16 h-2 w-full rounded-full")} />
				</div>
				{Array.from({ length: 6 }, (_, i) => (
					<div key={`metric-${i}`} className="space-y-3 border-ops-line border-t p-5 lg:border-l">
						<div className={cn(bone, "h-3.5 w-24")} />
						<div className={cn(bone, "h-6 w-20")} />
						<div className={cn(bone, "h-1.5 w-full rounded-full")} />
					</div>
				))}
			</div>
			<div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
				<div className={cn(card, "h-[340px] space-y-4 p-5")}>
					<div className="flex justify-between">
						<div className="space-y-2">
							<div className={cn(bone, "h-4 w-36")} />
							<div className={cn(bone, "h-3.5 w-56")} />
						</div>
						<div className={cn(bone, "h-9 w-40 rounded-full")} />
					</div>
					<div className={cn(bone, "h-[230px] w-full rounded-xl opacity-60")} />
				</div>
				<div className={cn(card, "space-y-1 p-5")}>
					<div className={cn(bone, "mb-4 h-4 w-28")} />
					{Array.from({ length: 4 }, (_, i) => (
						<div key={`order-${i}`} className="flex items-center gap-3 border-ops-line border-t py-3">
							<div className={cn(bone, "h-10 w-8 rounded-lg")} />
							<div className="flex-1 space-y-2">
								<div className={cn(bone, "h-3.5 w-32")} />
								<div className={cn(bone, "h-5 w-16 rounded-full")} />
							</div>
							<div className={cn(bone, "h-3.5 w-16")} />
						</div>
					))}
				</div>
			</div>
		</>
	);
}

export function ListSkeleton() {
	return (
		<>
			<Title />
			<div className="flex flex-wrap items-end gap-4">
				<div className="w-full max-w-[384px] space-y-2">
					<div className={cn(bone, "h-3.5 w-14")} />
					<div className={cn(bone, "h-10 w-full rounded-[14px]")} />
				</div>
				<div className="space-y-2">
					<div className={cn(bone, "h-3.5 w-24")} />
					<div className={cn(bone, "h-10 w-32 rounded-[14px]")} />
				</div>
			</div>
			<div className={cn(card, "overflow-hidden")}>
				<div className="flex h-10 items-center gap-6 bg-ops-surface-2/70 px-4">
					{[56, 64, 64, 40, 48].map((w, i) => (
						<div key={`th-${i}`} className={cn(bone, "h-3", i === 0 && "mr-auto")} style={{ width: w }} />
					))}
				</div>
				{Array.from({ length: 5 }, (_, i) => (
					<div key={`row-${i}`} className="flex h-[81px] items-center gap-6 border-ops-line border-t px-3">
						<div className={cn(bone, "h-16 w-12 rounded-lg")} />
						<div className="flex-1 space-y-2">
							<div className={cn(bone, "h-4 w-64 max-w-[50vw]")} />
							<div className={cn(bone, "h-3 w-16")} />
						</div>
						<div className={cn(bone, "hidden h-4 w-24 md:block")} />
						<div className={cn(bone, "hidden h-4 w-16 md:block")} />
						<div className={cn(bone, "hidden h-6 w-20 rounded-full sm:block")} />
						<div className={cn(bone, "h-6 w-20 rounded-full")} />
					</div>
				))}
			</div>
		</>
	);
}

function PageSkeleton() {
	return (
		<>
			<Title action={false} />
			<div className={cn(card, "h-48 space-y-4 p-6")}>
				<div className={cn(bone, "h-5 w-40")} />
				<div className={cn(bone, "h-10 w-full rounded-[14px]")} />
				<div className={cn(bone, "h-10 w-2/3 rounded-[14px]")} />
			</div>
			<div className={cn(card, "h-64 space-y-4 p-6")}>
				<div className={cn(bone, "h-5 w-32")} />
				<div className={cn(bone, "h-24 w-full rounded-[14px]")} />
			</div>
		</>
	);
}

function ShapeForPage() {
	const path = usePathname() ?? "";
	return path === "/admin" || path === "/admin/" ? (
		<DashboardSkeleton />
	) : LIST_PAGES.test(path) ? (
		<ListSkeleton />
	) : (
		<PageSkeleton />
	);
}

export function AdminWorkspaceSkeleton({ className }: { className?: string }) {
	return (
		<div role="status" aria-label="Loading" className={cn("w-full space-y-5", className)}>
			{/* The URL is unknown while pages prerender, so the plain shape stands in until it is. */}
			<Suspense fallback={<PageSkeleton />}>
				<ShapeForPage />
			</Suspense>
		</div>
	);
}

/** The whole admin frame (sidebar, top bar, page) while the staff session and workspace load. */
export function AdminShellSkeleton() {
	return (
		<div className="admin-workspace ks-mesh flex min-h-screen bg-ops-bg text-ops-ink">
			<aside
				aria-hidden
				className="sticky top-0 hidden h-screen w-[248px] flex-none flex-col gap-2 border-ops-rail-line border-r bg-ops-rail px-3 pt-[18px] pb-3.5 lg:flex"
			>
				<div className={cn(bone, "mb-5 ml-2 h-8 w-28")} />
				{[60, 52, 48, 64, 70, 58, 56, 50, 62, 54].map((w, i) => (
					<div key={`nav-${i}`} className="flex h-[42px] items-center gap-3 px-2">
						<div className={cn(bone, "size-[18px]")} />
						<div className={cn(bone, "h-3.5")} style={{ width: `${w}%` }} />
					</div>
				))}
			</aside>
			<div className="flex min-w-0 flex-1 flex-col">
				<div aria-hidden className="flex h-16 items-center gap-3 px-4 sm:px-5 lg:px-6">
					<div className={cn(bone, "size-8 rounded-full")} />
					<div className={cn(bone, "h-4 w-36")} />
					<div className="ml-auto flex items-center gap-2">
						<div className={cn(bone, "size-9 rounded-full")} />
						<div className={cn(bone, "hidden h-9 w-24 rounded-full md:block")} />
						<div className={cn(bone, "size-9 rounded-full")} />
					</div>
				</div>
				<div className="admin-content-theme mx-auto w-full max-w-[100rem] flex-1 px-4 pb-28 sm:px-5 lg:px-6 lg:pb-12">
					<AdminWorkspaceSkeleton />
				</div>
			</div>
		</div>
	);
}
