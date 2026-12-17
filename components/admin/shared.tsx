"use client";
import { Trash } from "@phosphor-icons/react";
import Image from "next/image";
import { type ReactNode, useEffect, useId, useState } from "react";
import { try_ } from "safe-try";
import { toast } from "sonner";
import { uploadMedia } from "@/app/admin/media-actions";
import { Button } from "@/components/admin/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/admin/ui/dialog";
import { Input } from "@/components/admin/ui/input";
import { Label } from "@/components/admin/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/admin/ui/select";
import { Textarea } from "@/components/admin/ui/textarea";
import { browserRepository } from "@/lib/admin/repository";
import { cn } from "@/lib/utils";
import { PageHead } from "./kestrel";
import { HoldButton } from "./motion";
import { IconButton } from "./operations/components/ui";
import { useAdmin } from "./provider";

export function PageHeading({
	title,
	description,
	children,
}: {
	/** Unused: Kestrel page heads have no eyebrow. Kept so existing callers compile. */
	eyebrow?: string;
	title: string;
	description: string;
	children?: React.ReactNode;
}) {
	return (
		<PageHead title={title} sub={description}>
			{children}
		</PageHead>
	);
}
export function Field({
	label,
	value,
	onChange,
	multiline = false,
	type = "text",
	...props
}: {
	label: string;
	value: string | number;
	onChange: (value: string) => void;
	multiline?: boolean;
	type?: string;
	required?: boolean;
	min?: number;
	step?: number;
	disabled?: boolean;
}) {
	const id = useId();
	return (
		<div className="space-y-2">
			<Label htmlFor={id}>{label}</Label>
			{multiline ? (
				<Textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} {...props} />
			) : (
				<Input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} {...props} />
			)}
		</div>
	);
}
type DropdownProps = {
	id?: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	options: { value: string; label: string }[];
	disabled?: boolean;
	className?: string;
};
export function AdminSelect({
	id,
	label,
	value,
	onChange,
	options,
	disabled = false,
	className,
}: DropdownProps) {
	const selected = options.findIndex((option) => option.value === value);
	return (
		<Select
			value={selected < 0 ? "" : String(selected)}
			onValueChange={(index) => {
				const option = options[Number(index)];
				if (option) onChange(option.value);
			}}
			disabled={disabled}
		>
			<SelectTrigger id={id} aria-label={label} className={cn("w-full min-w-0", className)}>
				<SelectValue placeholder="Select an option" />
			</SelectTrigger>
			<SelectContent align="start" className="admin-content-theme max-h-80 max-w-[calc(100vw-2rem)]">
				{options.map((option, index) => (
					<SelectItem key={option.value} value={String(index)} className="cursor-pointer">
						<span className="truncate">{option.label}</span>
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
export function SelectField(props: Omit<DropdownProps, "id">) {
	const id = useId();
	return (
		<div className="space-y-2 min-w-0">
			<Label htmlFor={id}>{props.label}</Label>
			<AdminSelect id={id} {...props} />
		</div>
	);
}
export function EmptyState({
	title,
	description,
	action,
}: {
	title: string;
	description: string;
	action?: ReactNode;
}) {
	return (
		<div className="rounded-lg border border-dashed p-12 text-center">
			<h2 className="text-xl">{title}</h2>
			<p className="mx-auto mt-2 text-sm text-muted-foreground">{description}</p>
			{action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
		</div>
	);
}
export function Confirm({
	label,
	title,
	description,
	onConfirm,
	disabled = false,
	icon = false,
}: {
	label: string;
	/** Icon-only trash trigger for table rows; `label` becomes its tooltip. */
	icon?: boolean;
	title: string;
	description: string;
	onConfirm: () => void;
	disabled?: boolean;
}) {
	const [open, setOpen] = useState(false);
	return (
		<>
			{icon ? (
				<IconButton
					icon={Trash}
					label={label}
					size={14}
					className="hover:text-ops-bad"
					disabled={disabled}
					onClick={() => setOpen(true)}
				/>
			) : (
				<Button variant="outline" size="sm" disabled={disabled} onClick={() => setOpen(true)}>
					{label}
				</Button>
			)}
			<Dialog open={open} onOpenChange={setOpen}>
				<DialogContent className="admin-workspace [&>button]:size-8 [&>button]:grid [&>button]:place-items-center">
					<DialogHeader>
						<DialogTitle>{title}</DialogTitle>
						<DialogDescription>{description}</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button variant="outline" onClick={() => setOpen(false)}>
							Cancel
						</Button>
						<HoldButton
							onConfirm={() => {
								onConfirm();
								setOpen(false);
							}}
						>
							Hold to confirm
						</HoldButton>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	);
}
export function AdminImage({
	src,
	alt,
	className = "",
	sizes = "300px",
	priority = false,
}: {
	src: string;
	alt: string;
	className?: string;
	sizes?: string;
	priority?: boolean;
}) {
	const [local, setLocal] = useState("");
	const [failed, setFailed] = useState(false);
	useEffect(() => {
		setFailed(false);
		setLocal("");
		if (!src.startsWith("media:")) return;
		let active = true;
		let url = "";
		void (async () => {
			const [error, blob] = await try_(browserRepository.getImage(src.slice(6)));
			if (!active) return;
			if (error || !blob) setFailed(true);
			else {
				url = URL.createObjectURL(blob);
				setLocal(url);
			}
		})();
		return () => {
			active = false;
			if (url) URL.revokeObjectURL(url);
		};
	}, [src]);
	if (!src || failed)
		return (
			<div
				className={`flex min-h-24 items-center justify-center bg-secondary p-4 text-xs text-muted-foreground ${className}`}
			>
				Image unavailable
			</div>
		);
	// Blob images are browser-local; remote platform images continue through Next's optimizer.
	if (src.startsWith("media:"))
		return local ? (
			// biome-ignore lint/performance/noImgElement: browser-local blobs cannot use the server optimizer
			<img src={local} alt={alt} className={className} onError={() => setFailed(true)} />
		) : (
			<div role="status" className={`animate-pulse bg-secondary ${className}`} aria-label="Loading image" />
		);
	return (
		<Image
			src={src}
			alt={alt}
			width={800}
			height={1000}
			sizes={sizes}
			priority={priority}
			className={className}
			onError={() => setFailed(true)}
		/>
	);
}
export function MediaPicker({
	label,
	value,
	onChange,
	allowEmpty = true,
}: {
	label: string;
	value: string;
	onChange: (src: string) => void;
	allowEmpty?: boolean;
}) {
	const { state } = useAdmin();
	return (
		<SelectField
			label={label}
			value={value}
			onChange={onChange}
			options={[
				...(allowEmpty ? [{ value: "", label: "No image" }] : []),
				...state.media.map((m) => ({ value: m.src, label: m.name })),
			]}
		/>
	);
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

/** Uploads an image to shared storage and adds it to the media library. Returns the new src. */
export function useMediaUpload() {
	const { state, commit } = useAdmin();
	const [busy, setBusy] = useState(false);
	const upload = async (file?: File) => {
		if (!file) return null;
		if (!IMAGE_TYPES.includes(file.type) || file.size > 768 * 1024) {
			toast.error("Upload a JPEG, PNG, WebP, AVIF, or GIF up to 768 KB.");
			return null;
		}
		setBusy(true);
		try {
			const form = new FormData();
			form.set("file", file);
			const result = await uploadMedia(form);
			if (!result.success) throw new Error(result.error);
			const saved = await commit(
				{ ...state, media: [...state.media, result.asset] },
				"Image added to media library",
				"media",
			);
			return saved ? result.asset.src : null;
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Image upload failed");
			return null;
		} finally {
			setBusy(false);
		}
	};
	return { upload, busy };
}

/** Dialog to choose an image from the media library or upload a new one. */
export function ImagePickerDialog({
	open,
	onOpenChange,
	onPick,
	title = "Choose an image",
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onPick: (src: string) => void;
	title?: string;
}) {
	const { state } = useAdmin();
	const { upload, busy } = useMediaUpload();
	const [query, setQuery] = useState("");
	const pick = (src: string) => {
		onPick(src);
		onOpenChange(false);
	};
	const items = state.media.filter((m) => `${m.name} ${m.alt}`.toLowerCase().includes(query.toLowerCase()));
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[85vh] overflow-hidden sm:max-w-3xl">
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>Pick from your library or upload a new image (up to 768 KB).</DialogDescription>
				</DialogHeader>
				<div className="flex flex-wrap items-center gap-3">
					<Input
						aria-label="Search images"
						placeholder="Search images…"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						className="max-w-xs flex-1"
					/>
					<Button asChild variant="outline" disabled={busy}>
						<label className="cursor-pointer">
							{busy ? "Uploading…" : "Upload new image"}
							<input
								type="file"
								accept={IMAGE_TYPES.join(",")}
								className="sr-only"
								disabled={busy}
								onChange={async (e) => {
									const src = await upload(e.target.files?.[0]);
									e.target.value = "";
									if (src) pick(src);
								}}
							/>
						</label>
					</Button>
				</div>
				<div className="grid max-h-[55vh] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-4">
					{items.map((m) => (
						<button
							key={m.id}
							type="button"
							onClick={() => pick(m.src)}
							className="group overflow-hidden rounded-md border text-left transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-foreground"
						>
							<AdminImage
								src={m.src}
								alt={m.alt}
								className="aspect-[4/5] w-full object-cover"
								sizes="180px"
							/>
							<span className="block truncate px-2 py-1.5 text-xs text-muted-foreground group-hover:text-foreground">
								{m.name}
							</span>
						</button>
					))}
					{!items.length && (
						<p className="col-span-full py-10 text-center text-sm text-muted-foreground">
							No images match. Upload one above.
						</p>
					)}
				</div>
			</DialogContent>
		</Dialog>
	);
}
