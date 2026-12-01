import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import mediaUpload from "../../utils/mediaUpload";

export default function AddCustomerBySecratary() {

    const navigate = useNavigate();
	const [title, setTitle] = useState("Mr.");
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [address, setAddress] = useState("");
	const [memberType, setMemberType] = useState("ordinary");
	const [memberRole, setMemberRole] = useState("member");
	const [notes, setNotes] = useState("");
	const [image, setImage] = useState([]);     // empty by default
	const [mobile, setMobile] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const currentYear = new Date().getFullYear();
	const [periodInSchoolFrom, setPeriodInSchoolFrom] = useState(currentYear);
	const [periodInSchoolTo, setPeriodInSchoolTo] = useState(currentYear);
	const [invitedByName, setInvitedByName] = useState("");
	const [invitedByMobile, setInvitedByMobile] = useState("");
	const [paymentSlip, setPaymentSlip] = useState(null);
	const [slipPreview, setSlipPreview] = useState("");
	const [imagePreviews, setImagePreviews] = useState([]);
	const [isAdding, setIsAdding] = useState(false);

	useEffect(() => {
		if (!paymentSlip) {
			setSlipPreview("");
			return undefined;
		}
		const preview = URL.createObjectURL(paymentSlip);
		setSlipPreview(preview);
		return () => URL.revokeObjectURL(preview);
	}, [paymentSlip]);

	useEffect(() => {
		const previews = image.map((file) => URL.createObjectURL(file));
		setImagePreviews(previews);
		return () => previews.forEach((preview) => URL.revokeObjectURL(preview));
	}, [image]);

	const handleAddProduct = async () => {
		const token = localStorage.getItem("token");
		if (!token) {
			toast.error("Please log in first.");
			setIsAdding(false);
			return;
		}

		// Required validation
		if (!firstName || !lastName || !mobile || !memberType || !memberRole) {
			toast.error("Please fill in first name, last name, mobile number, member type and member role");
			setIsAdding(false);
			return;
		}
		if (memberType === "life" && !paymentSlip) {
			toast.error("Upload the payment slip to add a life member");
			setIsAdding(false);
			return;
		}
		if (periodInSchoolFrom && periodInSchoolTo && Number(periodInSchoolFrom) > Number(periodInSchoolTo)) {
			toast.error("School period end year must be after the start year");
			setIsAdding(false);
			return;
		}

		try {
			// Upload only if images exist
			let uploadedImages = [];
			if (image.length > 0) {
				uploadedImages = await Promise.all(image.map(img => mediaUpload(img)));
			}

			const newMember = {
				title,
				firstName,
				lastName,
				memberType,
				memberRole,
				address: address ? address.split(",").map(n => n.trim()).filter(Boolean) : [], 
				notes: notes || "",
				image: uploadedImages,
				mobile,
				phone: phone || null,
				periodInSchoolFrom: periodInSchoolFrom ? Number(periodInSchoolFrom) : undefined,
				periodInSchoolTo: periodInSchoolTo ? Number(periodInSchoolTo) : undefined,
				invitedByName: invitedByName.trim() || undefined,
				invitedByMobile: invitedByMobile.trim() || undefined,
				requestedMemberType: memberType === "life" ? "life" : undefined,
				membershipFeeAmount: memberType === "life" ? 1000 : undefined,
				applicationStatus: memberType === "life" ? "approved" : undefined,
			};
			if (email) newMember.email = email.trim();  // only include if non-empty

			const formData = new FormData();
			Object.entries(newMember).forEach(([key, value]) => {
				if (value === undefined || value === null) return;
				if (key === "image" && Array.isArray(value)) value.forEach((url) => formData.append("image", url));
				else if (Array.isArray(value)) formData.append(key, value.join(", "));
				else formData.append(key, String(value));
			});
			if (paymentSlip) formData.append("paymentSlip", paymentSlip);

			await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/member`, formData, {
				headers: { Authorization: `Bearer ${token}` },
			});

			toast.success("Member added successfully!");
			navigate(-1);

		} catch (err) {
			toast.error(err?.response?.data?.message || "Something went wrong");
		} finally {
			setIsAdding(false);
		}
	};

	return (
		<div className="w-full h-full flex flex-col p-4">
			
			{/* Header */}
			<div className="flex flex-col md:flex-row justify-between md:items-center mb-4 gap-4">
				<div>
					<h1 className="text-lg md:text-xl font-semibold text-gray-800">👤➕ Add New Member By Secretary</h1>
					<p className="text-sm text-gray-500">Fill the member details to add it</p>
				</div>

				<div className="flex justify-end gap-3">
					<button
						disabled={isAdding}
						onClick={async () => { setIsAdding(true); await handleAddProduct(); }}
						className={`px-4 md:px-6 py-2 rounded-lg text-sm font-medium shadow-md text-white ${
							isAdding ? "bg-gray-500" : "bg-green-600 hover:bg-green-700"
						}`}
					>
						{isAdding ? "Adding..." : "Add Member"}
					</button>

					<Link to="/control" className="bg-red-500 hover:bg-red-600 text-white px-6 md:px-8 py-2 rounded-md text-sm font-medium shadow">
						Cancel
					</Link>
				</div>
			</div>

			{/* Form */}
			<div className="w-full h-full p-4 md:px-10 md:py-6 shadow rounded-xl border border-gray-200 flex flex-col">
				<div className="flex flex-col lg:flex-row justify-between gap-8">

					{/* Left Section */}
					<div className="w-full lg:w-1/2 space-y-4">

						{/* Member ID */}
						<div className="w-full flex flex-col sm:flex-row sm:items-end gap-3">
							<p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">Member ID will be assigned automatically after saving.</p>
						</div>

						{/* Name + Title */}
						<div className="w-full flex flex-col sm:flex-row gap-3">
							<div className="w-full sm:w-[12%]">
								<label className="text-sm font-medium">Title</label>
								<select value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm">
									<option>Mr.</option><option>Mrs.</option><option>Miss.</option><option>Ms.</option><option>Dr.</option><option>Prof.</option>
								</select>
							</div>

							<div className="w-full sm:w-1/2">
								<label className="text-sm font-medium">First Name</label>
								<input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
							</div>

							<div className="w-full sm:w-1/2">
								<label className="text-sm font-medium">Last Name</label>
								<input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
							</div>
						</div>

						{/* Address */}
						<div>
							<label className="text-sm font-medium">Address (comma-separated)</label>
							<input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
						</div>

						{/* Mobile / Phone / Email */}
						<div className="flex flex-col sm:flex-row justify-between gap-3">
							<div className="w-full sm:w-[20%]">
								<label className="block text-sm font-medium text-gray-700 mb-1">
									Mobile
								</label>
								<input 
									type="text" 
									value={mobile} 
									onChange={(e) => setMobile(e.target.value)} 
									placeholder="Mobile" 
									className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
								/>
							</div>
							<div className="w-full sm:w-[20%]">
								<label className="block text-sm font-medium text-gray-700 mb-1">
									Phone
								</label>
								<input 
									type="text" 
									value={phone} onChange={(e) => setPhone(e.target.value)} 
									placeholder="Phone" 
									className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
								/>
							</div>
							<div className="w-full sm:w-[50%]">
								<label className="block text-sm font-medium text-gray-700 mb-1">
									Email
								</label>
								<input 
									type="email" 
									value={email} 
									onChange={(e) => setEmail(e.target.value)} 
									placeholder="Email" 
									className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
								/>
							</div>
						</div>

						<div className="flex flex-col sm:flex-row justify-between gap-3">
							<div className="w-full sm:w-[20%]">
								<label className="block text-sm font-medium text-gray-700 mb-1">
									Period In School
								</label>
								<input
									type="number"
									min="1900"
									max={new Date().getFullYear()}
									value={periodInSchoolFrom}
									onChange={(e) => setPeriodInSchoolFrom(Number(e.target.value))}
									className="w-full p-2 text-sm border border-gray-300 rounded-lg"
								/>

							</div>		
							<div className="w-full sm:w-[20%]">
								<label className="block text-sm font-medium text-gray-700 mb-1">
									Up To
								</label>
								<input
									type="number"
									min="1900"
									max={new Date().getFullYear()}
									value={periodInSchoolTo}
									onChange={(e) => setPeriodInSchoolTo(Number(e.target.value))}
									className="w-full p-2 text-sm border border-gray-300 rounded-lg"
								/>

							</div>		
			<div className="w-full sm:w-[35%]">
				<label className="block text-sm font-medium text-gray-700 mb-1">Invitee name (optional)</label>
				<input type="text" value={invitedByName} onChange={(e) => setInvitedByName(e.target.value)} className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
			</div>
			<div className="w-full sm:w-[30%]">
				<label className="block text-sm font-medium text-gray-700 mb-1">Invitee mobile (optional)</label>
				<input type="tel" value={invitedByMobile} onChange={(e) => setInvitedByMobile(e.target.value)} className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
			</div>
						</div>
						{/* Member Type & Role */}
						<div className="w-full flex flex-col sm:flex-row gap-3">
							<div className="w-full sm:w-1/2">
								<label className="text-sm font-medium">Member Type</label>
								<select value={memberType} onChange={(e) => { setMemberType(e.target.value); if (e.target.value !== "life") setPaymentSlip(null); }} className="w-full p-2 border border-gray-300 rounded-lg text-sm">
									<option value="ordinary">Ordinary</option>
									<option value="life">Life</option>
									<option value="associate">Associate</option>
									<option value="honorary">Honorary</option>
									<option value="overseas">Overseas</option>
								</select>
							</div>

							<div className="w-full sm:w-1/2">
								<label className="text-sm font-medium">Member Role</label>
								<select value={memberRole} onChange={(e) => setMemberRole(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm">
									<option value="member">Member</option>
									{/* <option value="president">President</option>
									<option value="secretary">Secretary</option>
									<option value="treasurer">Treasurer</option>
									<option value="vice-president">Vice-President</option>
									<option value="assistant-secretary">Assistant Secretary</option>
									<option value="assistant-treasurer">Assistant Treasurer</option>
									<option value="activity-coordinator">Activity Coordinator</option>
									<option value="committee-member">Committee Member</option>
									<option value="internal-auditor">Internal Auditor</option> */}
								</select>
							</div>
						</div>
						{memberType === "life" && <section className="rounded-xl border border-amber-200 bg-amber-50 p-4">
							<p className="text-sm font-bold text-amber-900">Life membership fee: Rs. 1,000/-</p>
							<p className="mt-1 text-sm text-slate-700">Deposit or transfer the fee to this account, then attach the slip.</p>
							<dl className="mt-3 grid gap-2 rounded-lg bg-white p-3 text-xs sm:grid-cols-2">
								<div><dt className="text-slate-500">Account name</dt><dd className="font-semibold">Tholangamuwa Central PS Colombo Group</dd></div>
								<div><dt className="text-slate-500">Account number</dt><dd className="font-semibold">174-100110013005</dd></div>
								<div><dt className="text-slate-500">Bank</dt><dd className="font-semibold">People&apos;s Bank</dd></div>
								<div><dt className="text-slate-500">Branch</dt><dd className="font-semibold">Nugegoda</dd></div>
							</dl>
							<label className="mt-4 block text-sm font-semibold text-slate-700">Deposit slip image (JPG, PNG, WebP; max 5 MB)
								<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
									const file = event.target.files?.[0];
									if (!file) return;
									if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
										toast.error("Choose a JPG, PNG, or WebP image up to 5 MB");
										event.target.value = "";
										return;
									}
									setPaymentSlip(file);
								}} className="mt-2 block w-full text-sm" />
							</label>
							{slipPreview && paymentSlip && <div className="mt-3 flex items-center gap-3"><img src={slipPreview} alt="Selected deposit slip" className="h-20 w-28 rounded-lg object-cover" /><span className="min-w-0 flex-1 truncate text-sm text-slate-700">{paymentSlip.name}</span><button type="button" onClick={() => setPaymentSlip(null)} className="text-sm font-semibold text-rose-600">Remove</button></div>}
						</section>}
					</div>

					{/* Right Section */}
					<div className="w-full lg:w-[45%] space-y-6">

						{/* Notes */}
						<div>
							<label className="text-sm font-medium">Description</label>
							<textarea rows="6" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
						</div>

						{/* Preview Selected Images */}
						<div>
							<p className="text-sm font-medium">Selected Images</p>
							<div className="w-full h-35 overflow-y-auto border border-gray-300 rounded-lg p-2">
								{image.length > 0 &&
									<div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
										{image.map((file, idx) => (
											<div key={idx} className="relative group border border-gray-300 rounded-lg">
												<img src={imagePreviews[idx] || ""} alt="" className="w-30 h-30 rounded-lg object-cover" />
												<button type="button" onClick={() => setImage(image.filter((_, i) => i !== idx))} className="absolute top-1 right-4 bg-black text-white text-xs rounded px-1">✕</button>
											</div>
										))}
									</div>
								}
							</div>
						</div>

						{/* Upload */}
						<div>
							<label className="text-sm font-medium">Upload Images</label>
							<input type="file" multiple onChange={(e) => setImage([...e.target.files])} className="w-full text-sm text-blue-600 cursor-pointer" />
						</div>

					</div>
				</div>
			</div>

		</div>
	);
}
