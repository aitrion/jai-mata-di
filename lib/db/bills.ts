import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";
import { PaginatedResponse } from "../types";

export type BillItem = {
	productId: string;
	productName: string;
	hsnCode: string;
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
	total: number;
	createdAt: string;
	createdBy?: string; // userId of admin who created the bill
};

interface BillDocument extends Omit<Bill, "id"> {
	_id?: ObjectId;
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
	const filter: any = {};

	if (search) {
		const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
		filter.$or = [
			{ billNumber: { $regex: terms.join("|"), $options: "i" } },
			{ customerName: { $regex: terms.join("|"), $options: "i" } },
			{ customerPhone: { $regex: terms.join("|"), $options: "i" } },
		];
	}

	if (startDate || endDate) {
		filter.billDate = {};
		if (startDate) filter.billDate.$gte = startDate;
		if (endDate) filter.billDate.$lte = endDate;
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
		items: docs.map(billFromDoc),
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
	return doc ? billFromDoc(doc) : null;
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
		{ $set: updates },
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

