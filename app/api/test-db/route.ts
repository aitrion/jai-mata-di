import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/mongodb";

/**
 * Test endpoint to verify MongoDB connection in production
 * Visit: https://jmd.aitrion.in/api/test-db
 */
export async function GET() {
	try {
		// Check environment variables
		const envCheck = {
			MONGO_URI: !!process.env.MONGO_URI,
			MONGO_DB_NAME: process.env.MONGO_DB_NAME || "NOT SET",
			MONGO_URI_LENGTH: process.env.MONGO_URI?.length || 0,
		};

		// Try to connect
		const db = await getDb();
		const collections = await db.listCollections().toArray();

		return NextResponse.json({
			success: true,
			message: "MongoDB connected successfully",
			environment: {
				...envCheck,
				nodeEnv: process.env.NODE_ENV,
			},
			database: {
				name: db.databaseName,
				collections: collections.map((c) => c.name),
				collectionCount: collections.length,
			},
			timestamp: new Date().toISOString(),
		});
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : "Unknown error";
		const errorName = error instanceof Error ? error.name : "Error";

		return NextResponse.json(
			{
				success: false,
				error: {
					name: errorName,
					message: errorMessage,
					// Don't expose sensitive info
					sanitized: errorMessage.includes("mongodb://") || errorMessage.includes("mongodb+srv://")
						? "Connection string detected in error (sanitized)"
						: errorMessage,
				},
				environment: {
					MONGO_URI: !!process.env.MONGO_URI,
					MONGO_DB_NAME: process.env.MONGO_DB_NAME || "NOT SET",
					nodeEnv: process.env.NODE_ENV,
				},
				timestamp: new Date().toISOString(),
			},
			{ status: 500 }
		);
	}
}

