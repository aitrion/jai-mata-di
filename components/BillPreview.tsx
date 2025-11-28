"use client";

import Image from "next/image";

// Function to convert number to words in Indian format
function numberToWords(amount: number): string {
	const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
	const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

	function convertHundreds(num: number): string {
		let result = "";
		if (num >= 100) {
			result += ones[Math.floor(num / 100)] + " Hundred ";
			num %= 100;
		}
		if (num >= 20) {
			result += tens[Math.floor(num / 10)] + " ";
			num %= 10;
		}
		if (num > 0) {
			result += ones[num] + " ";
		}
		return result.trim();
	}

	function convertNumber(num: number): string {
		if (num === 0) return "Zero";
		
		let result = "";
		const crores = Math.floor(num / 10000000);
		if (crores > 0) {
			result += convertHundreds(crores) + " Crore ";
		}
		num %= 10000000;

		const lakhs = Math.floor(num / 100000);
		if (lakhs > 0) {
			result += convertHundreds(lakhs) + " Lakh ";
		}
		num %= 100000;

		const thousands = Math.floor(num / 1000);
		if (thousands > 0) {
			result += convertHundreds(thousands) + " Thousand ";
		}
		num %= 1000;

		if (num > 0) {
			result += convertHundreds(num);
		}

		return result.trim();
	}

	const rupees = Math.floor(amount);
	const paise = Math.round((amount - rupees) * 100);

	let words = convertNumber(rupees);
	if (words) {
		words += " Rupees";
	}
	if (paise > 0) {
		if (words) words += " and ";
		words += convertNumber(paise) + " Paise";
	}
	if (!words) words = "Zero Rupees";

	return words + " Only";
}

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

interface BillPreviewProps {
	billData: BillData;
}

export default function BillPreview({ billData }: BillPreviewProps) {
	const companyDetails = {
		name: "Jai Mata Di Enterprises",
		proprietor: "Rani Kumari",
		gst: "10GZAPK5843L1ZB",
		address: "Katihar, Bihar (854104)",
		phone: "+91 87898 53926",
	};

	return (
		<div className="card p-8 bg-white print:p-4" id="bill-preview">
			{/* Header with Logo */}
			<div className="text-center mb-8 border-b-4 border-black pb-6 relative">
				<div className="flex items-center justify-center gap-4 mb-4">
					<Image
						src="/logo.png"
						alt="Jai Mata Di Enterprises Logo"
						width={80}
						height={80}
						className="rounded-full border-4 border-black"
					/>
				</div>
				<h1 className="text-3xl font-bold text-black mb-2">{companyDetails.name}</h1>
				<p className="text-sm text-black font-semibold">Proprietor: {companyDetails.proprietor}</p>
				<p className="text-sm text-black mt-1">GST: {companyDetails.gst} | Phone: {companyDetails.phone}</p>
				<p className="text-sm text-black mt-1">{companyDetails.address}</p>
			</div>

			{/* Bill Info */}
			<div className="grid grid-cols-2 gap-8 mb-8">
				<div className="text-left">
					<h2 className="text-2xl font-bold text-black mb-4">TAX INVOICE</h2>
					<div className="space-y-2">
						<p className="text-sm text-black"><strong>Bill No:</strong> {billData.billNumber}</p>
						<p className="text-sm text-black"><strong>Date:</strong> {new Date(billData.billDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</p>
					</div>
				</div>
				<div className="text-right">
					<h3 className="font-bold text-black mb-2">Bill To:</h3>
					<div className="text-sm text-black space-y-1">
						<p className="font-semibold">{billData.customerName}</p>
						<p>{billData.customerAddress}</p>
						<p>Phone: {billData.customerPhone}</p>
						{billData.customerGST && <p>GST: {billData.customerGST}</p>}
					</div>
				</div>
			</div>

			{/* Items Table */}
			<div className="mb-6">
				<table className="w-full border-collapse border-2 border-black">
					<thead>
						<tr className="bg-black text-white">
							<th className="border-2 border-black p-3 text-left font-bold">S.No</th>
							<th className="border-2 border-black p-3 text-left font-bold">Product Name</th>
							<th className="border-2 border-black p-3 text-left font-bold">HSN Code</th>
							<th className="border-2 border-black p-3 text-center font-bold">Qty</th>
							<th className="border-2 border-black p-3 text-right font-bold">Rate</th>
							<th className="border-2 border-black p-3 text-right font-bold">Amount</th>
						</tr>
					</thead>
					<tbody>
						{billData.items.map((item, index) => (
							<tr key={index} className="border-2 border-black">
								<td className="border-2 border-black p-3 text-black">{index + 1}</td>
								<td className="border-2 border-black p-3 text-black">{item.productName}</td>
								<td className="border-2 border-black p-3 text-black">{item.hsnCode}</td>
								<td className="border-2 border-black p-3 text-center text-black">{item.qty}</td>
								<td className="border-2 border-black p-3 text-right text-black">₹{item.rate.toFixed(2)}</td>
								<td className="border-2 border-black p-3 text-right text-black">₹{item.amount.toFixed(2)}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* Totals */}
			<div className="flex justify-end mb-8">
				<div className="w-80 space-y-2">
					<div className="flex justify-between text-black">
						<span>Subtotal:</span>
						<span>₹{billData.subtotal.toFixed(2)}</span>
					</div>
					<div className="flex justify-between text-black">
						<span>GST ({billData.gstRate}%):</span>
						<span>₹{billData.gstAmount.toFixed(2)}</span>
					</div>
					<div className="flex justify-between text-black pt-2 border-t-2 border-black font-bold text-lg">
						<span>Total:</span>
						<span>₹{billData.total.toFixed(2)}</span>
					</div>
					<div className="pt-3 border-t-2 border-black">
						<p className="text-sm text-black font-semibold">
							<strong>Amount in Words:</strong> {numberToWords(billData.total)}
						</p>
					</div>
				</div>
			</div>

			{/* Footer */}
			<div className="border-t-2 border-black pt-6 mt-8">
				<div className="grid grid-cols-2 gap-8 mb-6">
					<div>
						<p className="font-semibold text-black mb-2">Terms & Conditions:</p>
						<ul className="text-xs text-black space-y-1 list-disc list-inside">
							<li>Goods once sold will not be taken back</li>
							<li>Payment should be made within the due date</li>
							<li>Subject to Katihar jurisdiction</li>
						</ul>
					</div>
					<div className="text-right">
						<p className="font-semibold text-black mb-4">For {companyDetails.name}</p>
						<div className="border-t-2 border-black pt-2 inline-block">
							<p className="text-xs text-black">Authorized Signatory</p>
						</div>
					</div>
				</div>
				<div className="text-center text-sm text-black border-t-2 border-black pt-4">
					<p className="font-semibold mb-2">Thank you for your business!</p>
					<p>This is a computer-generated invoice.</p>
				</div>
			</div>
		</div>
	);
}

