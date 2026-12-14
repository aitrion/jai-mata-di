import { getCustomerUser } from "@/lib/auth/session";
import { getOrCreateShopForUser } from "@/lib/db/shops";
import type { User } from "@/lib/db/users";
import type { Shop } from "@/lib/types";

export type Customer = { user: User; shop: Shop };

/**
 * The logged-in customer and their shop, or a 401 response. Every /api/me route uses this, so a
 * customer can only ever reach their own shop's data.
 */
export async function requireCustomer(): Promise<Customer | Response> {
	const user = await getCustomerUser();
	if (!user) return Response.json({ error: "Please log in again" }, { status: 401 });
	return { user, shop: await getOrCreateShopForUser(user) };
}
