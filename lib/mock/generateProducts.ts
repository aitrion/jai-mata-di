import { Product } from "../types";

const BRANDS = ["Sun Pharma", "Cipla", "Dr. Reddy's", "Lupin", "Zydus", "Torrent", "Mankind", "Alkem"];
const CATEGORIES = ["Antibiotic", "Analgesic", "Antacid", "Antihistamine", "Vitamin", "Diabetic Care", "Cardiac Care", "Dermatology"];
const MANUFACTURERS = ["Sun Pharmaceutical", "Cipla Ltd", "Dr. Reddy's Laboratories", "Lupin Ltd", "Zydus Lifesciences", "Torrent Pharma", "Mankind Pharma", "Alkem Laboratories"];

function seededRandom(seed: number) {
	let s = seed % 2147483647;
	return () => {
		s = (s * 48271) % 2147483647;
		return (s - 1) / 2147483646;
	};
}

export function generateMockProducts(count = 150, seed = 42): Product[] {
	const rand = seededRandom(seed);
	const products: Product[] = [];
	const now = new Date();

	for (let i = 1; i <= count; i++) {
		const brandIdx = Math.floor(rand() * BRANDS.length);
		const manufIdx = brandIdx; // brand ~ manufacturer pairing for realism
		const cat1 = CATEGORIES[Math.floor(rand() * CATEGORIES.length)];
		const cat2 = CATEGORIES[Math.floor(rand() * CATEGORIES.length)];
		const categories = Array.from(new Set([cat1, cat2]));
		const mrp = parseFloat((50 + rand() * 950).toFixed(2));
		const wholesale = parseFloat((mrp * (0.6 + rand() * 0.2)).toFixed(2)); // 60-80% of MRP
		const minQty = [1, 5, 10, 20][Math.floor(rand() * 4)];
		const stock = Math.floor(rand() * 500);
		const id = `prod_${i.toString().padStart(4, "0")}`;
		const createdAt = new Date(now.getTime() - Math.floor(rand() * 100) * 86400000).toISOString();
		const updatedAt = createdAt;

		products.push({
			id,
			name: `${BRANDS[brandIdx]} ${categories[0]} ${i}`,
			brand: BRANDS[brandIdx],
			manufacturer: MANUFACTURERS[manufIdx],
			pack_size: `${[10, 15, 30, 60][Math.floor(rand() * 4)]} tablets`,
			mrp,
			wholesale_price: wholesale,
			min_order_qty: minQty,
			sku: `SKU-${i.toString().padStart(6, "0")}`,
			hsn_code: `3004${Math.floor(rand() * 9000 + 1000)}`,
			description: "Effective medicine. New stock every week.",
			images: ["/vercel.svg"], // placeholder; to be replaced with proper assets
			categories,
			createdAt,
			updatedAt,
			stock,
		});
	}

	return products;
}


