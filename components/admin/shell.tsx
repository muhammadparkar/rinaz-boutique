"use client";

import {
	ArrowUpRight,
	Eye,
	LogOut,
	Moon,
	PanelLeft,
	RefreshCw,
	Settings,
	ShieldCheck,
	Sparkles,
	Sun,
	User,
} from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { Suspense, useEffect, useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/admin/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/admin/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/admin/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/admin/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/admin/ui/tooltip";
import type { Role } from "@/lib/admin/model";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { EASE, Logo, Mark, SMOOTH } from "./kestrel";
import { AdminSearch, AdminNavigation as Navigation, useVisibleGroups } from "./navigation";
import { Toasts } from "./operations/components/ui";
import { OperationsStorage } from "./operations/workspace";
import { useAdmin } from "./provider";
import { AdminWorkspaceSkeleton } from "./skeleton";

const roleCapabilities: Record<Role, string[]> = {
	Owner: ["Full Catalog", "Order Workflows", "Payments", "CMS & Slides", "Team & Settings"],
	Operations: ["Orders & Shipping", "Payments & Refunds", "Customer CRM", "Analytics"],
	Editor: ["CMS Homepage", "Slides & Banners", "Media Storage", "Store Info"],
	"Catalog Manager": ["Products & Categories", "Stock Adjustment", "Media Assets"],
};

/** Light/dark segmented toggle; the soft pill glides between the two. */
function ThemeSegment({ vertical = false }: { vertical?: boolean }) {
	const { resolvedTheme, setTheme } = useTheme();
	const uid = useId();
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);
	return (
		<fieldset
			aria-label="Theme"
			className={cn(
				"m-0 inline-flex min-w-0 rounded-full border-0 bg-ops-sunken p-[3px]",
				vertical && "flex-col",
			)}
		>
			{(["light", "dark"] as const).map((t) => {
				const on = mounted && resolvedTheme === t;
				const Icon = t === "light" ? Sun : Moon;
				return (
					<button
						key={t}
						type="button"
						aria-pressed={on}
						aria-label={`${t === "light" ? "Light" : "Dark"} theme`}
						onClick={() => setTheme(t)}
						className={cn(
							"relative grid h-7 w-8 place-items-center rounded-full transition-colors",
							on ? "text-ks-brand-ink" : "text-ops-faint hover:text-ops-ink",
						)}
					>
						{on && (
							<motion.span
								layoutId={`${uid}-theme`}
								className="absolute inset-0 rounded-full bg-ks-soft2"
								transition={SMOOTH}
							/>
						)}
						<Icon size={16} className="relative" aria-hidden />
					</button>
				);
			})}
		</fieldset>
	);
}

/** Current page name for the breadcrumb, from the navigation config. */
function useCurrentLabel() {
	const path = usePathname();
	const params = useSearchParams();
	const groups = useVisibleGroups();
	for (const group of groups) {
		const children = "children" in group ? group.children : undefined;
		const exact = children?.find((c) => {
			const [p, q = ""] = c.href.split("?");
			return p === path && new URLSearchParams(q).toString() === params.toString();
		});
		if (exact) return `${group.name} · ${exact.name}`;
		if (children?.some((c) => c.href.split("?")[0] === path)) return group.name;
		if ("href" in group && group.href === path) return group.name;
	}
	return path.startsWith("/admin/preview") ? "Preview" : "Studio";
}

function Breadcrumb() {
	const label = useCurrentLabel();
	return (
		<div className="flex min-w-0 items-center gap-2 text-sm">
			<span className="hidden truncate text-ops-muted sm:inline">RINAZ Studio</span>
			<span className="hidden text-ops-faint sm:inline" aria-hidden>
				/
			</span>
			<AnimatePresence mode="wait" initial={false}>
				<motion.span
					key={label}
					className="truncate font-semibold"
					initial={{ opacity: 0, y: 6 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0, y: -6 }}
					transition={{ duration: 0.2 }}
				>
					{label}
				</motion.span>
			</AnimatePresence>
		</div>
	);
}

/**
 * Phone and tablet: a floating pill with the first four sections as icons. The current one widens to
 * show its name; every other section is in the menu sheet (the header's menu button).
 */
