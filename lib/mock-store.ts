import type { CommerceAdapter, JSONContent } from "@/lib/commerce-types";
import { CURRENCY } from "@/lib/constants";

// Local demo catalog: a static catalog plus an in-memory cart, exposing the
// same methods the storefront calls on `commerce`. Edit the arrays below to change the store.
// ponytail: carts live in process memory (lost on restart, not shared across instances); swap
// for a real DB/API when this needs to take orders.

const now = new Date().toISOString();
const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=1400&q=80&auto=format&fit=crop`;
export const PLACEHOLDER_IMAGE = "/products/placeholder.webp";

const categories = [
	{ id: "cat-abayas", name: "Abayas", slug: "haute-abayas", image: img("1760083545495-b297b1690672") },
	{
		id: "cat-jewelry",
		name: "Jewelry",
		slug: "fine-jewelry",
		image: img("1773832190768-b4c4667ceeb4"),
	},
	{
		id: "cat-couture",
		name: "Elegant Kurtis",
		slug: "pakistani-couture",
		image: img("1747847471517-952a3eb93a89"),
	},
	{ id: "cat-footwear", name: "Footwear", slug: "footwear", image: "" },
	{ id: "cat-handbags", name: "Handbags", slug: "handbags", image: "" },
].map((c) => ({
	...c,
	description: null,
	active: true,
	parentId: null,
	parent: null,
	seo: null,
	createdAt: now,
	updatedAt: now,
	storeId: "local",
}));

const ABAYA_SIZES = ["52 (S)", "54 (M)", "56 (L)", "58 (XL)"];
const DRESS_SIZES = ["XS (UK 6)", "S (UK 8)", "M (UK 10)", "L (UK 12)"];

// The studio pieces. IDs start at prod-37: 36 sample products used prod-1..36, and the stored
// catalog keys rows by these IDs.
const catalogSeed = [
	{
		sku: "RS-AB-37",
		// Priced directly in rupees (whole ₹), not converted from a USD list price.
		inr: 5500,
		name: "Black Cape-Style Gown with Gold Beaded Collar & Hem",
		cat: "cat-couture",
		stock: 4,
		sizes: ABAYA_SIZES,
		images: ["/products/noir-pearl-collar-cape-abaya.webp"],
		collection: "RINAZ Evening Abaya Line",
		colors: "Black · Gold",
		description:
			"Sophisticated and regal, this black cape-style gown brings refined contrast through structured gold beadwork and fluid draping. A high mandarin-style collar and shoulder overlay richly encrusted with gold beads frame the neckline, while textured lace-like detailing accents the bodice and long sleeves. Flowing sheer cape panels cascade down the front and back, finished with a matching gold-beaded trim along the hemline.",
		details: [
			"Classic black base accented with gold bead and sequin work",
			"Heavily beaded collar and shoulder overlay with matching gold-trimmed hemline",
			"Long patterned sleeves and draped sheer cape layers for fluid movement",
			"Ideal for evening receptions, formal parties, dinners, and festive nights",
		],
		composition: "Silk Georgette Cape · Cotton-Blend Lace Inner",
		origin: "Hand-beaded in the RINAZ Couture Atelier",
		pairings: "Pearl Strand Evening Necklace",
	},
	{
		sku: "RS-PK-38",
		// Priced directly in rupees (whole ₹), not converted from a USD list price.
		inr: 4250,
		name: "Seafoam Gold-Embroidered Salwar Suit with Dupatta",
		cat: "cat-couture",
		stock: 3,
		sizes: DRESS_SIZES,
		images: ["/products/aqua-tissue-gota-palazzo-set.webp"],
		collection: "Pakistani Formal Pret & Bridal",
		colors: "Seafoam Green · Gold",
		description:
			"Turn heads at daytime celebrations and family gatherings in this luminous seafoam-toned salwar suit set. Crafted with a subtle sheen fabric, the straight-cut tunic features a rich gold-toned embellished neckline, double vertical front placket, scalloped hem border, and scattered floral motifs across the body. Paired with matching wide-leg bottoms finished with a delicate embroidered border and a matching sheer dupatta, it balances traditional detail with comfortable movement.",
		details: [
			"Seafoam green finish with a soft luster",
			"Gold-toned embellished neckline, vertical placket, scattered motifs, and scalloped hem border",
			"Matching wide-leg trousers with embroidered ankle trim",
			"Coordinated sheer dupatta",
			"Ideal for festive wear, family functions, daytime events, and celebrations",
		],
		composition: "Silk Tissue Kurta & Palazzo · Organza Dupatta",
		origin: "Handmade in RINAZ Lahore Atelier",
		pairings: "Champagne Gold Heirloom Bracelet",
	},
	{
		sku: "RS-PK-39",
		// Priced directly in rupees (whole ₹), not converted from a USD list price.
		inr: 11500,
		name: "Mauve Sequin-Embroidered Tiered Gown with Dupatta",
		cat: "cat-couture",
		stock: 2,
		sizes: [...DRESS_SIZES, "Custom Fit"],
		images: ["/products/lilac-crystal-net-anarkali-gown.webp"],
		collection: "Pakistani Formal Pret & Bridal",
		colors: "Dusty Mauve · Lilac-Plum",
		description:
			"Designed for evening receptions, parties, and formal celebrations, this mauve gown combines flowing movement with all-over embroidered shimmer. The fitted bodice and sheer three-quarter sleeves showcase dense floral and vine-inspired detailing, flowing into a layered, asymmetrical tiered skirt with rich border work along the hem. Complete with a matching sheer dupatta draped effortlessly across the shoulders, it creates a graceful silhouette from every angle.",
		details: [
			"Soft dusty mauve / lilac-plum shade",
			"Intricate all-over embroidery and sparkle across the bodice, sheer sleeves, and tiered skirt",
			"Flattering fitted waist with layered, flowing flare",
			"Matching sheer dupatta included",
			"Ideal for evening parties, receptions, weddings, and formal gatherings",
		],
		composition: "Soft Net Over Silk Lining · Net Dupatta",
		origin: "Handmade in RINAZ Lahore Atelier",
		pairings: "Petal Diamond Drop Earrings",
	},
	{
		sku: "RS-PK-40",
		// Priced directly in rupees (whole ₹), not converted from a USD list price.
		inr: 4500,
		name: "Crimson Pleated Tiered Maxi Dress",
		cat: "cat-couture",
		stock: 5,
		sizes: DRESS_SIZES,
		images: ["/products/crimson-pleated-chiffon-maxi-dress.webp"],
		collection: "RINAZ Evening Edit",
		colors: "Deep Crimson Red",
		description:
			"Command attention in this striking crimson pleated maxi dress crafted for evening events, dinners, and special occasions. Designed with a delicate ruffled high neckline, a pleated bow-accented bust overlay, and a gathered, smocked-style waist, it elongates the frame before opening into a graceful tiered maxi skirt. Sheer blouson sleeves with buttoned cuffs add soft dimension and movement throughout the evening.",
		details: [
			"Deep crimson red hue",
			"Ruffled neckline with a pleated bow-front bodice detail",
			"Cinched, finely pleated waist transitioning into a flowing tiered maxi skirt",
			"Sheer long sleeves with cuffed wrists",
			"Ideal for formal dinners, evening galas, holiday events, and celebrations",
		],
		composition: "Pure Chiffon · Silk-Blend Lining",
		origin: "Finished in the RINAZ Couture Atelier",
		pairings: "Luna Gold Pendant",
	},
];

const text = (value: string): JSONContent => ({ type: "text", text: value });
const para = (value: string): JSONContent => ({ type: "paragraph", content: [text(value)] });
const heading = (value: string): JSONContent => ({
	type: "heading",
	attrs: { level: 3 },
	content: [text(value)],
});
const bullets = (items: string[]): JSONContent => ({
	type: "bulletList",
	content: items.map((item) => ({ type: "listItem", content: [para(item)] })),
});

const products = catalogSeed.map((s, i) => {
	const id = `prod-${i + 37}`;
	const slug = s.name
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");
	const category = categories.find((c) => c.id === s.cat) ?? null;
	const sizeType = { id: `size-${id}`, type: "string" as const, label: "Size" };
	const sizeValues = s.sizes.map((value, position) => ({
		id: `${sizeType.id}-${position}`,
		value,
		position,
		colorValue: null,
	}));
	const price = String(s.inr * 100);
	const originalPrice = price;
	return {
		id,
		name: s.name,
		slug,
		type: "product" as const,
		status: "published" as const,
		summary: s.description,
		content: {
			type: "doc",
			content: [
				para(s.description),
				heading("Craftsmanship"),
				bullets(s.details),
				heading("Composition & Origin"),
				para(`${s.composition}. ${s.origin}.`),
				heading("Colour Palette"),
				para(s.colors),
				heading("Editorial Pairings"),
				para(s.pairings),
				para(`SKU ${s.sku} · ${s.collection}`),
			],
		},
		images: s.images,
		badge: null,
		flags: null,
		seo: null,
		categoryId: category?.id ?? null,
		category,
		brandId: null,
		bundle: null,
		bundlePriceMode: "percent" as const,
		bundleFixedPriceAmount: null,
		bundleFixedPriceAmountGross: null,
		bundleAmountOffAmount: null,
		bundleAmountOffAmountGross: null,
		volumePricingTiers: [],
		productCollections: [],
		variantsTypes: s.sizes.length > 1 ? [{ ...sizeType, variantValues: sizeValues }] : [],
		translations: [],
		createdAt: new Date(Date.now() - (3 - i) * 3_600_000).toISOString(),
		updatedAt: now,
		storeId: "local",
		variants: sizeValues.map((value) => ({
			id: `${id}-${value.position}`,
			productId: id,
			price,
			priceGross: price,
			originalPrice,
			originalPriceGross: originalPrice,
			calculatedPrice: null,
			// ponytail: the brief gives stock per product, so every size shows that count.
			stock: s.stock,
			images: [],
			attributes: null,
			combinations: s.sizes.length > 1 ? [{ variantValue: { ...value, variantType: sizeType } }] : [],
			prices: [],
			sku: s.sku,
			description: null,
			shippable: true,
			createdAt: now,
			updatedAt: now,
			storeId: "local",
		})),
	};
});

const collections = [
	{ id: "col-new", name: "New In", slug: "new-in", productIds: ["prod-1", "prod-2", "prod-3"] },
	{ id: "col-bridal", name: "Bridal Pret", slug: "bridal-pret", productIds: ["prod-3", "prod-6"] },
	{ id: "col-noir", name: "Evening Noir", slug: "evening-noir", productIds: ["prod-4", "prod-2"] },
].map(({ productIds, ...c }) => ({
	description: null as string | null,
	...c,
	image: null,
	active: true,
	seo: null,
	filter: { type: "manual" as const },
	createdAt: now,
	updatedAt: now,
	storeId: "local",
	productCollections: products
		.filter((p) => productIds.includes(p.id))
		.map((product) => ({ productId: product.id, collectionId: c.id, product })),
}));

// Percent coupons use thousandths of a percent, like the API: "10000" = 10%.
const coupons = [
	{ code: "RINAZ10", type: "percentage", value: "10000" },
	{ code: "STUDIO", type: "percentage", value: "10000" },
];

const me = {
	publicUrl: "http://localhost:3000",
	storeBaseUrl: "http://localhost:3000",
	store: {
		id: "local",
		name: "RINAZ STUDIO",
		subdomain: "rinaz-studio",
		domain: null,
		domainVerified: false,
		currency: CURRENCY,
		locale: "en-US",
		taxBehavior: "inclusive" as const,
		published: true,
		environment: "test" as const,
		settings: {
			storeName: "RINAZ STUDIO",
			storeDescription:
				"Haute Abayas, Fine Jewelry & Pakistani Couture. Handcrafted luxury Abayas, certified 18K solid gold jewelry, and bespoke Pakistani bridal couture.",
			enabledTools: { contactForm: true, cookieConsent: true },
		},
	},
};

type Product = (typeof products)[number];
type Line = { quantity: number; productVariant: Product["variants"][number] & { product: Product } };
type Coupon = (typeof coupons)[number];
type Cart = { id: string; lineItems: Line[]; coupon: Coupon | null };

const globalCarts = globalThis as { __mockCarts?: Map<string, Cart> };
globalCarts.__mockCarts ??= new Map();
const carts = globalCarts.__mockCarts;

// Totals the cart drawer reads: subtotalGross before the coupon, subtotal after it.
const priced = (cart: Cart) => {
	const gross = cart.lineItems.reduce((sum, l) => sum + Number(l.productVariant.price) * l.quantity, 0);
	const pct = cart.coupon ? Number(cart.coupon.value) / 100_000 : 0;
	const subtotal = Math.round(gross * (1 - pct));
	return { ...cart, subtotalGross: gross, subtotalNet: gross, subtotal };
};

const save = (cart: Cart) => {
	carts.set(cart.id, cart);
	return priced(cart);
};

const getCart = (cartId: string) => {
	const cart = carts.get(cartId);
	if (!cart) throw new Error("Cart not found");
	return cart;
};

const priceOf = (p: Product) => Number(p.variants[0]?.price ?? 0);

const findProduct = (idOrSlug: string) =>
	products.find((p) => p.id === idOrSlug || p.slug === idOrSlug) ?? null;

const browse = (params: {
	query?: string;
	category?: string;
	collection?: string;
	limit?: number;
	offset?: number;
	orderBy?: string;
	orderDirection?: string;
	priceMin?: number;
	priceMax?: number;
}) => {
	// Every word must appear somewhere in the name, summary or category ("silk abaya").
	const words = params.query?.toLowerCase().split(/\s+/).filter(Boolean) ?? [];
	const inCollection = collections.find((c) => c.slug === params.collection);
	const filtered = products
		.filter((p) => {
			const haystack = `${p.name} ${p.summary} ${p.category?.name}`.toLowerCase();
			return words.every((w) => haystack.includes(w));
		})
		.filter((p) => !params.category || p.category?.slug === params.category)
		.filter((p) => !inCollection || inCollection.productCollections.some((pc) => pc.productId === p.id))
		.filter((p) => params.priceMin === undefined || priceOf(p) >= params.priceMin)
		.filter((p) => params.priceMax === undefined || priceOf(p) <= params.priceMax);
	const key = (p: Product) =>
		params.orderBy === "price" ? priceOf(p) : params.orderBy === "name" ? p.name : p.createdAt;
	const dir = params.orderDirection === "asc" ? 1 : -1;
	const sorted = params.orderBy ? [...filtered].sort((a, b) => (key(a) > key(b) ? dir : -dir)) : filtered;
	const offset = params.offset ?? 0;
	return {
		data: sorted.slice(offset, offset + (params.limit ?? 24)),
		meta: {
			count: filtered.length,
			countPublished: filtered.length,
			countDraft: 0,
			countHidden: 0,
			nextCursor: undefined,
		},
	};
};

const upsert = ({
	cartId,
	variantId,
	quantity,
	mode,
}: {
	cartId?: string;
	variantId: string;
	quantity: number;
	mode?: string;
}) => {
	const cart = cartId ? getCart(cartId) : { id: crypto.randomUUID(), lineItems: [], coupon: null };
	const product = products.find((p) => p.variants.some((v) => v.id === variantId));
	const variant = product?.variants.find((v) => v.id === variantId);
	if (!product || !variant) throw new Error(`Variant ${variantId} not found`);
	const existing = cart.lineItems.find((l) => l.productVariant.id === variantId);
	const nextQty = quantity === 0 ? 0 : mode === "set" ? quantity : (existing?.quantity ?? 0) + quantity;
	const others = cart.lineItems.filter((l) => l.productVariant.id !== variantId);
	return save({
		...cart,
		lineItems:
			nextQty > 0 ? [...others, { quantity: nextQty, productVariant: { ...variant, product } }] : others,
	});
};

const findCoupon = (code: string) => coupons.find((c) => c.code === code.toUpperCase()) ?? null;

const empty = { data: [] };

const mock = {
	meGet: async () => me,
	productBrowse: async (params: Parameters<typeof browse>[0]) => browse(params),
	productGet: async ({ idOrSlug }: { idOrSlug: string }) => findProduct(idOrSlug),
	productFilters: async () => ({
		priceBounds: { min: 0, max: Math.max(...products.map((p) => priceOf(p))) },
		variantTypes: [],
		categories: categories.map(({ name, slug }) => ({ name, slug })),
		collections: collections.map(({ name, slug }) => ({ name, slug })),
		brands: [],
	}),
	search: async ({ query, limit }: { query: string; limit?: number }) => ({
		items: browse({ query, limit }).data.map((p) => ({ ...p, image: p.images[0] ?? null })),
	}),
	collectionBrowse: async ({ limit }: { limit?: number }) => ({ data: collections.slice(0, limit) }),
	collectionGet: async ({ idOrSlug }: { idOrSlug: string }) =>
		collections.find((c) => c.id === idOrSlug || c.slug === idOrSlug) ?? null,
	categoriesBrowse: async () => ({ data: categories }),
	categoryGet: async ({ idOrSlug }: { idOrSlug: string }) =>
		categories.find((c) => c.id === idOrSlug || c.slug === idOrSlug) ?? null,
	cartGet: async ({ cartId }: { cartId: string }) => {
		const cart = carts.get(cartId);
		return cart ? priced(cart) : null;
	},
	cartUpsert: async (body: Parameters<typeof upsert>[0]) => upsert(body),
	cartAddBundle: async () => {
		throw new Error("Bundles are not supported in the local store");
	},
	cartCouponApply: async ({ cartId, code }: { cartId: string; code: string }) => {
		const coupon = findCoupon(code);
		if (!coupon) throw new Error("Coupon cannot be applied");
		return save({ ...getCart(cartId), coupon });
	},
	cartCouponRemove: async ({ cartId }: { cartId: string }) => {
		save({ ...getCart(cartId), coupon: null });
		return { ok: true };
	},
	couponGet: async () => null,
	orderGet: async () => null,
	postBrowse: async () => empty,
	postGet: async () => null,
	legalPageBrowse: async () => empty,
	legalPageGet: async () => null,
	productReviewsBrowse: async () => ({ data: [], meta: { count: 0 } }),
	productReviewCreate: async () => {
		throw new Error("Backend services are not connected yet.");
	},
	subscriberCreate: async () => {
		throw new Error("Backend services are not connected yet.");
	},
	contactMessageCreate: async () => {
		throw new Error("Backend services are not connected yet.");
	},
	request: async () => {
		throw new Error("Backend services are not connected yet.");
	},
};

// ponytail: cast — the mock covers only the methods this storefront calls, with the fields its
// pages read, not the complete production API.
export const mockCommerce = mock as unknown as CommerceAdapter;
