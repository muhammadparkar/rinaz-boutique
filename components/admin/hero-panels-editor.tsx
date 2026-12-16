"use client";
import { useState } from "react";
import { Button } from "@/components/admin/ui/button";
import { Checkbox } from "@/components/admin/ui/checkbox";
import { Label } from "@/components/admin/ui/label";
import type { Content } from "@/lib/admin/model";
import { type HeroPanel, heroSchema, legacyHeroPanels, reconcileHeroPanels } from "@/lib/sections/hero";
import { AdminImage, Field, ImagePickerDialog } from "./shared";

// Edits the hero panels the storefront renders. Add/remove limits come from heroSchema in code,
// so the editor never offers more panels than the site can show.
export function HeroPanelsEditor({ content, edit }: { content: Content; edit: (next: Content) => void }) {
	const { visible, hidden, usingFallback } = reconcileHeroPanels(content.heroPanels, () =>
		legacyHeroPanels(content.navigation),
	);
	const [picking, setPicking] = useState<string | null>(null);
	const { min, max } = heroSchema.panels;
	const save = (panels: HeroPanel[]) => edit({ ...content, heroPanels: panels });
	const update = (id: string, patch: Partial<HeroPanel>) =>
		save([...visible, ...hidden].map((p) => (p.id === id ? { ...p, ...patch } : p)));
	const move = (index: number, by: number) => {
		const next = [...visible];
		const [item] = next.splice(index, 1);
		if (item) next.splice(index + by, 0, item);
		save([...next, ...hidden]);
	};

	return (
		<div className="space-y-6">
			<p className="text-sm text-muted-foreground">
				The homepage hero shows {visible.length} of up to {max} panels, left to right. The site code sets this
				limit.
			</p>
			{usingFallback && (
				<p className="rounded-md border bg-muted/40 px-4 py-3 text-sm">
					These panels come from your header navigation. Your first edit saves them here so you can change
					each one.
				</p>
			)}
			{hidden.length > 0 && (
				<div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm">
					<span>
						{hidden.length} saved {hidden.length === 1 ? "panel is" : "panels are"} hidden because the site
						now shows at most {max}: {hidden.map((p) => p.label).join(", ")}.
					</span>
					<Button size="sm" variant="outline" onClick={() => save(visible)}>
						Remove hidden panels
					</Button>
				</div>
			)}
			{visible.map((panel, index) => (
				<section
					key={panel.id}
					className="grid gap-5 rounded-lg border bg-background p-5 sm:grid-cols-[140px_1fr]"
				>
					<div className="space-y-2">
						{panel.image ? (
							<AdminImage
								src={panel.image}
								alt={panel.label}
								className="aspect-[3/4] w-full rounded object-cover"
								sizes="140px"
							/>
						) : (
							<div className="flex aspect-[3/4] items-center justify-center rounded border border-dashed p-2 text-center text-xs text-muted-foreground">
								Uses the category image
							</div>
						)}
						<Button variant="outline" size="sm" className="w-full" onClick={() => setPicking(panel.id)}>
							{panel.image ? "Change image" : "Choose image"}
						</Button>
						{panel.image && (
							<Button
								variant="ghost"
								size="sm"
								className="w-full"
								onClick={() => update(panel.id, { image: "" })}
							>
								Use category image
							</Button>
						)}
					</div>
					<div className="space-y-4">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<h2 className="text-lg">Panel {index + 1}</h2>
							<div className="flex gap-1">
								<Button
									variant="ghost"
									size="sm"
									disabled={index === 0}
									onClick={() => move(index, -1)}
									aria-label={`Move ${panel.label} left`}
								>
									←
								</Button>
								<Button
									variant="ghost"
									size="sm"
									disabled={index === visible.length - 1}
									onClick={() => move(index, 1)}
									aria-label={`Move ${panel.label} right`}
								>
									→
								</Button>
								<Button
									variant="outline"
									size="sm"
									disabled={visible.length <= min}
									onClick={() => save([...visible, ...hidden].filter((p) => p.id !== panel.id))}
								>
									Remove
								</Button>
							</div>
						</div>
						<div className="grid gap-4 sm:grid-cols-2">
							<Field label="Label" value={panel.label} onChange={(label) => update(panel.id, { label })} />
							<Field label="Link" value={panel.href} onChange={(href) => update(panel.id, { href })} />
						</div>
						<div className="flex items-center gap-2">
							<Checkbox
								id={`full-${panel.id}`}
								checked={panel.fullLength}
								onCheckedChange={(state) => update(panel.id, { fullLength: state === true })}
							/>
							<Label htmlFor={`full-${panel.id}`}>Full-length photo (shows the whole outfit)</Label>
						</div>
					</div>
				</section>
			))}
			<Button
				variant="outline"
				disabled={visible.length >= max}
				onClick={() =>
					save([
						...visible,
						{ id: crypto.randomUUID(), label: "New panel", href: "/products", image: "", fullLength: false },
						...hidden,
					])
				}
			>
				{visible.length >= max ? `The site shows at most ${max} panels` : "Add panel"}
			</Button>
			<ImagePickerDialog
				open={picking !== null}
				onOpenChange={(open) => !open && setPicking(null)}
				title="Choose a hero image"
				onPick={(src) => picking && update(picking, { image: src })}
			/>
		</div>
	);
}
