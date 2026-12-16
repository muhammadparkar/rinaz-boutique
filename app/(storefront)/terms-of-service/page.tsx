import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { LegalDocument } from "@/components/legal-document";
import { getStoreSeo } from "@/lib/commerce";

export async function generateMetadata(): Promise<Metadata> {
	"use cache";
	cacheLife("hours");
	const { storeName } = await getStoreSeo();

	return {
		title: "Terms of Service",
		description: `Read the Terms of Service for ${storeName}.`,
		alternates: { canonical: "/terms-of-service" },
	};
}

export default async function TermsOfServicePage() {
	"use cache";
	cacheLife("hours");
	const { storeName } = await getStoreSeo();

	return (
		<LegalDocument
			title="Terms of Service"
			updated="September 2026"
			sections={[
				{
					id: "agreement-to-terms",
					title: "Agreement to Terms",
					body: (
						<p>
							By accessing or placing an order through {storeName}, you agree to be bound by these Terms of
							Service and all applicable laws and regulations governing high-value luxury goods.
						</p>
					),
				},
				{
					id: "18k-solid-gold-and-fine-jewelry-authenticity",
					title: "18K Solid Gold & Fine Jewelry Authenticity",
					body: (
						<p>
							Every piece within our Fine Jewelry collection is forged from hallmarked 18K solid gold and
							hand-set with VVS1 clarity diamonds or cultured South Sea pearls. Each piece is dispatched with
							a signed Certificate of Valuation.
						</p>
					),
				},
				{
					id: "bespoke-couture-and-custom-tailoring",
					title: "Bespoke Couture & Custom Tailoring",
					body: (
						<p>
							Made-to-measure couture Abayas and bridal ensembles require meticulous handcrafted artisan
							needlework. Once individual pattern drafting and fabric cutting commences, custom-tailored
							commissions cannot be cancelled.
						</p>
					),
				},
				{
					id: "worldwide-shipping-and-delivery",
					title: "Worldwide Shipping & Delivery",
					body: (
						<p>
							All orders are dispatched via insured express courier (DHL Express) with signature verification
							required upon delivery. Risk of loss passes to the purchaser upon certified courier receipt.
						</p>
					),
				},
				{
					id: "returns-and-exchanges",
					title: "Returns & Exchanges",
					body: (
						<p>
							Ready-to-wear items in pristine, unworn condition with all security tags and original
							presentation packaging intact may be returned within 14 days of receipt. Custom-sized bridal
							wear is final sale.
						</p>
					),
				},
			]}
		/>
	);
}
