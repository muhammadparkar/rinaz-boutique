"use client";

import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useEffect, useRef } from "react";
import type { HeroSection } from "@/lib/storefront-home";

// One framed panel per section, side by side, like a contact sheet. No rotation.
export function Hero({
	sections,
	renderImage,
}: {
	sections: HeroSection[];
	renderImage?: (props: {
		src: string;
		alt: string;
		priority: boolean;
		sizes: string;
		className: string;
	}) => ReactNode;
}) {
	const heroRef = useRef<HTMLElement>(null);
	const photo = (src: string, priority: boolean, sizes: string) =>
		renderImage?.({
			src,
			alt: "",
			priority,
			sizes,
			className: "absolute inset-0 h-full w-full object-cover object-[center_25%] md:object-center",
		}) ?? (
			<Image
				src={src}
				alt=""
				fill
				priority={priority}
				sizes={sizes}
				className="object-cover object-[center_25%] md:object-center"
			/>
		);

	useEffect(() => {
		const hero = heroRef.current;
		const header = hero?.closest(".storefront")?.querySelector("header");
		if (!hero || !header) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				header.dataset.heroVisible = String(entry?.isIntersecting ?? false);
			},
			{ rootMargin: "-56px 0px 0px 0px" },
		);
		observer.observe(hero);
		return () => {
			observer.disconnect();
			delete header.dataset.heroVisible;
		};
	}, []);

	return (
		<section
			ref={heroRef}
			aria-label="Shop by section"
			className="storefront-hero hero-stage relative isolate flex w-full flex-col bg-[#0d0b09] px-3 pt-20 pb-3 text-[#faf7f2] sm:px-5 sm:pb-5 lg:min-h-[640px] xl:pt-24"
		>
			<h1 className="sr-only">RINAZ STUDIO: Haute Abayas, Fine Jewelry & Pakistani Couture</h1>
			{/* Desktop: the hovered panel widens and its neighbours give way, so edge panels open inward
			    and middle ones open both ways. Mobile keeps a static grid. */}
			<div className="grid min-h-0 flex-1 grid-cols-2 gap-2 rounded-2xl bg-black p-2 @container sm:gap-3 sm:p-3 md:flex">
				{sections.map((section, i) => (
					<Link
						key={section.href}
						href={section.href}
						className={`group relative overflow-hidden rounded-md bg-neutral-900 md:aspect-auto md:min-h-80 md:min-w-0 md:grow md:basis-0 md:transition-[flex-grow] md:duration-700 md:ease-out-expo md:hover:grow-[2.6] md:focus-visible:grow-[2.6] motion-reduce:transition-none ${i === 0 ? "col-span-2 aspect-4/3 md:col-span-1" : "aspect-3/4"}`}
					>
						{/* Desktop: the photo box depends only on the row width and panel height, never on hover, so
						    widening a panel uncovers more of the photo instead of zooming it. It is 4:5 at 40% of the
						    row (about the expanded width) and at least as tall as the panel, so it always fills it. */}
						{/* Full-length looks (kurti, abaya) are sized from the panel height instead: 135% tall, so the
						    figure fills the panel top to bottom with a small gap, like the close-ups beside them.
						    Phones frame the same looks on the top half of the figure (head to hips) at 2x. */}
						{section.image && (
							<span
								className={`absolute inset-0 md:inset-auto md:top-1/2 md:left-1/2 md:aspect-4/5 md:-translate-x-1/2 md:-translate-y-1/2 ${
									section.fullLength
										? "max-md:origin-[50%_28%] max-md:scale-200 md:h-[135%]"
										: "md:min-h-full md:w-[40cqw]"
								}`}
							>
								{photo(
									section.image,
									i < 2,
									section.fullLength ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 768px) 40vw, 50vw",
								)}
							</span>
						)}
						<span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-black/75 to-transparent p-3 pt-16 sm:p-4 sm:pt-20">
							<span className="font-display text-2xl leading-tight sm:text-3xl">{section.label}</span>
							<span aria-hidden className="hero-arrow text-sm transition-transform">
								→
							</span>
						</span>
					</Link>
				))}
			</div>
		</section>
	);
}
