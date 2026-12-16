"use client";

import type { ReactNode } from "react";

/**
 * Image frame that zooms into the photo where the pointer is, so shoppers can inspect
 * embroidery and fabric. Mouse/trackpad only; the zoom itself lives in storefront.css.
 */
export function ZoomFrame({ className, children }: { className?: string; children: ReactNode }) {
	return (
		<div
			className={`zoom-frame ${className ?? ""}`}
			onPointerMove={(event) => {
				if (event.pointerType !== "mouse") return;
				const box = event.currentTarget.getBoundingClientRect();
				event.currentTarget.style.setProperty(
					"--zoom-x",
					`${((event.clientX - box.left) / box.width) * 100}%`,
				);
				event.currentTarget.style.setProperty(
					"--zoom-y",
					`${((event.clientY - box.top) / box.height) * 100}%`,
				);
			}}
		>
			{children}
		</div>
	);
}