function TabBar() {
	const path = usePathname();
	const groups = useVisibleGroups().slice(0, 4);
	const uid = useId();
	const hrefOf = (g: (typeof groups)[number]) =>
		"children" in g ? g.children[0].href : "href" in g ? g.href : "/admin";
	const isOn = (g: (typeof groups)[number]) =>
		"children" in g ? g.children.some((c) => c.href.split("?")[0] === path) : hrefOf(g) === path;
	return (
		<nav
			aria-label="Main"
			className="ks-tabbar pointer-events-none fixed inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] z-40 px-4 lg:hidden"
		>
			<ul className="pointer-events-auto mx-auto flex w-fit items-center gap-1 rounded-full border border-ops-line bg-[var(--cb-glass)] p-1.5 shadow-ops-float backdrop-blur-xl backdrop-saturate-150">
				{groups.map((g) => {
					const on = isOn(g);
					const Icon = g.icon;
					return (
						<motion.li key={g.name} layout transition={SMOOTH}>
							<Link
								href={hrefOf(g)}
								aria-current={on ? "page" : undefined}
								aria-label={on ? undefined : g.name}
								className={cn(
									"relative flex h-12 items-center justify-center gap-2 rounded-full text-[13px] font-semibold transition-colors",
									on ? "px-4 text-ops-bg" : "w-12 text-ops-muted hover:text-ops-ink",
								)}
							>
								{on && (
									<motion.span
										layoutId={`${uid}-tab`}
										className="absolute inset-0 rounded-full bg-ops-ink shadow-[0_8px_18px_-10px_rgb(0_0_0/0.45)]"
										transition={SMOOTH}
									/>
								)}
								<Icon size={19} strokeWidth={1.8} className="relative flex-none" aria-hidden />
								{on && (
									<motion.span
										className="relative whitespace-nowrap"
										initial={{ opacity: 0, x: -4 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ duration: 0.2, delay: 0.06 }}
									>
										{g.name}
									</motion.span>
								)}
							</Link>
						</motion.li>
					);
				})}
			</ul>
		</nav>
	);
}

/** Each page rises into place when the route changes. */
function PageTransition({ children }: { children: React.ReactNode }) {
	const path = usePathname();
	return (
		<motion.div
			key={path}
			initial={{ opacity: 0, y: 6 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.26, ease: EASE }}
		>
			{children}
		</motion.div>
	);
}

