import { Shop } from "../types";

const shops: Shop[] = [
	{
		id: "shop_0001",
		name: "Shree Pharmacy",
		owner_name: "A. Kumar",
		phone: "+91 70000 00001",
		address: "Main Road, Katihar, Bihar",
		gst_number: "10ABCDE1234Z1Z9",
		joinedAt: new Date().toISOString(),
	},
];

export function listShops(): Shop[] {
	return [...shops].sort((a, b) => a.name.localeCompare(b.name));
}

export function createShop(data: Omit<Shop, "id" | "joinedAt">): Shop {
	const id = `shop_${(shops.length + 1).toString().padStart(4, "0")}`;
	const joinedAt = new Date().toISOString();
	const shop: Shop = { id, joinedAt, ...data };
	shops.push(shop);
	return shop;
}

export function deleteShop(id: string): boolean {
	const idx = shops.findIndex((s) => s.id === id);
	if (idx === -1) return false;
	shops.splice(idx, 1);
	return true;
}


