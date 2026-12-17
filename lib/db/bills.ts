import type { BusinessProfile } from "../business";
import { ObjectId, type ClientSession, type Db, type Document } from "mongodb";
import { getDb, getMongoClient } from "./mongodb";
import { anyTermPattern } from "../utils/regex";
import { lineUnits } from "../billing";
import { adjustStock, getMrpByIds } from "./products";
import { PaginatedResponse } from "../types";
import { findPage } from "./paginate";

export type BillItem = {
	productId: string;
	productName: string;
	hsnCode: string;
	mrp?: number;
	batchNo?: string;
	/** Expiry month, "YYYY-MM". */
	expiry?: string;
	qty: number;
	/** Free units ("10+2"): not charged, but taken off stock. */
	free?: number;
	rate: number;
	amount: number;
};

export type Bill = {
	id: string;
	billNumber: string;
	billDate: string;
	customerName: string;
	customerAddress: string;
	customerPhone: string;
	customerGST?: string;
	items: BillItem[];
	subtotal: number;
	gstRate: number;
	gstAmount: number;
	/** Optional discount taken off the total after GST (older bills have none). */
	discountType?: "amount" | "percent";
	discountValue?: number;
	discountAmount?: number;
	total: number;
	createdAt: string;
	updatedAt?: string;
	createdBy?: string; // userId of admin who created the bill
	/** The customer's shop, so the bill shows in their dashboard and khata. */
	shopId?: string;
	/** The customer order this bill was made from (so the khata doesn't count it twice). */
	orderId?: string;
	stockApplied?: boolean;
	/** The seller details as they were when the bill was made (older bills have none). */
	seller?: BusinessProfile;
};

interface BillDocument extends Omit<Bill, "id"> {
	_id?: ObjectId;
}

/**
 * Fills in the MRP of catalogue items that don't have one (bills made before the MRP column
 * existed, or from a draft started before it) using the product's current MRP.
 * Items that already have an MRP, and hand-typed items, are left as they are.
 */
export async function fillMissingMrp<T extends Pick<BillItem, "productId" | "mrp">>(items: T[]): Promise<T[]> {
	const missing = items.filter((i) => i.productId && !(Number(i.mrp) > 0)).map((i) => i.productId);
	if (missing.length === 0) return items;
	const mrps = await getMrpByIds(missing);
	return items.map((i) => (!(Number(i.mrp) > 0) && mrps.has(i.productId) ? { ...i, mrp: mrps.get(i.productId) } : i));
}

async function withMrp(bills: Bill[]): Promise<Bill[]> {
	// One product lookup for all the bills on the page.
	const filled = await fillMissingMrp(bills.flatMap((b) => b.items));
	let n = 0;
	return bills.map((b) => ({ ...b, items: b.items.map(() => filled[n++]) }));
}

function billFromDoc(doc: BillDocument): Bill {
	const { _id, ...rest } = doc;
	return {
		...rest,
		id: _id?.toString() || "",
	};
}

export type BillQuery = {
	page?: number;
	pageSize?: number;
	search?: string;
	startDate?: string;
	endDate?: string;
	customerPhone?: string;
};

export async function listBills(query?: BillQuery): Promise<PaginatedResponse<Bill>> {
	const db = await getDb();
	const collection = db.collection<BillDocument>("bills");

	const {
		page = 1,
		pageSize = 20,
		search,
		startDate,
		endDate,
		customerPhone,
	} = query || {};

	// Build filter
	const filter: Document = {};

	if (search) {
		const pattern = anyTermPattern(search);
		filter.$or = [
			{ billNumber: { $regex: pattern, $options: "i" } },
			{ customerName: { $regex: pattern, $options: "i" } },
			{ customerPhone: { $regex: pattern, $options: "i" } },
		];
	}

	if (startDate || endDate) {
		filter.billDate = {};
		if (startDate) filter.billDate.$gte = startDate;
		// billDate is "YYYY-MM-DD" (older bills may hold a full timestamp, "YYYY-MM-DDT…"). "~" sorts
		// after "T", so the whole end day is included for both kinds.
		if (endDate) filter.billDate.$lte = `${endDate}~`;
	}

	if (customerPhone) {
		filter.customerPhone = customerPhone;
	}

	// Count and fetch the page together: one round trip to the database instead of two.
	const { totalCount, totalPages, currentPage, docs } = await findPage(collection, filter, { createdAt: -1 }, page, pageSize);

	return {
		items: await withMrp(docs.map(billFromDoc)),
		totalCount,
		page: currentPage,
		pageSize,
		totalPages,
	};
}

// Keep backward compatibility
export async function listAllBills(): Promise<Bill[]> {
	const db = await getDb();
	const collection = db.collection<BillDocument>("bills");
	const docs = await collection.find({}).sort({ createdAt: -1 }).toArray();
	return docs.map(billFromDoc);
}

export async function getBillById(id: string): Promise<Bill | null> {
	const db = await getDb();
	const collection = db.collection<BillDocument>("bills");

	if (!ObjectId.isValid(id)) {
		return null;
	}

	const doc = await collection.findOne({ _id: new ObjectId(id) });
	return doc ? (await withMrp([billFromDoc(doc)]))[0] : null;
}

