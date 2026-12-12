import Image from "next/image";
import { Button } from "@/components/ui/button";

export function SectionCover({
	src,
	alt,
	eyebrow,
	title,
	text,
	href,
}: {
	src: string;
	alt: string;
	eyebrow: string;
	title: string;
	text: string;
	href: string;
}) {
	return (
		<section className="section-cover bg-[#efdcc6] text-[#29221c]">
			<div className="mx-auto grid max-w-7xl items-center md:grid-cols-2 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
				<a href={href} className="section-cover-art relative block aspect-[4/5] overflow-hidden">
					<Image
						src={src}
						alt={alt}
						fill
						sizes="(min-width: 1280px) 746px, (min-width: 768px) 50vw, 100vw"
						className="object-cover"
					/>
				</a>
				<div className="section-cover-copy mx-auto max-w-md px-6 py-12 text-center md:px-10 md:text-left">
					<p className="text-xs tracking-[0.4em] uppercase">{eyebrow}</p>
					<h2 className="mt-4 text-4xl leading-[1.05] lg:text-6xl">{title}</h2>
					<p className="mt-5 text-sm leading-6 text-[#5a4a3c]">{text}</p>
					<Button
						asChild
						className="mt-8 h-11 rounded-none bg-[#29221c] px-7 text-[11px] font-normal tracking-[0.2em] text-[#fff9ee] uppercase hover:bg-[#29221c]/85"
					>
						<a href={href}>Shop the edit</a>
					</Button>
				</div>
			</div>
		</section>
	);
}
