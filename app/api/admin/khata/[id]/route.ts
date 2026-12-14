import { NextRequest } from "next/server";
import { requireAdmin } from "../../_guard";
import { deleteKhataEntry, updateKhataEntry } from "@/lib/db/khata";
import { bad } from "@/lib/validate";
import { parseKhataEntry } from "../parse";

/** Admin corrects a khata entry (amount, date and time, mode, note, or its type). */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;
		const { id } = await params;
		const parsed = parseKhataEntry(await req.json().catch(() => null));
		if (!parsed.ok) return bad(parsed.error);
		const entry = await updateKhataEntry(id, { mode: undefined, note: undefined, ...parsed.value });
		if (!entry) return bad("Entry not found", 404);
		return Response.json(entry);
	} catch (error) {
		console.error("Edit khata entry error:", error);
		return bad("Couldn't save the change. Please try again.", 500);
	}
}

/** Admin removes a khata entry added by mistake. */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;
		const { id } = await params;
		if (!(await deleteKhataEntry(id))) return bad("Entry not found", 404);
		return Response.json({ ok: true });
	} catch (error) {
		console.error("Delete khata entry error:", error);
		return bad("Couldn't delete the entry. Please try again.", 500);
	}
}