/** All bills of one shop (for the customer dashboard and khata), newest first. */
export async function listBillsByShop(shopId: string): Promise<Bill[]> {
	const db = await getDb();
	const docs = await db.collection<BillDocument>("bills").find({ shopId }).sort({ billDate: -1, createdAt: -1 }).toArray();
	return withMrp(docs.map(billFromDoc));
}

/** The bill made from each of these orders, if any: orderId → { id, billNumber }. */
export async function getBillsForOrders(orderIds: string[]): Promise<Map<string, { id: string; billNumber: string }>> {
	const map = new Map<string, { id: string; billNumber: string }>();
	if (orderIds.length === 0) return map;
	const db = await getDb();
	const docs = await db
		.collection<BillDocument>("bills")
		.find({ orderId: { $in: orderIds } }, { projection: { orderId: 1, billNumber: 1 } })
		.toArray();
	for (const d of docs) if (d.orderId) map.set(d.orderId, { id: d._id.toString(), billNumber: d.billNumber });
	return map;
}

export async function getBillByBillNumber(billNumber: string): Promise<Bill | null> {
	const db = await getDb();
	const collection = db.collection<BillDocument>("bills");
	const doc = await collection.findOne({ billNumber });
	return doc ? billFromDoc(doc) : null;
}

/** Units of each catalogue product on a bill, free units included (hand-typed items have no product and are skipped). */
function unitsByProduct(items: Pick<BillItem, "productId" | "qty" | "free">[] | undefined): Map<string, number> {
	const units = new Map<string, number>();
	for (const i of items ?? []) {
		const qty = lineUnits(i);
		if (i.productId && ObjectId.isValid(i.productId) && qty > 0) units.set(i.productId, (units.get(i.productId) ?? 0) + qty);
	}
	return units;
}

/** Stock change when a bill's items go from `before` to `after` (positive = units back in stock). */
function stockChange(before: Map<string, number>, after: Map<string, number>): Map<string, number> {
	const change = new Map<string, number>();
	for (const id of new Set([...before.keys(), ...after.keys()])) {
		const d = (before.get(id) ?? 0) - (after.get(id) ?? 0);
		if (d) change.set(id, d);
	}
	return change;
}

/** Runs the bill write and its stock change together: both are saved, or neither is. */
async function inTransaction<T>(fn: (db: Db, session: ClientSession) => Promise<T>): Promise<T> {
	const [db, client] = await Promise.all([getDb(), getMongoClient()]);
	const session = client.startSession();
	try {
		return await session.withTransaction(() => fn(db, session));
	} finally {
		await session.endSession();
	}
}

/** Saves a new bill and takes its catalogue items off stock. */
export async function createBill(bill: Omit<Bill, "id" | "createdAt" | "stockApplied">): Promise<Bill> {
	const newBill: BillDocument = {
		...bill,
		stockApplied: true,
		createdAt: new Date().toISOString(),
	};

	return inTransaction(async (db, session) => {
		const result = await db.collection<BillDocument>("bills").insertOne(newBill, { session });
		await adjustStock(stockChange(new Map(), unitsByProduct(bill.items)), session);
		return billFromDoc({ ...newBill, _id: result.insertedId });
	});
}

/** Updates a bill. When its items change, stock moves by the difference (for bills that took stock). */
export async function updateBill(id: string, updates: Partial<Omit<Bill, "id" | "createdAt" | "stockApplied">>): Promise<Bill | null> {
	if (!ObjectId.isValid(id)) {
		return null;
	}

	const set = { ...updates, updatedAt: new Date().toISOString() };
	return inTransaction(async (db, session) => {
		// The bill as it was, so the stock change is worked out from what was really stored.
		const before = await db.collection<BillDocument>("bills").findOneAndUpdate({ _id: new ObjectId(id) }, { $set: set }, { returnDocument: "before", session });
		if (!before) return null;

		const after: BillDocument = { ...before, ...set };
		if (before.stockApplied && updates.items) {
			await adjustStock(stockChange(unitsByProduct(before.items), unitsByProduct(updates.items)), session);
		}
		return billFromDoc(after);
	});
}

/** Deletes a bill and puts its items back in stock (for bills that took stock). */
export async function deleteBill(id: string): Promise<boolean> {
	if (!ObjectId.isValid(id)) {
		return false;
	}

	return inTransaction(async (db, session) => {
		const deleted = await db.collection<BillDocument>("bills").findOneAndDelete({ _id: new ObjectId(id) }, { session });
		if (!deleted) return false;
		if (deleted.stockApplied) await adjustStock(stockChange(unitsByProduct(deleted.items), new Map()), session);
		return true;
	});
}

export async function getBillsByDateRange(startDate: string, endDate: string): Promise<Bill[]> {
	const db = await getDb();
	const collection = db.collection<BillDocument>("bills");
	const docs = await collection
		.find({
			billDate: {
				$gte: startDate,
				$lte: endDate,
			},
		})
		.sort({ billDate: -1 })
		.toArray();
	return docs.map(billFromDoc);
}

export async function getBillsByCustomer(customerPhone: string): Promise<Bill[]> {
	const db = await getDb();
	const collection = db.collection<BillDocument>("bills");
	const docs = await collection
		.find({ customerPhone })
		.sort({ createdAt: -1 })
		.toArray();
	return docs.map(billFromDoc);
}

