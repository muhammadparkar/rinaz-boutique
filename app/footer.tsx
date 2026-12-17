import { cacheLife } from "next/cache";
import Link from "next/link";
import { FooterContent } from "@/components/storefront-footer";
import { getPublishedSnapshot } from "@/lib/admin/workspace";
import { commerce } from "@/lib/commerce";
import { liveMenu } from "@/lib/storefront-navigation";

export async function FooterLegalPages() {
	"use cache";
	cacheLife("hours");

	const pages = await commerce.legalPageBrowse();

	if (pages.data.length === 0) {
		return null;
	}

	return (
		<ul className="contents">
			{pages.data.map((page) => (
				<li key={page.id}>
					<Link href={`/legal${page.href}`} className="transition-colors hover:text-white">
						{page.label}
					</Link>
				</li>
			))}
		</ul>
	);
}

// `new Date()` is an unstable value: now that the footer is part of the prerendered
// shell, reading it during the prerender is an error. Caching pins it to the entry.
export async function getCopyrightYear() {
	"use cache";
	cacheLife("days");

	return new Date().getFullYear();
}

export async function Footer() {
	const year = await getCopyrightYear();
	const snapshot = await getPublishedSnapshot();
	return (
		<FooterContent
			year={year}
			text={snapshot.content.footer.text}
			collections={liveMenu(snapshot)}
			legalPages={<FooterLegalPages />}
		/>
	);
}
