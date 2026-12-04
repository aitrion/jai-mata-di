import { getAdminUser } from "@/lib/auth/session";

/** Returns a 401 response unless the request has a valid, signed admin session. */
export async function requireAdmin() {
	const admin = await getAdminUser();
	if (!admin) return Response.json({ error: "Unauthorized" }, { status: 401 });
	return null;
}
