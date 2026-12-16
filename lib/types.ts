export type Product = {
	id: string;
	name: string;
	brand: string;
	manufacturer: string;
	pack_size: string;
	mrp: number;
	wholesale_price: number;
	min_order_qty: number;
	sku: string;
	hsn_code: string;
	description: string;
	images: string[];
	categories: string[];
	manufacturing_date?: string; // ISO date string
	expiry_date?: string; // ISO date string
	createdAt: string;
	updatedAt: string;
	stock: number;
};

export type Shop = {
	id: string;
	name: string;
	owner_name: string;
	phone: string;
	address: string;
	gst_number?: string;
	userId?: string; // Link to user account
	email?: string; // User email for contact
	joinedAt: string;
	updatedAt?: string;
};

export type OrderItem = {
	productId: string;
	qty: number;
	price: number;
};

export type Order = {
	id: string;
	shopId: string;
	items: OrderItem[];
	total: number;
	status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
	createdAt: string;
	updatedAt?: string;
};

export type PaginatedResponse<T> = {
	items: T[];
	totalCount: number;
	page: number;
	pageSize: number;
	totalPages: number;
};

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
	createdBy?: string;
	shopId?: string;
	orderId?: string;
	/** Items were taken off stock when saved (deleting the bill puts them back). */
	stockApplied?: boolean;
};


