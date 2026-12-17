"use client";
import {
	ChartNoAxesCombined,
	ChevronDown,
	CreditCard,
	FileText,
	Images,
	LayoutDashboard,
	Megaphone,
	Package,
	Search,
	Settings,
	ShoppingBag,
	Star,
	Users,
	X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/admin/ui/tooltip";
import { canEdit } from "@/lib/admin/model";
import { cn } from "@/lib/utils";
import { EASE, SMOOTH } from "./kestrel";
import { useAdmin } from "./provider";

export const adminGroups = [
	{ name: "Dashboard", icon: LayoutDashboard, href: "/admin" },
	{
		name: "Catalog",
		icon: Package,
		area: "catalog",
		children: [
			{ name: "Products", href: "/admin/products" },
			{ name: "Categories", href: "/admin/categories" },
			{ name: "Inventory", href: "/admin/inventory" },
			{ name: "Media", href: "/admin/media" },
		],
	},
	{
		name: "Orders",
		icon: ShoppingBag,
		workflow: true,
		children: [
			{ name: "All orders", href: "/admin/orders" },
			{ name: "Pending", href: "/admin/orders?status=pending" },
			{ name: "Processing", href: "/admin/orders?status=processing" },
			{ name: "Shipped", href: "/admin/orders?status=shipped" },
			{ name: "Delivered", href: "/admin/orders?status=delivered" },
			{ name: "Refunds", href: "/admin/orders?status=refunded" },
		],
	},
	{
		name: "Payments",
		icon: CreditCard,
		workflow: true,
		children: [
			{ name: "Transactions", href: "/admin/payments" },
			{ name: "Successful", href: "/admin/payments?status=captured" },
			{ name: "Failed", href: "/admin/payments?status=failed" },
			{ name: "Refunds", href: "/admin/payments?status=refunds" },
		],
	},
	{ name: "Customers", icon: Users, workflow: true, href: "/admin/customers" },
	{
		name: "Marketing",
		icon: Megaphone,
		workflow: true,
		children: [
			{ name: "Coupons", href: "/admin/marketing/coupons" },
			{ name: "Discounts", href: "/admin/marketing/discounts" },
			{ name: "Promotions", href: "/admin/marketing/promotions" },
		],
	},
	{
		name: "Website",
		icon: FileText,
		area: "cms",
		children: [
			{ name: "Homepage", href: "/admin/cms" },
			{ name: "Hero", href: "/admin/cms?section=Hero" },
			{ name: "Navigation & footer", href: "/admin/cms?section=Navigation%20%26%20footer" },
			{ name: "Pages & SEO", href: "/admin/cms?section=Pages%20%26%20SEO" },
			{ name: "FAQs", href: "/admin/cms?section=FAQs" },
			{ name: "Store details", href: "/admin/cms?section=Store%20details" },
		],
	},
	{ name: "Reviews", icon: Star, workflow: true, href: "/admin/reviews" },
	{
		name: "Analytics",
		icon: ChartNoAxesCombined,
		workflow: true,
		children: [
			{ name: "Sales", href: "/admin/analytics" },
			{ name: "Products", href: "/admin/analytics?view=products" },
			{ name: "Customers", href: "/admin/analytics?view=customers" },
			{ name: "Payments", href: "/admin/analytics?view=payments" },
			{ name: "Inventory", href: "/admin/analytics?view=inventory" },
		],
	},
	{
		name: "Settings",
		icon: Settings,
		area: "administration",
		children: [
			{ name: "Store", href: "/admin/settings/store" },
			{ name: "Shipping", href: "/admin/settings/shipping" },
			{ name: "Tax", href: "/admin/settings/tax" },
			{ name: "Payment gateway", href: "/admin/settings/payments" },
			{ name: "Notifications", href: "/admin/settings/notifications" },
			{ name: "Team & activity", href: "/admin/team" },
			{ name: "Design system", href: "/admin/design-system" },
		],
	},
] as const;

/** Navigation groups this staff role can open, in menu order. */
export function useVisibleGroups() {
	const { role } = useAdmin();
	return [
		...adminGroups.filter(
			(g) =>
				(!("workflow" in g) || role === "Owner" || role === "Operations") &&
				(!("area" in g) || canEdit(role, g.area)),
		),
		...(canEdit(role, "media") && !canEdit(role, "catalog")
			? [{ name: "Media", icon: Images, href: "/admin/media" } as const]
			: []),
	];
}

// Kestrel-style navigation: a soft accent pill glides to the current page, groups open
// into an indented list on a thin rail.
export function AdminNavigation({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
	const path = usePathname();
	const params = useSearchParams();
	const uid = useId();
	const [open, setOpen] = useState<Record<string, boolean>>({});

	const active = (href: string) => {
		const [pathname, query = ""] = href.split("?");
		return path === pathname && new URLSearchParams(query).toString() === params.toString();
	};

	const visibleGroups = useVisibleGroups();
	const pill = (radius: string) => (
		<motion.span
			layoutId={`${uid}-pill`}
			className={cn("absolute inset-0 bg-ops-ink shadow-[0_8px_18px_-10px_rgb(0_0_0/0.45)]", radius)}
			transition={SMOOTH}
		/>
	);

	return (
		<TooltipProvider delayDuration={150}>
			<nav aria-label="Admin navigation">
				<ul className="flex flex-col gap-0.5">
					{visibleGroups.map((group) => {
						const children = "children" in group ? group.children : undefined;
						const here = children
							? children.some((c) => c.href.split("?")[0] === path)
							: active("href" in group ? group.href : "");
						const expanded = !collapsed && (open[group.name] ?? here);
						const childOn = children?.some((c) => active(c.href)) ?? false;
						// The pill sits on the group row unless one of its open children holds it.
						const groupPill = here && (!expanded || !childOn);
						const rowCls = cn(
							"group relative flex h-10 w-full items-center gap-3 rounded-[14px] text-left text-[14px] font-medium transition-colors select-none",
							collapsed ? "justify-center px-0" : "px-3",
							groupPill
								? "font-semibold text-ops-bg"
								: here
									? "text-ops-ink"
									: "text-ops-rail-muted hover:bg-ops-rail-2 hover:text-ops-ink",
						);
						const icon = (
							<group.icon
								size={18}
								strokeWidth={1.7}
								className={cn(
									"relative flex-none transition-transform duration-300 group-hover:-translate-y-px",
									groupPill && "text-ops-bg",
								)}
								aria-hidden
							/>
						);
						const href = children ? children[0].href : "href" in group ? group.href : "/admin";

						if (collapsed) {
							return (
								<li key={group.name}>
									<Tooltip>
										<TooltipTrigger asChild>
											<Link
												href={href}
												onClick={onNavigate}
												className={rowCls}
												aria-current={here ? "page" : undefined}
											>
												{here && pill("rounded-[14px]")}
												{icon}
												<span className="sr-only">{group.name}</span>
											</Link>
										</TooltipTrigger>
										<TooltipContent side="right" sideOffset={10} className="font-medium">
											{group.name}
										</TooltipContent>
									</Tooltip>
								</li>
							);
						}

						return (
							<li key={group.name}>
								{children ? (
									<button
										type="button"
										className={rowCls}
										aria-expanded={expanded}
										onClick={() => setOpen({ ...open, [group.name]: !expanded })}
									>
										{groupPill && pill("rounded-[14px]")}
										{icon}
										<span className="relative flex-1 truncate">{group.name}</span>
										<ChevronDown
											size={15}
											className={cn(
												"relative flex-none text-ops-faint transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
												!expanded && "-rotate-90",
											)}
											aria-hidden
										/>
									</button>
								) : (
									<Link
										href={href}
										onClick={onNavigate}
										className={rowCls}
										aria-current={here ? "page" : undefined}
									>
										{groupPill && pill("rounded-[14px]")}
										{icon}
										<span className="relative flex-1 truncate">{group.name}</span>
									</Link>
								)}

								<AnimatePresence initial={false}>
									{children && expanded && (
										<motion.ul
											aria-label={group.name}
											className="flex flex-col gap-0.5 overflow-hidden"
											initial={{ height: 0, opacity: 0 }}
											animate={{ height: "auto", opacity: 1 }}
											exit={{ height: 0, opacity: 0 }}
											transition={{ duration: 0.32, ease: EASE }}
										>
											{children.map((child, index) => {
												const isCurrent = active(child.href);
												return (
													<li key={child.href} className={index === 0 ? "pt-0.5" : undefined}>
														<Link
															href={child.href}
															onClick={onNavigate}
															aria-current={isCurrent ? "page" : undefined}
															className={cn(
																"relative flex h-9 w-full items-center rounded-[12px] pl-[42px] pr-3 text-[13.5px] transition-colors",
																isCurrent
																	? "font-semibold text-ops-bg"
																	: "font-medium text-ops-rail-muted hover:bg-ops-rail-2 hover:text-ops-ink",
															)}
														>
															{isCurrent && pill("rounded-[12px]")}
															<span
																aria-hidden
																className="absolute top-[-2px] bottom-[-2px] left-[21px] w-px bg-ops-line-strong"
															/>
															<span className="relative truncate">{child.name}</span>
														</Link>
													</li>
												);
											})}
										</motion.ul>
									)}
								</AnimatePresence>
							</li>
						);
					})}
				</ul>
			</nav>
		</TooltipProvider>
	);
}
export function AdminSearch() {
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const { state, role } = useAdmin();
	useEffect(() => {
		const handler = (event: KeyboardEvent) => {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				setOpen((value) => !value);
			}
		};
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	}, []);
	const pages = adminGroups
		.filter(
			(g) =>
				(!("workflow" in g) || role === "Owner" || role === "Operations") &&
				(!("area" in g) || canEdit(role, g.area)),
		)
		.flatMap<{ name: string; href: string; label: string }>((g) =>
			"children" in g
				? g.children.map((c) => ({ ...c, label: `${g.name} · ${c.name}` }))
				: [{ name: g.name, href: g.href, label: g.name }],
		);
	const results = [
		...pages,
		...(canEdit(role, "catalog")
			? state.draft.products.map((p) => ({
					name: p.name,
					label: `Product · ${p.name}`,
					href: `/admin/products?search=${encodeURIComponent(p.name)}`,
				}))
			: []),
	]
		.filter((p) => p.label.toLowerCase().includes(query.toLowerCase()))
		.slice(0, 15);
	const close = () => {
		setOpen(false);
		setQuery("");
	};
	// Search expand: the icon widens into a field in place; results drop below it. On a phone there is no
	// room beside the other header buttons, so the open search covers the whole top bar instead.
	// (`open` is false on the server, so reading the viewport here cannot cause a hydration mismatch.)
	const narrow = open && window.matchMedia("(max-width: 639px)").matches;
	return (
		<search
			className={cn("relative", narrow && "fixed inset-x-3 top-3.5 z-50")}
			onBlur={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();
			}}
		>
			<motion.div
				initial={false}
				animate={{ width: narrow ? "100%" : open ? 300 : 36 }}
				transition={{ type: "spring", bounce: 0, duration: 0.26 }}
				className={cn(
					"flex h-9 items-center overflow-hidden rounded-full border bg-ops-surface",
					open ? "border-ops-ink" : "border-ops-line",
				)}
			>
				<button
					type="button"
					aria-label="Search pages and products (⌘K)"
					aria-expanded={open}
					onClick={() => setOpen(true)}
					className="grid size-9 flex-none place-items-center text-ops-muted transition-colors hover:text-ops-ink"
				>
					<Search className="size-4" />
				</button>
				{open && (
					<input
						// biome-ignore lint/a11y/noAutofocus: the field appears because the person asked to search
						autoFocus
						aria-label="Search admin pages and products"
						placeholder="Search pages or products…"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						onKeyDown={(event) => event.key === "Escape" && close()}
						className="h-full min-w-0 flex-1 bg-transparent pr-3 text-sm outline-none placeholder:text-ops-faint"
					/>
				)}
				{narrow && (
					<button
						type="button"
						aria-label="Close search"
						onClick={close}
						className="grid size-9 flex-none place-items-center text-ops-muted hover:text-ops-ink"
					>
						<X className="size-4" />
					</button>
				)}
			</motion.div>
			<AnimatePresence>
				{open && (
					<motion.div
						initial={{ opacity: 0, y: -4, scale: 0.97 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
						transition={{ duration: 0.24, ease: EASE }}
						className={cn(
							"absolute top-[calc(100%+6px)] right-0 z-50 max-h-80 origin-top-right overflow-y-auto rounded-[14px] border border-ops-line bg-ops-surface p-1.5 shadow-ops-float",
							narrow ? "left-0 max-h-[50dvh]" : "w-[300px]",
						)}
					>
						{results.map((result) => (
							<Link
								key={`${result.href}-${result.label}`}
								href={result.href}
								onClick={close}
								className="block rounded-[8px] px-2.5 py-2 text-sm font-medium text-ops-ink transition-colors hover:bg-ops-sunken focus-visible:bg-ops-sunken"
							>
								{result.label}
							</Link>
						))}
						{!results.length && (
							<p className="py-6 text-center text-sm text-ops-muted">No matching pages or products.</p>
						)}
					</motion.div>
				)}
			</AnimatePresence>
		</search>
	);
}
