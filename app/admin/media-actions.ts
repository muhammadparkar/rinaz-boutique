"use server";

import { eq } from "drizzle-orm";
import { imageContentType } from "@/lib/admin/media-validation";
import { getWorkspace } from "@/lib/admin/workspace";
import { getDb, getWriteDb } from "@/lib/db";
import { mediaAssets } from "@/lib/db/schema";
import { getStaff } from "@/lib/staff";

export async function uploadMedia(form: FormData) {
	try {
		const staff = await getStaff();
		if (!staff || staff.role === "operations") throw new Error("Media access denied");
		const file = form.get("file");
		if (!(file instanceof File) || file.size === 0 || file.size > 768 * 1024)
			throw new Error("Image must be under 768 KB");
		const bytes = new Uint8Array(await file.arrayBuffer());
		const contentType = imageContentType(bytes);
		// shortcut: images live in Postgres for test setup; move bytes to object storage before a large media library.
		const [asset] = await getDb()
			.insert(mediaAssets)
			.values({ contentType, data: Buffer.from(bytes).toString("base64"), createdBy: staff.user.id })
			.returning({ id: mediaAssets.id });
		if (!asset) throw new Error("Upload failed");
		return {
			success: true as const,
			asset: {
				id: asset.id,
				src: `/api/media/${asset.id}`,
				name: file.name.slice(0, 200),
				alt: file.name.replace(/\.[^.]+$/, "").slice(0, 200),
				uploaded: true,
			},
		};
	} catch (error) {
		return { success: false as const, error: error instanceof Error ? error.message : "Upload failed" };
	}
}

/**
 * Deletes an uploaded image's bytes once nothing in the workspace (drafts, the live snapshot,
 * version history, the library) still points at it. Called after the library entry is removed.
 */
export async function deleteUnusedMedia(src: string) {
	const staff = await getStaff();
	if (!staff || staff.role === "operations") return { success: false as const };
	const id = src.match(/^\/api\/media\/([0-9a-f-]{36})$/i)?.[1];
	if (!id) return { success: false as const };
	const { state } = await getWorkspace();
	if (JSON.stringify(state).includes(src)) return { success: false as const };
	await getWriteDb().delete(mediaAssets).where(eq(mediaAssets.id, id));
	return { success: true as const };
}
