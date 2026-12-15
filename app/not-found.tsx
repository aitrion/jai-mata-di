import Link from "next/link";
import { T } from "@/components/i18n/T";

export const metadata = { title: "Page not found" };

/** Shown for any address that doesn't exist (replaces Next.js's plain English 404). */
export default function NotFound() {
	return (
		<div className="min-h-[70vh] flex items-center justify-center bg-(--background) p-4">
			<div className="max-w-md w-full card p-8 text-center">
				<div className="text-6xl mb-4">🔍</div>
				<h1 className="text-2xl font-bold text-(--color-darktext) mb-4">
					<T en="Page not found" hi="यह पेज नहीं मिला" />
				</h1>
				<p className="text-(--color-muted) mb-6 leading-relaxed">
					<T
						en="The page you are looking for doesn't exist or has moved. You can find our medicines in the shop."
						hi="आप जो पेज ढूँढ रहे हैं वह मौजूद नहीं है या हट गया है। हमारी दवाइयाँ उत्पाद पेज पर देखें।"
					/>
				</p>
				<div className="flex flex-wrap justify-center gap-3">
					<Link href="/" className="btn btn-primary">
						<T en="Go Home" hi="होम पर जाएँ" />
					</Link>
					<Link href="/shop" className="btn btn-outline">
						<T en="Browse products" hi="उत्पाद देखें" />
					</Link>
				</div>
			</div>
		</div>
	);
}
