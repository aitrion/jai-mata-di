import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/mongodb";

/**
 * Debug endpoint to diagnose MongoDB connection issues on AWS Amplify
 * Visit: https://your-app.amplifyapp.com/api/debug-mongodb
 * 
 * This endpoint provides detailed diagnostic information without exposing sensitive data
 */
export async function GET() {
	try {
		// Check environment variables (without exposing values)
		const envCheck = {
			MONGO_URI_SET: !!process.env.MONGO_URI,
			MONGO_URI_LENGTH: process.env.MONGO_URI?.length || 0,
			MONGO_URI_STARTS_WITH: process.env.MONGO_URI?.substring(0, 14) || "NOT SET",
			MONGO_DB_NAME: process.env.MONGO_DB_NAME || "NOT SET",
			NODE_ENV: process.env.NODE_ENV || "NOT SET",
		};

		// Validate URI format
		const uri = process.env.MONGO_URI?.trim();
		let uriValidation = {
			hasUri: !!uri,
			isValidFormat: false,
			isSrv: false,
			endsWithSlash: false,
			hasCredentials: false,
		};

		if (uri) {
			uriValidation.isValidFormat = uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://");
			uriValidation.isSrv = uri.startsWith("mongodb+srv://");
			uriValidation.endsWithSlash = uri.endsWith("/");
			uriValidation.hasCredentials = uri.includes("@") && uri.split("@").length === 2;
		}

		// Try to connect
		let connectionResult = {
			success: false,
			error: null as any,
			databaseName: null as string | null,
			collections: [] as string[],
		};

		try {
			const db = await getDb();
			const collections = await db.listCollections().toArray();
			
			connectionResult.success = true;
			connectionResult.databaseName = db.databaseName;
			connectionResult.collections = collections.map((c) => c.name);
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : "Unknown error";
			const errorName = error instanceof Error ? error.name : "Error";
			const errorCode = (error as any)?.code;

			connectionResult.error = {
				name: errorName,
				message: errorMessage,
				code: errorCode,
				// Determine error type
				type: 
					errorMessage.includes("authentication") || errorMessage.includes("Authentication failed") || errorCode === 18
						? "AUTHENTICATION_FAILED"
						: errorMessage.includes("ENOTFOUND") || errorMessage.includes("getaddrinfo") || errorMessage.includes("ENODATA")
						? "NETWORK_ERROR"
						: errorMessage.includes("timeout") || errorMessage.includes("ETIMEDOUT") || errorName === "MongoServerSelectionError"
						? "TIMEOUT"
						: errorMessage.includes("ECONNREFUSED")
						? "CONNECTION_REFUSED"
						: errorMessage.includes("MONGO_URI") || errorMessage.includes("MONGO_DB_NAME")
						? "MISSING_ENV_VAR"
						: "UNKNOWN_ERROR",
			};
		}

		// Provide recommendations based on error type
		let recommendations: string[] = [];
		
		if (!envCheck.MONGO_URI_SET) {
			recommendations.push("❌ MONGO_URI environment variable is not set in AWS Amplify");
			recommendations.push("   → Go to AWS Amplify Console → App Settings → Environment variables");
			recommendations.push("   → Add MONGO_URI with your MongoDB Atlas connection string");
		} else if (!uriValidation.isValidFormat) {
			recommendations.push("❌ MONGO_URI format is invalid");
			recommendations.push("   → Must start with 'mongodb://' or 'mongodb+srv://'");
		} else if (!uriValidation.isSrv) {
			recommendations.push("⚠️ Using 'mongodb://' instead of 'mongodb+srv://'");
			recommendations.push("   → MongoDB Atlas requires 'mongodb+srv://' for cloud clusters");
		} else if (!uriValidation.endsWithSlash) {
			recommendations.push("⚠️ MONGO_URI should end with '/'");
			recommendations.push("   → Update connection string to end with '/'");
		} else if (!uriValidation.hasCredentials) {
			recommendations.push("⚠️ MONGO_URI appears to be missing credentials");
			recommendations.push("   → Format should be: mongodb+srv://username:password@cluster.mongodb.net/");
		}

		if (connectionResult.error) {
			const errorType = connectionResult.error.type;
			
			if (errorType === "AUTHENTICATION_FAILED") {
				recommendations.push("❌ MongoDB authentication failed");
				recommendations.push("   → Check username and password in MongoDB Atlas");
				recommendations.push("   → Verify credentials in AWS Amplify environment variables");
				recommendations.push("   → URL-encode special characters in password (@ → %40, : → %3A)");
			} else if (errorType === "NETWORK_ERROR" || errorType === "TIMEOUT" || errorType === "CONNECTION_REFUSED") {
				recommendations.push("❌ Cannot reach MongoDB Atlas server");
				recommendations.push("   → Go to MongoDB Atlas → Network Access");
				recommendations.push("   → Add IP Address: 0.0.0.0/0 (allows all IPs)");
				recommendations.push("   → Wait 1-2 minutes for changes to propagate");
				recommendations.push("   → Redeploy your Amplify app");
			} else if (errorType === "MISSING_ENV_VAR") {
				recommendations.push("❌ Missing required environment variable");
				recommendations.push("   → Check AWS Amplify environment variables");
				recommendations.push("   → Ensure MONGO_URI and MONGO_DB_NAME are set");
			}
		}

		return NextResponse.json({
			timestamp: new Date().toISOString(),
			environment: envCheck,
			uriValidation,
			connection: connectionResult,
			recommendations,
			status: connectionResult.success ? "SUCCESS" : "FAILED",
		});
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : "Unknown error";
		
		return NextResponse.json(
			{
				timestamp: new Date().toISOString(),
				status: "ERROR",
				error: {
					message: errorMessage,
					name: error instanceof Error ? error.name : "Error",
				},
				recommendations: [
					"❌ Unexpected error occurred",
					"   → Check AWS Amplify build logs for more details",
					"   → Verify environment variables are set correctly",
				],
			},
			{ status: 500 }
		);
	}
}

