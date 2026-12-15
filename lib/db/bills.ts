import { ObjectId, type Document } from "mongodb";
import { getDb } from "./mongodb";
import { anyTermPattern } from "../utils/regex";
import { getMrpByIds } from "./products";
import { PaginatedResponse } from "../types";

export type BillItem = {
	productId: string;
	productName: string;
	hsnCode: string;
	mrp?: number;
	qty: number;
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

	// Get total count
	const totalCount = await collection.countDocuments(filter);

	// Calculate pagination
	const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
	const currentPage = Math.min(Math.max(1, page), totalPages);
	const skip = (currentPage - 1) * pageSize;

	// Fetch bills
	const cursor = collection.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize);
	const docs = await cursor.toArray();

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

export async function createBill(bill: Omit<Bill, "id" | "createdAt">): Promise<Bill> {
	const db = await getDb();
	const collection = db.collection<BillDocument>("bills");

	const newBill: BillDocument = {
		...bill,
		createdAt: new Date().toISOString(),
	};

	const result = await collection.insertOne(newBill);
	return billFromDoc({ ...newBill, _id: result.insertedId });
}

export async function updateBill(id: string, updates: Partial<Omit<Bill, "id" | "createdAt">>): Promise<Bill | null> {
	const db = await getDb();
	const collection = db.collection<BillDocument>("bills");

	if (!ObjectId.isValid(id)) {
		return null;
	}

	const result = await collection.findOneAndUpdate(
		{ _id: new ObjectId(id) },
		{ $set: { ...updates, updatedAt: new Date().toISOString() } },
		{ returnDocument: "after" }
	);

	return result ? billFromDoc(result) : null;
}

export async function deleteBill(id: string): Promise<boolean> {
	const db = await getDb();
	const collection = db.collection<BillDocument>("bills");

	if (!ObjectId.isValid(id)) {
		return false;
	}

	const result = await collection.deleteOne({ _id: new ObjectId(id) });
	return result.deletedCount > 0;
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

