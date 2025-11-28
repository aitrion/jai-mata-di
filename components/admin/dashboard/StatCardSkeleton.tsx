/**
 * Loading skeleton component for dashboard stat cards
 */
export default function StatCardSkeleton() {
	return (
		<div className="card p-6 border-2 border-black animate-pulse">
			<div className="flex items-center justify-between mb-4">
				<div className="h-4 w-24 bg-gray-200 rounded"></div>
				<div className="h-5 w-5 bg-gray-200 rounded"></div>
			</div>
			<div className="h-8 w-32 bg-gray-200 rounded mb-2"></div>
			<div className="h-3 w-20 bg-gray-200 rounded"></div>
		</div>
	);
}

