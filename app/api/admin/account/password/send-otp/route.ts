import { NextRequest } from "next/server";
import { getAdminUser } from "@/lib/auth/session";
import { sendPasswordChangeCode } from "@/lib/auth/passwordChange";

/** Admin, step 1 of changing the password: check the current password, then email a 6-digit code. */
export async function POST(req: NextRequest) {
	const admin = await getAdminUser();
	if (!admin) return Response.json({ error: "Unauthorized" }, { status: 401 });
	return sendPasswordChangeCode(admin, await req.json().catch(() => null));
}
