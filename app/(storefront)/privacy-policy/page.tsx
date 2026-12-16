import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { LegalDocument } from "@/components/legal-document";
import { getStoreSeo } from "@/lib/commerce";

export async function generateMetadata(): Promise<Metadata> {
	"use cache";
	cacheLife("hours");
	const { storeName } = await getStoreSeo();

	return {
		title: "Privacy Policy",
		description: `Read the Privacy Policy for ${storeName}.`,
		alternates: { canonical: "/privacy-policy" },
	};
}

export default async function PrivacyPolicyPage() {
	"use cache";
	cacheLife("hours");
	const { storeName } = await getStoreSeo();

	return (
		<LegalDocument
			title="Privacy Policy"
			updated="September 2026"
			sections={[
				{
					id: "commitment-to-privacy",
					title: "Commitment to Privacy",
					body: (
						<p>
							At {storeName}, we are dedicated to safeguarding your privacy and ensuring your personal
							information is treated with the highest degree of respect and integrity. This Privacy Policy
							details how we collect, use, and protect your information when you browse our boutique or
							purchase our couture collections and fine jewelry.
						</p>
					),
				},
				{
					id: "information-we-collect",
					title: "Information We Collect",
					body: (
						<p>
							We collect personal details essential for bespoke orders and seamless service, including your
							name, contact information, shipping address, billing details, and any custom sizing measurements
							provided for bridal or haute couture tailoring.
						</p>
					),
				},
				{
					id: "how-your-information-is-used",
					title: "How Your Information Is Used",
					body: (
						<p>
							Your data is utilized strictly for processing and delivering your orders via insured worldwide
							couriers, communicating bespoke tailoring milestones, and providing tailored customer care.
						</p>
					),
				},
				{
					id: "security-and-confidentiality",
					title: "Security & Confidentiality",
					body: (
						<p>
							All payment transactions are encrypted using industry-standard SSL technology. We never store
							raw credit card numbers, and we never sell, rent, or trade your personal information to third
							parties.
						</p>
					),
				},
				{
					id: "contact-our-concierge",
					title: "Contact Our Concierge",
					body: (
						<p>
							If you have inquiries regarding your personal data or wish to exercise your data rights, please
							contact our concierge via our{" "}
							<Link
								href="/contact"
								className="text-foreground underline underline-offset-4 hover:text-primary"
							>
								contact page
							</Link>
							.
						</p>
					),
				},
			]}
		/>
	);
}
