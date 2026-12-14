/**
 * Creates the database indexes the app relies on. Safe to run more than once.
 * Run with: node --env-file=.env.local scripts/ensure-indexes.mjs
 *
 * - users.email unique      → two sign-ups with the same email can't both succeed
 * - bills.billNumber unique → two bills can never share a number, even if saved at the same moment
 * - otps.email              → fast code lookups
 * - bills.createdAt, orders.createdAt → fast "newest first" lists and dashboard
 * - bills.shopId, bills.orderId, orders.shopId, khata_entries.shopId, shops.userId → fast customer dashboard and khata
 */
import { MongoClient } from "mongodb";

const uri = process.env.MONGO_URI;
const dbName = process.env.MONGO_DB_NAME;
if (!uri || !dbName) {
	console.error("MONGO_URI and MONGO_DB_NAME must be set");
	process.exit(1);
}

const client = await MongoClient.connect(uri);
const db = client.db(dbName);
const specs = [
	["users", { email: 1 }, { unique: true, name: "email_unique" }],
	["bills", { billNumber: 1 }, { unique: true, name: "billNumber_unique" }],
	["bills", { createdAt: -1 }, { name: "createdAt_desc" }],
	["orders", { createdAt: -1 }, { name: "createdAt_desc" }],
	["otps", { email: 1, createdAt: -1 }, { name: "email_createdAt" }],
	["bills", { shopId: 1 }, { name: "shopId" }],
	["orders", { shopId: 1, createdAt: -1 }, { name: "shopId_createdAt" }],
	["bills", { orderId: 1 }, { name: "orderId", sparse: true }],
	["khata_entries", { shopId: 1, at: 1 }, { name: "shopId_at" }],
	["shops", { userId: 1 }, { name: "userId" }],
];
let failed = false;
for (const [col, keys, opts] of specs) {
	try {
		await db.collection(col).createIndex(keys, opts);
		console.log(`✓ ${col} ${JSON.stringify(keys)}${opts.unique ? " (unique)" : ""}`);
	} catch (e) {
		failed = true;
		console.error(`✗ ${col} ${JSON.stringify(keys)}: ${e.message}`);
	}
}
await client.close();
process.exit(failed ? 1 : 0);