/** "Last synced …" in the middle of the top bar; the button reloads the workspace from the database. */
function SyncStatus() {
	const { syncedAt, sync } = useAdmin();
	const [now, setNow] = useState(syncedAt);
	const [busy, setBusy] = useState(false);
	// A sync sets syncedAt past `now`, which reads as "now" until the next tick.
	useEffect(() => {
		const id = setInterval(() => setNow(Date.now()), 30_000);
		return () => clearInterval(id);
	}, []);
	const mins = Math.floor((now - syncedAt) / 60_000);
	const label = mins < 1 ? "now" : mins < 60 ? `${mins} min ago` : `${Math.floor(mins / 60)} h ago`;
	return (
		<div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 text-[13px] text-ops-muted md:flex">
			<span aria-live="polite">Last synced {label}</span>
			<button
				type="button"
				className="ks-icon"
				aria-label="Sync now"
				title="Sync now"
				disabled={busy}
				onClick={async () => {
					setBusy(true);
					await sync();
					setBusy(false);
				}}
			>
				<RefreshCw size={16} aria-hidden className={cn(busy && "animate-spin")} />
			</button>
		</div>
	);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
	const [rail, setRail] = useState(false);
	const [moreOpen, setMoreOpen] = useState(false);
	const [profileOpen, setProfileOpen] = useState(false);
	const { role, ready, storageError } = useAdmin();
	const signOut = async () => {
		try {
			const result = await authClient.signOut();
			if (result.error) throw new Error(result.error.message || "Sign out failed");
			window.location.assign("/staff/login");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Sign out failed");
		}
	};

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b") {
				event.preventDefault();
				setRail((prev) => !prev);
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	const profileMenu = (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<button
					type="button"
					aria-label={`Account menu, signed in as ${role}`}
					className="ml-1 grid size-9 place-items-center rounded-full bg-ks-soft2 text-sm font-semibold text-ks-brand-ink transition-transform duration-300 active:scale-95"
				>
					LU
				</button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" sideOffset={8} className="w-60">
				<DropdownMenuLabel className="px-2.5 py-2 font-normal">
					<p className="text-sm font-semibold text-ops-ink">Login user</p>
					<p className="text-xs text-ops-muted">{role} account</p>
				</DropdownMenuLabel>
				<DropdownMenuSeparator className="my-1" />
				<DropdownMenuItem
					className="gap-2.5 rounded-[9px] px-2.5 py-2 text-sm"
					onClick={() => {
						setMoreOpen(false);
						setProfileOpen(true);
					}}
				>
					<User className="size-4 text-ops-muted" />
					View profile
				</DropdownMenuItem>
				<DropdownMenuItem asChild className="gap-2.5 rounded-[9px] px-2.5 py-2 text-sm">
					<Link href="/admin/team" onClick={() => setMoreOpen(false)}>
						<ShieldCheck className="size-4 text-ops-muted" />
						Roles &amp; permissions
					</Link>
				</DropdownMenuItem>
				<DropdownMenuSeparator className="my-1" />
				<DropdownMenuItem
					className="gap-2.5 rounded-[9px] px-2.5 py-2 text-sm text-ops-bad focus:bg-ops-bad-soft focus:text-ops-bad"
					onClick={signOut}
				>
					<LogOut className="size-4" />
					Log out
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);

	return (
		<MotionConfig reducedMotion="user">
			<div className="admin-workspace ks-mesh flex min-h-screen bg-ops-bg text-ops-ink">
				<a
					href="#admin-main"
					className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:bg-ops-surface focus:p-4"
				>
					Skip to admin content
				</a>

				{/* sidebar (lg+) */}
				<motion.aside
					className="sticky top-0 z-20 hidden h-screen flex-none flex-col gap-2 overflow-hidden border-r border-ops-rail-line bg-ops-rail px-3 pt-[18px] pb-3.5 lg:flex"
					initial={false}
					animate={{ width: rail ? 76 : 248 }}
					transition={{ duration: 0.32, ease: EASE }}
					aria-label="Sidebar"
				>
					<Link
						href="/admin"
						aria-label="RINAZ administration home"
						className={cn("mb-2 flex h-11 flex-none items-center gap-2.5", rail ? "justify-center" : "px-2")}
					>
						{rail ? <Mark /> : <Logo />}
					</Link>
					<div className="admin-scroll -mr-1 min-h-0 flex-1 overflow-x-hidden overflow-y-auto pr-1">
						<Suspense fallback={null}>
							<Navigation collapsed={rail} />
						</Suspense>
					</div>
					<div
						className={cn(
							"flex items-center gap-2 px-1 pt-1.5",
							rail ? "flex-col justify-center" : "justify-between",
						)}
					>
						<ThemeSegment vertical={rail} />
						{!rail && <span className="text-xs whitespace-nowrap text-ops-faint">{role}</span>}
					</div>
				</motion.aside>

				{/* main column */}
				<div className="flex min-w-0 flex-1 flex-col">
					<header className="sticky top-0 z-30 flex h-16 flex-none items-center gap-3 bg-ops-bg/85 px-4 backdrop-blur-md sm:px-5 lg:px-6">
						<span className="lg:hidden">
							<Mark size={34} />
						</span>
						{/* Phones and tablets: the sidebar lives in a sheet; this opens it (as More does). */}
						<button
							type="button"
							className="ks-icon lg:hidden"
							aria-label="Open menu"
							aria-haspopup="dialog"
							aria-expanded={moreOpen}
							onClick={() => setMoreOpen(true)}
						>
							<PanelLeft size={18} aria-hidden />
						</button>
						<TooltipProvider delayDuration={150}>
							<Tooltip>
								<TooltipTrigger asChild>
									<button
										type="button"
										className="ks-icon hidden lg:grid"
										aria-label={rail ? "Expand sidebar (⌘B)" : "Collapse sidebar (⌘B)"}
										aria-pressed={rail}
										onClick={() => setRail((r) => !r)}
									>
										<PanelLeft size={18} aria-hidden />
									</button>
								</TooltipTrigger>
								<TooltipContent side="bottom" sideOffset={8}>
									{rail ? "Expand sidebar (⌘B)" : "Collapse sidebar (⌘B)"}
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
						<Suspense fallback={null}>
							<Breadcrumb />
						</Suspense>
						<SyncStatus />
						<div className="ml-auto flex items-center gap-1.5">
							<AdminSearch />
							<Button asChild variant="outline" size="sm" className="hidden md:inline-flex">
								<Link href="/admin/preview">
									<Eye />
									Preview
								</Link>
							</Button>
							{/* On phones these three move into the menu sheet to leave room for search. */}
							<a
								href="/"
								target="_blank"
								rel="noopener noreferrer"
								className="ks-icon hidden md:grid"
								aria-label="Open storefront in a new tab"
							>
								<ArrowUpRight size={18} aria-hidden />
							</a>
							<Link href="/admin/settings/store" className="ks-icon hidden md:grid" aria-label="Settings">
								<Settings size={18} aria-hidden />
							</Link>
							<div className="hidden md:block">{profileMenu}</div>
						</div>
					</header>

					<OperationsStorage />
					{storageError && (
						<div
							role="alert"
							className="mx-4 mb-3 rounded-[14px] bg-ops-bad-soft px-4 py-3 text-sm text-ops-bad sm:mx-5 lg:mx-6"
						>
							Save problem: {storageError} Your last successfully saved data is preserved.
						</div>
					)}

					<main
						id="admin-main"
						className="admin-content-theme mx-auto w-full max-w-[100rem] flex-1 px-4 pb-28 sm:px-5 lg:px-6 lg:pb-12"
					>
						{/* Skeleton handoff: skeleton and page share one grid cell and cross-fade. */}
						<div className="grid *:col-start-1 *:row-start-1 *:min-w-0">
							<AnimatePresence>
								{!ready && (
									<motion.div
										key="skeleton"
										aria-hidden
										exit={{ opacity: 0 }}
										transition={{ duration: 0.35, ease: EASE }}
									>
										<AdminWorkspaceSkeleton />
									</motion.div>
								)}
							</AnimatePresence>
							<motion.div
								inert={!ready}
								initial={false}
								animate={{ opacity: ready ? 1 : 0 }}
								transition={{ duration: 0.2, ease: EASE }}
							>
								<PageTransition>{children}</PageTransition>
							</motion.div>
						</div>
					</main>
				</div>

				<Suspense fallback={null}>
					<TabBar />
				</Suspense>
				<Sheet open={moreOpen} onOpenChange={setMoreOpen}>
					<SheetContent side="left" className="admin-workspace w-[280px] bg-ops-rail p-3 text-ops-ink">
						<SheetHeader className="flex-row items-center gap-2.5 px-2">
							<Logo height={28} />
							<SheetTitle className="sr-only">RINAZ</SheetTitle>
							<SheetDescription className="sr-only">All admin sections</SheetDescription>
						</SheetHeader>
						<div className="min-h-0 flex-1 overflow-y-auto">
							<Suspense fallback={null}>
								<Navigation collapsed={false} onNavigate={() => setMoreOpen(false)} />
							</Suspense>
						</div>
						{/* Phones: account actions sit behind the avatar, so the panel never needs to scroll for them. */}
						<div className="flex items-center justify-between border-ops-line border-t px-1 pt-2.5">
							<div className="flex items-center gap-2 md:hidden">
								{profileMenu}
								<span className="text-xs text-ops-faint">{role}</span>
							</div>
							<span className="hidden text-xs text-ops-faint md:inline">{role}</span>
							<ThemeSegment />
						</div>
					</SheetContent>
				</Sheet>

				<Toasts />

				<Dialog open={profileOpen} onOpenChange={setProfileOpen}>
					<DialogContent className="max-w-md overflow-hidden rounded-[22px] border border-ops-line p-0 shadow-ops-float">
						<div className="relative overflow-hidden bg-[radial-gradient(120%_100%_at_100%_0%,color-mix(in_oklab,var(--ks-accent)_60%,transparent),transparent_62%),linear-gradient(145deg,color-mix(in_oklab,var(--ks-accent)_52%,#1a1a1a),color-mix(in_oklab,var(--ks-accent)_20%,#000000))] p-6 text-white">
							<div className="flex items-center gap-4">
								<div className="grid size-14 flex-none place-items-center rounded-2xl bg-white/15 text-lg font-semibold ring-1 ring-white/25">
									LU
								</div>
								<div>
									<h2 className="text-base font-semibold">Login user</h2>
									<p className="text-xs text-white/75">admin@rinaz-boutique.com</p>
									<span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
										<Sparkles className="size-3" />
										{role}
									</span>
								</div>
							</div>
						</div>
						<div className="space-y-5 p-6">
							<DialogHeader className="sr-only">
								<DialogTitle>User profile</DialogTitle>
								<DialogDescription>Account details and role permissions.</DialogDescription>
							</DialogHeader>
							<div className="space-y-2">
								<p className="text-sm font-semibold">What this role can do</p>
								<div className="flex flex-wrap gap-1.5">
									{(roleCapabilities[role] ?? roleCapabilities.Owner).map((badge) => (
										<span
											key={badge}
											className="inline-flex h-7 items-center gap-1.5 rounded-md bg-ops-sunken px-2.5 text-[13px] font-medium"
										>
											<ShieldCheck className="size-3.5 text-ops-ok" />
											{badge}
										</span>
									))}
								</div>
							</div>
							<div className="flex items-center justify-between border-t border-ops-line pt-4">
								<Button variant="outline" size="sm" onClick={() => setProfileOpen(false)}>
									Close
								</Button>
								<Button asChild size="sm">
									<Link href="/admin/team" onClick={() => setProfileOpen(false)}>
										Manage team &amp; roles
									</Link>
								</Button>
							</div>
						</div>
					</DialogContent>
				</Dialog>
			</div>
		</MotionConfig>
	);
}
