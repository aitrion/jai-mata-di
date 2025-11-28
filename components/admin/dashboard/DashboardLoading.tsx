import StatCardSkeleton from "./StatCardSkeleton";

/**
 * Loading state component for dashboard
 */
export default function DashboardLoading() {
	return (
		<div className="space-y-6">
			<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
				{Array.from({ length: 4 }).map((_, i) => (
					<StatCardSkeleton key={i} />
				))}
			</div>
			<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
				{Array.from({ length: 4 }).map((_, i) => (
					<StatCardSkeleton key={i + 4} />
				))}
			</div>
		</div>
	);
}

