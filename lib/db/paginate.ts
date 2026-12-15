import type { Collection, Document, Filter, Sort } from "mongodb";

/**
 * One page of a collection plus the total count, fetched together in a single round trip instead
 * of count-then-fetch. The server is far from the database (every trip costs ~0.2 s), so this
 * matters. Only a page past the end (an old link) costs a second fetch, for the last page.
 */
export async function findPage<T extends Document>(collection: Collection<T>, filter: Filter<T>, sort: Sort, page: number, pageSize: number) {
	const wanted = Math.max(1, page);
	const fetchPage = (p: number) => collection.find(filter).sort(sort).skip((p - 1) * pageSize).limit(pageSize).toArray();

	const [totalCount, docs] = await Promise.all([collection.countDocuments(filter), fetchPage(wanted)]);
	const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
	const currentPage = Math.min(wanted, totalPages);

	return { totalCount, totalPages, currentPage, docs: currentPage === wanted ? docs : await fetchPage(currentPage) };
}
