import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

import { PAYMENT_MODE_LABEL, PAYMENT_MODES, type PaymentMode } from "../payments";

export { PAYMENT_MODE_LABEL, PAYMENT_MODES, type PaymentMode };

/** Money received from a shop, recorded by the admin. Shown in the shop's khata (ledger). */
export type Payment = {
	id: string;
	shopId: string;
	amount: number;
	/** Day the money was received, YYYY-MM-DD. */
	date: string;
	mode: PaymentMode;
	note?: string;
	createdAt: string;
	createdBy?: string;
};

interface PaymentDocument extends Omit<Payment, "id"> {
	_id?: ObjectId;
}

const fromDoc = ({ _id, ...rest }: PaymentDocument): Payment => ({ ...rest, id: _id?.toString() || "" });

export async function listPaymentsByShop(shopId: string): Promise<Payment[]> {
	const db = await getDb();
	const docs = await db.collection<PaymentDocument>("payments").find({ shopId }).sort({ date: -1, createdAt: -1 }).toArray();
	return docs.map(fromDoc);
}

export async function createPayment(payment: Omit<Payment, "id" | "createdAt">): Promise<Payment> {
	const db = await getDb();
	const doc: PaymentDocument = { ...payment, createdAt: new Date().toISOString() };
	const result = await db.collection<PaymentDocument>("payments").insertOne(doc);
	return fromDoc({ ...doc, _id: result.insertedId });
}

export async function deletePayment(id: string): Promise<boolean> {
	if (!ObjectId.isValid(id)) return false;
	const db = await getDb();
	const result = await db.collection<PaymentDocument>("payments").deleteOne({ _id: new ObjectId(id) });
	return result.deletedCount > 0;
}
