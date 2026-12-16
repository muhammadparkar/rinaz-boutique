import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactForm } from "@/app/(storefront)/contact/contact-form";
import { getPublishedSnapshot } from "@/lib/admin/workspace";
import { getStoreSeo } from "@/lib/commerce";
import { JsonLdScript } from "@/lib/json-ld";
import { isStoreToolEnabled } from "@/lib/store-tools";

export async function generateMetadata(): Promise<Metadata> {
	const { storeName } = await getStoreSeo();
	const page = (await getPublishedSnapshot()).content.pages.find((item) => item.id === "contact");
	const description = page?.seoDescription || `Get in touch with the ${storeName} team.`;

	return {
		title: { absolute: page?.seoTitle || "Contact Us" },
		description,
		alternates: { canonical: "/contact" },
		openGraph: {
			type: "website",
			title: "Contact Us",
			description,
			url: "/contact",
		},
	};
}

const contactJsonLd = {
	"@context": "https://schema.org",
	"@type": "ContactPage",
	name: "Contact Us",
	description: "Get in touch with our team. Questions about orders, products, or anything else.",
};

export default async function ContactPage() {
	"use cache";
	cacheLife("minutes");
	const { content } = await getPublishedSnapshot();
	const page = content.pages.find((item) => item.id === "contact");

	if (!(await isStoreToolEnabled("contactForm"))) {
		notFound();
	}

	const channels = [
		{ icon: Mail, value: content.contact.email, href: `mailto:${content.contact.email}` },
		{
			icon: Phone,
			value: content.contact.phone,
			href: `tel:${content.contact.phone.replace(/[^+\d]/g, "")}`,
		},
		{ icon: MapPin, value: content.contact.address, href: null },
	].filter((item) => item.value);

	return (
		<div className="mx-auto w-full max-w-[1100px] px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
			<JsonLdScript data={contactJsonLd} />

			<div className="mx-auto max-w-2xl text-center">
				<h1>{page?.title || "Contact Us"}</h1>
				{page?.text && <p className="mt-4 text-lg text-muted-foreground">{page.text}</p>}
			</div>

			<div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-2 lg:gap-16">
				<div className="flex flex-col">
					<h2 className="text-[28px]! leading-tight!">Get in touch</h2>
					<p className="mt-3 max-w-sm text-base text-muted-foreground">
						Reach our concierge through any of the channels below.
					</p>
					<address className="mt-8 space-y-4 not-italic">
						{channels.map(({ icon: Icon, value, href }) => (
							<div key={value} className="flex items-center gap-4">
								<span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
									<Icon className="size-4 text-muted-foreground" aria-hidden="true" />
								</span>
								{href ? (
									<a
										href={href}
										className="min-w-0 break-words text-base transition-opacity hover:opacity-70"
									>
										{value}
									</a>
								) : (
									<p className="text-base">{value}</p>
								)}
							</div>
						))}
					</address>
				</div>

				<div className="self-start rounded-xl border border-border bg-card p-6 sm:p-8">
					<h2 className="text-[28px]! leading-tight!">Send a message</h2>
					<p className="mt-2 text-base text-muted-foreground">
						Fill out the form and we&apos;ll get back to you as soon as we can.
					</p>
					<div className="my-7 border-t border-dotted border-foreground/25" />
					<ContactForm />
				</div>
			</div>

			<p className="mt-14 text-center text-base text-muted-foreground">
				Looking for a quick answer? Check our{" "}
				<Link href="/faq" className="font-medium text-foreground underline underline-offset-4">
					frequently asked questions
				</Link>
				.
			</p>
		</div>
	);
}
