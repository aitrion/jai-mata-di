type Props = {
	search?: string;
	category?: string;
	sort?: string;
};

export default function FilterBar({ search, category, sort }: Props) {
	return (
		<form className="mt-6 sm:mt-8 grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_180px_180px_auto]">
			<input
				name="search"
				defaultValue={search}
				placeholder="Search products, brands..."
				className="w-full rounded-lg border border-[--border-light] bg-white px-4 py-3 text-sm sm:text-base text-[--color-darktext] placeholder:text-[--color-muted] outline-none focus:border-[--color-primary] focus:ring-2 focus:ring-[--color-primary]/10 transition-all shadow-sm"
			/>
			<select 
				name="category" 
				defaultValue={category ?? ""} 
				className="w-full rounded-lg border border-[--border-light] bg-white px-4 py-3 text-sm sm:text-base text-[--color-darktext] outline-none focus:border-[--color-primary] focus:ring-2 focus:ring-[--color-primary]/10 transition-all shadow-sm cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22currentColor%22 stroke-width=%222%22%3E%3Cpath d=%22M6 9l6 6 6-6%22/%3E%3C/svg%3E')] bg-[length:20px] bg-[right_12px_center] bg-no-repeat pr-10"
			>
				<option value="">All Categories</option>
				<option>Antibiotic</option>
				<option>Analgesic</option>
				<option>Antacid</option>
				<option>Antihistamine</option>
				<option>Vitamin</option>
				<option>Diabetic Care</option>
				<option>Cardiac Care</option>
				<option>Dermatology</option>
			</select>
			<select 
				name="sort" 
				defaultValue={sort ?? "relevance"} 
				className="w-full rounded-lg border border-[--border-light] bg-white px-4 py-3 text-sm sm:text-base text-[--color-darktext] outline-none focus:border-[--color-primary] focus:ring-2 focus:ring-[--color-primary]/10 transition-all shadow-sm cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22currentColor%22 stroke-width=%222%22%3E%3Cpath d=%22M6 9l6 6 6-6%22/%3E%3C/svg%3E')] bg-[length:20px] bg-[right_12px_center] bg-no-repeat pr-10"
			>
				<option value="relevance">Relevance</option>
				<option value="price_asc">Price: Low to High</option>
				<option value="price_desc">Price: High to Low</option>
				<option value="newest">Newest</option>
			</select>
			<button type="submit" className="btn btn-primary w-full sm:w-auto px-4 sm:px-6 justify-center">
				<svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
				</svg>
				<span className="hidden sm:inline">Filter</span>
				<span className="sm:hidden">Search</span>
			</button>
		</form>
	);
}


