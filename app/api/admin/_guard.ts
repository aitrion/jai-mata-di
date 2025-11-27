import { cookies } from "next/headers";
import { getUserById } from "@/lib/db/users";

export async function requireAdmin() {
	const cookiesList = await cookies();
	const userId = cookiesList.get("userId")?.value;
	const role = cookiesList.get("role")?.value;

	// Verify user exists and is admin
	if (!userId || role !== "admin") {
		return Response.json({ error: "Unauthorized" }, { status: 401 });
	}

	// Double-check in database
	const user = await getUserById(userId);
	if (!user || user.role !== "admin") {
		return Response.json({ error: "Unauthorized" }, { status: 401 });
	}

	return null;
}


