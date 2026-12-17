import Image from "next/image";
import Link from "next/link";
import { storefrontNavigation } from "@/lib/storefront-navigation";

const about = [
	{
		title: "About RINAZ",
		links: [
			{ label: "About the studio", href: "/about" },
			{ label: "Journal", href: "/blog" },
			{ label: "Contact us", href: "/contact" },
		],
	},
];

const hidden = ["about the studio", "privacy policy", "terms of service"];

const socialLink = "flex items-center gap-3 border border-white/20 px-4 py-2.5 transition-colors";

const footerHeading = "text-gold-gradient text-xs font-semibold tracking-[0.25em] uppercase";

function LinkColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
	return (
		<nav aria-label={title}>
			<p className={footerHeading}>{title}</p>
			<ul className="mt-7 space-y-4">
				{links.map((link) => (
					<li key={link.label}>
						<a href={link.href} className="text-[15px] text-white/75 transition-colors hover:text-white">
							{link.label}
						</a>
					</li>
				))}
			</ul>
		</nav>
	);
}

export function FooterContent({
	year,
	legalPages,
	text,
	collections = storefrontNavigation,
}: {
	year: number;
	legalPages: React.ReactNode;
	text?: string;
	/** The CMS menu, so the footer lists the same categories as the header. */
	collections?: { label: string; href: string }[];
}) {
	const directories = [{ title: "Collections", links: collections }, ...about];
	return (
		<footer id="preview-footer" className="bg-black text-sm text-white">
			<div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
				<div className="grid gap-14 py-16 lg:grid-cols-12 lg:gap-10 lg:py-20">
					<div className="lg:col-span-4">
						<Link
							href="/"
							className="inline-flex transition-opacity hover:opacity-85"
							aria-label="RINAZ STUDIO Home"
						>
							<Image
								src="/brand/rinaz-v3.png"
								alt="RINAZ STUDIO"
								width={1220}
								height={361}
								className="h-11 w-auto object-contain"
							/>
						</Link>
						{text && <p className="mt-7 max-w-sm text-[15px] leading-relaxed text-white/75">{text}</p>}
					</div>
					<div className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3 lg:col-span-8">
						{directories.map((directory) => (
							<LinkColumn
								key={directory.title}
								title={directory.title}
								links={directory.links.filter((link) => !hidden.includes(link.label.toLowerCase()))}
							/>
						))}
						<div>
							<p className={footerHeading}>Socials</p>
							<div className="mt-7 inline-flex flex-col gap-3">
								<a
									href="https://www.instagram.com/rinaz.studio/"
									aria-label="Instagram, @rinaz.studio"
									target="_blank"
									rel="noopener noreferrer"
									className={`${socialLink} hover:border-[#d62976]`}
								>
									<Image
										src="/brand/social/instagram.svg"
										alt=""
										width={20}
										height={20}
										unoptimized
										className="size-5"
									/>
									<Image
										src="/brand/social/instagram-wordmark-light.svg"
										alt=""
										width={86}
										height={19}
										unoptimized
										className="h-[19px] w-auto translate-y-[3px]"
									/>
								</a>
								<a
									href="https://wa.me/919820538481"
									aria-label="WhatsApp, +91 98205 38481"
									target="_blank"
									rel="noopener noreferrer"
									className={`${socialLink} hover:border-[#25d366]`}
								>
									<Image
										src="/brand/social/whatsapp.svg"
										alt=""
										width={20}
										height={20}
										unoptimized
										className="size-5"
									/>
									<Image
										src="/brand/social/whatsapp-wordmark-white.svg"
										alt=""
										width={85}
										height={16}
										unoptimized
										className="h-4 w-auto translate-y-[2px]"
									/>
								</a>
							</div>
						</div>
					</div>
				</div>

				<div className="grid gap-4 border-t border-white/15 py-8 text-white/55 md:grid-cols-3 md:items-center">
					<p>
						&copy; {year} <span className="text-gold-gradient font-medium">RINAZ STUDIO</span>. All rights
						reserved.
					</p>
					<p className="md:text-center">
						Designed and developed by{" "}
						<a
							href="https://qadmastechnologies.com/"
							target="_blank"
							rel="noopener noreferrer"
							className="text-gold-gradient font-medium transition-opacity hover:opacity-80"
						>
							Qadmas Technologies
						</a>
					</p>
					<div className="flex flex-wrap items-center gap-x-8 gap-y-2 md:justify-end">
						<Link href="/privacy-policy" className="transition-colors hover:text-white">
							Privacy Policy
						</Link>
						<Link href="/terms-of-service" className="transition-colors hover:text-white">
							Terms of Service
						</Link>
						{legalPages}
					</div>
				</div>
			</div>
		</footer>
	);
}
