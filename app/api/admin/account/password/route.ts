import { NextRequest } from "next/server";
import { getAdminUser } from "@/lib/auth/session";
import { changePassword } from "@/lib/auth/passwordChange";

/** Admin, step 2 of changing the password: current password + emailed code + new password. */
export async function POST(req: NextRequest) {
	const admin = await getAdminUser();
	if (!admin) return Response.json({ error: "Unauthorized" }, { status: 401 });
	return changePassword(admin, await req.json().catch(() => null));
}
