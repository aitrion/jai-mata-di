import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";
import type { KhataKind, PaymentMode } from "../khata";

/**
 * An entry the admin adds to a shop's khata by hand: an amount the shop owes ("due", e.g. goods
 * given on credit) or money received from it ("payment"). Bills and delivered orders are added
 * to the khata automatically and are not stored here. Only admins can add, edit or delete these.
 */
export type KhataEntry = {
	id: string;
	shopId: string;
	kind: KhataKind;
	amount: number;
	/** Date and time of the entry (ISO). */
	at: string;
	/** How they paid (payments only). */
	mode?: PaymentMode;
	note?: string;
	createdAt: string;
	createdBy?: string;
	updatedAt?: string;
};

interface KhataDocument extends Omit<KhataEntry, "id"> {
	_id?: ObjectId;
}

const COLLECTION = "khata_entries";
const fromDoc = ({ _id, ...rest }: KhataDocument): KhataEntry => ({ ...rest, id: _id?.toString() || "" });

export async function listKhataEntries(shopId: string): Promise<KhataEntry[]> {
	const db = await getDb();
	const docs = await db.collection<KhataDocument>(COLLECTION).find({ shopId }).sort({ at: 1, createdAt: 1 }).toArray();
	return docs.map(fromDoc);
}

export async function createKhataEntry(entry: Omit<KhataEntry, "id" | "createdAt" | "updatedAt">): Promise<KhataEntry> {
	const db = await getDb();
	const doc: KhataDocument = { ...entry, createdAt: new Date().toISOString() };
	const result = await db.collection<KhataDocument>(COLLECTION).insertOne(doc);
	return fromDoc({ ...doc, _id: result.insertedId });
}

export async function updateKhataEntry(id: string, updates: Pick<KhataEntry, "kind" | "amount" | "at" | "mode" | "note">): Promise<KhataEntry | null> {
	if (!ObjectId.isValid(id)) return null;
	const db = await getDb();
	const { mode, note, ...rest } = updates;
	const $unset: Record<string, ""> = {};
	if (!mode) $unset.mode = "";
	if (!note) $unset.note = "";
	const result = await db.collection<KhataDocument>(COLLECTION).findOneAndUpdate(
		{ _id: new ObjectId(id) },
		{ $set: { ...rest, ...(mode ? { mode } : {}), ...(note ? { note } : {}), updatedAt: new Date().toISOString() }, ...(Object.keys($unset).length ? { $unset } : {}) },
		{ returnDocument: "after" },
	);
	return result ? fromDoc(result) : null;
}

export async function deleteKhataEntry(id: string): Promise<boolean> {
	if (!ObjectId.isValid(id)) return false;
	const db = await getDb();
	const result = await db.collection<KhataDocument>(COLLECTION).deleteOne({ _id: new ObjectId(id) });
	return result.deletedCount > 0;
}
