"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Product, Shop } from "@/lib/types";
import BillPreview from "@/components/BillPreview";
import { motion } from "framer-motion";

interface BillItem {
	productId: string;
	productName: string;
	hsnCode: string;
	qty: number;
	rate: number;
	amount: number;
}

interface BillData {
	billNumber: string;
	billDate: string;
	customerName: string;
	customerAddress: string;
	customerPhone: string;
	customerGST?: string;
	items: BillItem[];
	subtotal: number;
	gstRate: number;
	gstAmount: number;
	total: number;
}

export default function BillGeneratorPage() {
	const router = useRouter();
	const [products, setProducts] = useState<Product[]>([]);
	const [shops, setShops] = useState<Shop[]>([]);
	const [selectedShop, setSelectedShop] = useState<string>("");
	const [selectedProduct, setSelectedProduct] = useState<string>("");
	const [billItems, setBillItems] = useState<BillItem[]>([]);
	const [billData, setBillData] = useState<BillData>({
		billNumber: "",
		billDate: new Date().toISOString().split("T")[0],
		customerName: "",
		customerAddress: "",
		customerPhone: "",
		customerGST: "",
		items: [],
		subtotal: 0,
		gstRate: 18,
		gstAmount: 0,
		total: 0,
	});
	const [showPreview, setShowPreview] = useState(false);

	useEffect(() => {
		fetchProducts();
		fetchShops();
		generateBillNumber();
	}, []);

	useEffect(() => {
		calculateTotals();
	}, [billItems, billData.gstRate]);

	const fetchProducts = async () => {
		try {
			const res = await fetch("/api/products");
			const data = await res.json();
			setProducts(data.items || data || []);
		} catch (error) {
			console.error("Failed to fetch products:", error);
		}
	};

	const fetchShops = async () => {
		try {
			const res = await fetch("/api/admin/shops");
			if (res.ok) {
				const data = await res.json();
				setShops(data.items || data || []);
			}
		} catch (error) {
			console.error("Failed to fetch shops:", error);
		}
	};

	const handleShopSelect = (shopId: string) => {
		const shop = shops.find((s) => s.id === shopId);
		if (shop) {
			setSelectedShop(shopId);
			setBillData({
				...billData,
				customerName: shop.name,
				customerAddress: shop.address,
				customerPhone: shop.phone,
				customerGST: shop.gst_number || "",
			});
		}
	};

	const generateBillNumber = () => {
		const date = new Date();
		const year = date.getFullYear();
		const month = String(date.getMonth() + 1).padStart(2, "0");
		const random = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
		setBillData((prev) => ({
			...prev,
			billNumber: `BILL-${year}${month}-${random}`,
		}));
	};

	const addItem = () => {
		if (!selectedProduct) return;

		const product = products.find((p) => p.id === selectedProduct);
		if (!product) return;

		const newItem: BillItem = {
			productId: product.id,
			productName: product.name,
			hsnCode: product.hsn_code || "N/A",
			qty: 1,
			rate: product.wholesale_price,
			amount: product.wholesale_price,
		};

		setBillItems([...billItems, newItem]);
		setSelectedProduct("");
	};

	const updateItem = (index: number, field: keyof BillItem, value: number | string) => {
		const updated = [...billItems];
		updated[index] = { ...updated[index], [field]: value };
		if (field === "qty" || field === "rate") {
			updated[index].amount = Number(updated[index].qty) * Number(updated[index].rate);
		}
		setBillItems(updated);
	};

	const removeItem = (index: number) => {
		setBillItems(billItems.filter((_, i) => i !== index));
	};

	const calculateTotals = () => {
		const subtotal = billItems.reduce((sum, item) => sum + item.amount, 0);
		const gstAmount = (subtotal * billData.gstRate) / 100;
		const total = subtotal + gstAmount;

		setBillData((prev) => ({
			...prev,
			items: billItems,
			subtotal,
			gstAmount,
			total,
		}));
	};

	const handlePreview = async () => {
		if (!billData.customerName || billItems.length === 0) {
			alert("Please fill customer details and add at least one item");
			return;
		}
		
		// Save bill to database
		try {
			const response = await fetch("/api/admin/bills", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					...billData,
					items: billItems,
				}),
			});

			if (!response.ok) {
				const error = await response.json();
				if (error.error?.includes("already exists")) {
					// Bill number exists, but still show preview
					console.warn("Bill number already exists, showing preview anyway");
				} else {
					throw new Error(error.error || "Failed to save bill");
				}
			}
		} catch (error) {
			console.error("Error saving bill:", error);
			// Still show preview even if save fails
		}
		
		setShowPreview(true);
	};

	const handlePrint = () => {
		window.print();
	};

	const handleDownloadPDF = () => {
		// Use browser's print to PDF functionality
		window.print();
	};

	const handleWhatsAppShare = () => {
		if (!billData.customerPhone) return;
		const phone = billData.customerPhone.replace(/[^0-9]/g, "");
		const message = encodeURIComponent(
			`Hello! Please find the invoice details:\n\n` +
			`Bill No: ${billData.billNumber}\n` +
			`Date: ${new Date(billData.billDate).toLocaleDateString("en-IN")}\n` +
			`Total Amount: ₹${billData.total.toFixed(2)}\n\n` +
			`Please print the bill from the preview and share it with us. Thank you!`
		);
		window.open(`https://wa.me/${phone}?text=${message}`, "_blank");
	};

	return (
		<div className="max-w-wrap container-px py-12">
			<div className="mb-8 flex items-center justify-between">
				<div className="flex items-center gap-4">
					<button
						onClick={() => router.back()}
						className="rounded-lg p-2 text-[--color-muted] transition-colors hover:bg-[--surface-2]"
						aria-label="Go back"
					>
						<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
							<path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
						</svg>
					</button>
					<div>
						<h1 className="heading-underline text-[--text-h1] font-semibold tracking-wide text-[--color-darktext]">Bill Generator</h1>
						<p className="mt-2 text-[--color-muted]">Create professional invoices with GST calculations.</p>
					</div>
				</div>
			</div>

			{!showPreview ? (
				<div className="grid gap-8 lg:grid-cols-3">
					{/* Form Section */}
					<div className="lg:col-span-2 space-y-6">
						{/* Bill Details */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.4, delay: 0.1 }}
							className="card p-6 shadow-xl-enhanced"
						>
							<div className="flex items-center gap-3 mb-6">
								<div className="p-2 bg-[--color-primary]/10 rounded-lg">
									<svg className="w-6 h-6 text-[--color-primary]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
									</svg>
								</div>
								<h2 className="font-bold text-xl text-black">Bill Details</h2>
							</div>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<label className="block text-sm font-semibold text-black mb-2 flex items-center gap-2">
										<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
										</svg>
										Bill Number
									</label>
									<input
										type="text"
										value={billData.billNumber}
										onChange={(e) => setBillData({ ...billData, billNumber: e.target.value })}
										className="w-full rounded-xl border-2 border-black bg-white px-4 py-3 text-black focus:outline-none focus:ring-4 focus:ring-black/20 transition-all hover:border-[--color-primary]/50"
									/>
								</div>
								<div>
									<label className="block text-sm font-semibold text-black mb-2 flex items-center gap-2">
										<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
										</svg>
										Bill Date
									</label>
									<input
										type="date"
										value={billData.billDate}
										onChange={(e) => setBillData({ ...billData, billDate: e.target.value })}
										className="w-full rounded-xl border-2 border-black bg-white px-4 py-3 text-black focus:outline-none focus:ring-4 focus:ring-black/20 transition-all hover:border-[--color-primary]/50"
									/>
								</div>
							</div>
						</motion.div>

						{/* Customer Details */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.4, delay: 0.2 }}
							className="card p-6 shadow-xl-enhanced"
						>
							<div className="flex items-center gap-3 mb-6">
								<div className="p-2 bg-[--color-primary]/10 rounded-lg">
									<svg className="w-6 h-6 text-[--color-primary]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
									</svg>
								</div>
								<h2 className="font-bold text-xl text-black">Customer Details</h2>
							</div>
							<div className="space-y-4">
								<div>
									<label className="block text-sm font-semibold text-black mb-2 flex items-center gap-2">
										<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
										</svg>
										Select Shop (Optional)
									</label>
									<select
										value={selectedShop}
										onChange={(e) => handleShopSelect(e.target.value)}
										className="w-full rounded-xl border-2 border-black bg-white px-4 py-3 text-black focus:outline-none focus:ring-4 focus:ring-black/20 transition-all hover:border-[--color-primary]/50"
									>
										<option value="">Select a shop to auto-fill details</option>
										{shops.map((shop) => (
											<option key={shop.id} value={shop.id}>
												{shop.name} - {shop.owner_name}
											</option>
										))}
									</select>
								</div>
								<div>
									<label className="block text-sm font-semibold text-black mb-2 flex items-center gap-2">
										Customer Name <span className="text-red-600">*</span>
									</label>
									<input
										type="text"
										value={billData.customerName}
										onChange={(e) => setBillData({ ...billData, customerName: e.target.value })}
										className="w-full rounded-xl border-2 border-black bg-white px-4 py-3 text-black focus:outline-none focus:ring-4 focus:ring-black/20 transition-all hover:border-[--color-primary]/50"
										required
										placeholder="Enter customer name"
									/>
								</div>
								<div>
									<label className="block text-sm font-semibold text-black mb-2 flex items-center gap-2">
										Address <span className="text-red-600">*</span>
									</label>
									<textarea
										value={billData.customerAddress}
										onChange={(e) => setBillData({ ...billData, customerAddress: e.target.value })}
										rows={3}
										className="w-full rounded-xl border-2 border-black bg-white px-4 py-3 text-black focus:outline-none focus:ring-4 focus:ring-black/20 resize-none transition-all hover:border-[--color-primary]/50"
										required
										placeholder="Enter customer address"
									/>
								</div>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div>
										<label className="block text-sm font-semibold text-black mb-2 flex items-center gap-2">
											<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
												<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
											</svg>
											Phone <span className="text-red-600">*</span>
										</label>
										<input
											type="tel"
											value={billData.customerPhone}
											onChange={(e) => setBillData({ ...billData, customerPhone: e.target.value })}
											className="w-full rounded-xl border-2 border-black bg-white px-4 py-3 text-black focus:outline-none focus:ring-4 focus:ring-black/20 transition-all hover:border-[--color-primary]/50"
											required
											placeholder="Enter phone number"
										/>
									</div>
									<div>
										<label className="block text-sm font-semibold text-black mb-2">GST Number (Optional)</label>
										<input
											type="text"
											value={billData.customerGST}
											onChange={(e) => setBillData({ ...billData, customerGST: e.target.value })}
											className="w-full rounded-xl border-2 border-black bg-white px-4 py-3 text-black focus:outline-none focus:ring-4 focus:ring-black/20 transition-all hover:border-[--color-primary]/50"
											placeholder="Enter GST number"
										/>
									</div>
								</div>
							</div>
						</motion.div>

						{/* Add Items */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.4, delay: 0.3 }}
							className="card p-6 shadow-xl-enhanced"
						>
							<div className="flex items-center gap-3 mb-6">
								<div className="p-2 bg-[--color-primary]/10 rounded-lg">
									<svg className="w-6 h-6 text-[--color-primary]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
									</svg>
								</div>
								<h2 className="font-bold text-xl text-black">Add Items</h2>
							</div>
							<div className="flex gap-3">
								<select
									value={selectedProduct}
									onChange={(e) => setSelectedProduct(e.target.value)}
									className="flex-1 rounded-xl border-2 border-black bg-white px-4 py-3 text-black focus:outline-none focus:ring-4 focus:ring-black/20 transition-all hover:border-[--color-primary]/50"
								>
									<option value="">Select Product</option>
									{products.map((product) => (
										<option key={product.id} value={product.id}>
											{product.name} - ₹{product.wholesale_price} ({product.pack_size})
										</option>
									))}
								</select>
								<button
									onClick={addItem}
									className="btn btn-primary px-8 shadow-glow-hover disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
									disabled={!selectedProduct}
								>
									<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
									</svg>
									Add Item
								</button>
							</div>
						</motion.div>

						{/* Items List */}
						{billItems.length > 0 && (
							<motion.div
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.4, delay: 0.4 }}
								className="card p-6 shadow-xl-enhanced"
							>
								<div className="flex items-center justify-between mb-6">
									<div className="flex items-center gap-3">
										<div className="p-2 bg-[--color-primary]/10 rounded-lg">
											<svg className="w-6 h-6 text-[--color-primary]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
												<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
											</svg>
										</div>
										<h2 className="font-bold text-xl text-black">Items ({billItems.length})</h2>
									</div>
								</div>
								<div className="space-y-3">
									{billItems.map((item, index) => (
										<motion.div
											key={index}
											initial={{ opacity: 0, x: -20 }}
											animate={{ opacity: 1, x: 0 }}
											transition={{ duration: 0.3, delay: index * 0.1 }}
											className="border-2 border-black rounded-xl p-4 bg-gradient-to-br from-white to-gray-50 hover:shadow-lg transition-all"
										>
											<div className="flex justify-between items-start mb-3">
												<div className="flex-1">
													<p className="font-bold text-lg text-black mb-1">{item.productName}</p>
													<p className="text-xs text-black/70 flex items-center gap-1">
														<svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
															<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
														</svg>
														HSN: {item.hsnCode}
													</p>
												</div>
												<button
													onClick={() => removeItem(index)}
													className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-all"
													aria-label="Remove item"
												>
													<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
														<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
													</svg>
												</button>
											</div>
											<div className="grid grid-cols-3 gap-3">
												<div>
													<label className="block text-xs font-semibold text-black mb-1">Quantity</label>
													<input
														type="number"
														min="1"
														value={item.qty}
														onChange={(e) => updateItem(index, "qty", Number(e.target.value))}
														className="w-full rounded-lg border-2 border-black bg-white px-3 py-2 text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-[--color-primary] transition-all"
													/>
												</div>
												<div>
													<label className="block text-xs font-semibold text-black mb-1">Rate (₹)</label>
													<input
														type="number"
														min="0"
														step="0.01"
														value={item.rate}
														onChange={(e) => updateItem(index, "rate", Number(e.target.value))}
														className="w-full rounded-lg border-2 border-black bg-white px-3 py-2 text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-[--color-primary] transition-all"
													/>
												</div>
												<div>
													<label className="block text-xs font-semibold text-black mb-1">Amount</label>
													<div className="w-full rounded-lg border-2 border-black bg-gradient-to-br from-[--color-primary]/10 to-[--color-primary]/5 px-3 py-2 text-sm font-bold text-black">
														₹{item.amount.toFixed(2)}
													</div>
												</div>
											</div>
										</motion.div>
									))}
								</div>
							</motion.div>
						)}

					</div>

					{/* Summary Sidebar */}
					<div className="lg:col-span-1 space-y-6">
						{/* GST & Totals */}
						{billItems.length > 0 && (
							<motion.div
								initial={{ opacity: 0, x: 20 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ duration: 0.4, delay: 0.3 }}
								className="card p-6 shadow-xl-enhanced sticky top-6"
							>
								<div className="flex items-center gap-3 mb-6">
									<div className="p-2 bg-gradient-to-br from-[--color-primary] to-[--color-primary-light] rounded-lg">
										<svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-5m-6 5v-5m6 5h-3m-3 0h3m-3-10h3m-3 0H9m0 0V7m0 10v-5" />
										</svg>
									</div>
									<h2 className="font-bold text-xl text-black">Tax & Totals</h2>
								</div>
								<div className="space-y-4">
									<div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
										<span className="text-black font-medium">Subtotal:</span>
										<span className="font-bold text-lg text-black">₹{billData.subtotal.toFixed(2)}</span>
									</div>
									<div>
										<label className="block text-sm font-semibold text-black mb-2 flex items-center gap-2">
											<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
												<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-5m-6 5v-5m6 5h-3m-3 0h3m-3-10h3m-3 0H9m0 0V7m0 10v-5" />
											</svg>
											GST Rate (%)
										</label>
										<input
											type="number"
											min="0"
											max="100"
											value={billData.gstRate}
											onChange={(e) => setBillData({ ...billData, gstRate: Number(e.target.value) })}
											className="w-full rounded-xl border-2 border-black bg-white px-4 py-3 text-black font-semibold focus:outline-none focus:ring-4 focus:ring-black/20 transition-all hover:border-[--color-primary]/50"
										/>
									</div>
									<div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
										<span className="text-black font-medium">GST Amount:</span>
										<span className="font-bold text-lg text-black">₹{billData.gstAmount.toFixed(2)}</span>
									</div>
									<div className="flex justify-between items-center pt-4 border-t-4 border-black bg-gradient-to-br from-[--color-primary]/10 to-[--color-primary-light]/10 p-4 rounded-xl">
										<span className="font-bold text-xl text-black">Total:</span>
										<span className="font-bold text-2xl text-[--color-primary]">₹{billData.total.toFixed(2)}</span>
									</div>
								</div>
							</motion.div>
						)}

						{/* Quick Stats */}
						<motion.div
							initial={{ opacity: 0, x: 20 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ duration: 0.4, delay: 0.4 }}
							className="card p-6 shadow-xl-enhanced"
						>
							<h3 className="font-bold text-lg text-black mb-4">Quick Stats</h3>
							<div className="space-y-3">
								<div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
									<span className="text-sm text-black/70">Items Added:</span>
									<span className="font-bold text-black">{billItems.length}</span>
								</div>
								<div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
									<span className="text-sm text-black/70">Customer:</span>
									<span className="font-semibold text-black">{billData.customerName || "Not set"}</span>
								</div>
							</div>
						</motion.div>

						{/* Actions */}
						<motion.div
							initial={{ opacity: 0, x: 20 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ duration: 0.4, delay: 0.5 }}
							className="sticky bottom-6"
						>
							<button
								onClick={handlePreview}
								className="btn btn-primary w-full shadow-glow-hover text-lg py-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
								disabled={!billData.customerName || billItems.length === 0}
							>
								<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
								</svg>
								Preview Bill
							</button>
						</motion.div>
					</div>
				</div>
			) : (
				<motion.div
					initial={{ opacity: 0, scale: 0.95 }}
					animate={{ opacity: 1, scale: 1 }}
					transition={{ duration: 0.3 }}
				>
					<div className="mb-6 flex flex-wrap gap-4">
						<button
							onClick={() => setShowPreview(false)}
							className="btn btn-outline flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
						>
							<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
							</svg>
							Back to Edit
						</button>
						<button
							onClick={handlePrint}
							className="btn btn-primary flex items-center gap-2 shadow-glow-hover"
						>
							<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
							</svg>
							Print / Save as PDF
						</button>
						<button
							onClick={handleWhatsAppShare}
							className="btn btn-primary flex items-center gap-2 shadow-glow-hover disabled:opacity-50 disabled:cursor-not-allowed"
							disabled={!billData.customerPhone}
						>
							<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
								<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
							</svg>
							Share via WhatsApp
						</button>
					</div>
					<BillPreview billData={billData} />
				</motion.div>
			)}
		</div>
	);
}

