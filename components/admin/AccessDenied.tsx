import Link from "next/link";

/**
 * Reusable access denied component
 * Displays when user doesn't have required permissions
 */
export default function AccessDenied() {
	return (
		<div className="max-w-wrap container-px py-12">
			<h1 className="text-(length:--text-h1) font-semibold text-(--color-darktext)">Access denied</h1>
			<p className="mt-2 text-(--color-muted)">You must be an admin to view this page.</p>
			<div className="mt-4">
				<Link href="/account" className="btn btn-primary">
					Go to Account
				</Link>
			</div>
		</div>
	);
}

