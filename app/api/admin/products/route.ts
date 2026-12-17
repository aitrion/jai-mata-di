import { NextRequest, NextResponse } from "next/server";
import { listProducts, createProduct, getStockStats, findProductByName, duplicateNameError, type ProductQuery } from "@/lib/db/products";
import { STOCK_FILTERS, type StockFilter } from "@/lib/stock";
import { requireAdmin } from "../_guard";
import { Product } from "@/lib/types";
import { month, num, str } from "@/lib/validate";

const SORTS = ["relevance", "price_asc", "price_desc", "newest"] as const;

export async function GET(req: NextRequest) {
	try {
	const guard = await requireAdmin();
	if (guard) return guard;
	const { searchParams } = new URL(req.url);
	// ?stats=1: just the Inventory counts (total, low, out, value), worked out in the database.
	if (searchParams.get("stats") === "1") return Response.json(await getStockStats());
	// ?checkName=…: is this name already used? (the product form asks while the name is typed)
	const checkName = searchParams.get("checkName");
	if (checkName !== null) {
		const match = await findProductByName(checkName, searchParams.get("excludeId") || undefined);
		return Response.json({ exists: !!match, name: match?.name ?? null });
	}
	const page = Number(searchParams.get("page") || "1");
		const pageSize = Math.min(Math.max(Number(searchParams.get("pageSize")) || 50, 1), 10000);
	const search = searchParams.get("search") || undefined;
	const category = searchParams.get("category") || undefined;
	const sortParam = searchParams.get("sort");
	const sort: ProductQuery["sort"] = SORTS.includes(sortParam as never) ? (sortParam as ProductQuery["sort"]) : "relevance";
		const stockParam = searchParams.get("stock");
		const stock = STOCK_FILTERS.includes(stockParam as StockFilter) ? (stockParam as StockFilter) : undefined;
		const data = await listProducts({ page, pageSize, search, category, stock, sort });
	// ?lite=1 drops images/description (images are base64 and can be megabytes each);
	// used by pickers such as the bill generator that only need name, price and stock.
	if (searchParams.get("lite") === "1") {
		return Response.json({
			...data,
			items: data.items.map((p) => ({ ...p, images: [], description: "" })),
		});
	}
	return Response.json(data);
	} catch (error) {
		console.error("Error fetching products:", error);
		return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
	}
}

export async function POST(req: NextRequest) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const body = await req.json();
		const {
			name,
			brand,
			manufacturer,
			pack_size,
			mrp,
			wholesale_price,
			min_order_qty,
			sku,
			hsn_code,
			licence_no,
			batch_no,
			description,
			images,
			categories,
			stock,
		} = body;

		// Validate: required text, real non-negative numbers, wholesale price not above MRP.
		const mrpN = num(mrp, { min: 0 });
		const priceN = num(wholesale_price, { min: 0 });
		const stockN = num(stock, { min: 0, integer: true });
		const moqN = min_order_qty === undefined || min_order_qty === "" ? 1 : num(min_order_qty, { min: 1, integer: true });
		const nameS = str(name, { max: 200 });
		const brandS = str(brand, { max: 120 });
		const makerS = str(manufacturer, { max: 120 });
		if (!nameS || !brandS || !makerS || mrpN === null || priceN === null || stockN === null) {
			return NextResponse.json({ error: "Name, brand, manufacturer, MRP, wholesale price and stock are required (numbers can't be negative)." }, { status: 400 });
		}
		if (moqN === null) return NextResponse.json({ error: "Minimum order quantity must be a whole number of 1 or more." }, { status: 400 });
		if (priceN > mrpN) return NextResponse.json({ error: "Wholesale price can't be more than MRP." }, { status: 400 });

		const mfg = month(body.manufacturing_date);
		const exp = month(body.expiry_date);
		if (mfg === null || exp === null) return NextResponse.json({ error: "Manufacturing and expiry dates must be a month and year (MM/YYYY)." }, { status: 400 });
		if (mfg && exp && exp < mfg) return NextResponse.json({ error: "Expiry can't be before the manufacturing month." }, { status: 400 });

		// One product per name: also stops a second copy when Save is pressed twice.
		const taken = await findProductByName(nameS);
		if (taken) return NextResponse.json({ error: duplicateNameError(taken.name) }, { status: 409 });

		const product: Omit<Product, "id" | "createdAt" | "updatedAt"> = {
			name: nameS,
			brand: brandS,
			manufacturer: makerS,
			pack_size: String(pack_size ?? "").trim(),
			mrp: mrpN,
			wholesale_price: priceN,
			min_order_qty: moqN,
			sku: String(sku ?? "").trim(),
			hsn_code: String(hsn_code ?? "").trim(),
			licence_no: String(licence_no ?? "").trim(),
			batch_no: String(batch_no ?? "").trim(),
			description: String(description ?? ""),
			images: Array.isArray(images) ? images.filter((i: unknown) => typeof i === "string") : [],
			categories: Array.isArray(categories) ? categories.filter((c: unknown) => typeof c === "string" && c.trim()).map((c: string) => c.trim()) : [],
			stock: stockN,
			manufacturing_date: mfg || undefined,
			expiry_date: exp || undefined,
		};

		const newProduct = await createProduct(product);
		return NextResponse.json(newProduct, { status: 201 });
	} catch (error) {
		console.error("Error creating product:", error);
		return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
	}
}
