import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import mediaUpload from "../../utils/mediaUpload";

export default function EditMember() {
	const [isLoading, setIsLoading] = useState(false);
	const [isUpdating, setIsUpdating] = useState(false);
	const [expanded, setExpanded] = useState("basic");

	// Example states (replace with your actual ones)
	const [member, setMember] = useState({});
	const [memberId, setMemberId] = useState("");
	const [title, setTitle] = useState("");
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [memberType, setMemberType] = useState("");
	const [memberRole, setMemberRole] = useState("");
	const [address, setAddress] = useState("");
	const [mobile, setMobile] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const currentYear = new Date().getFullYear();
	const [periodInSchoolFrom, setPeriodInSchoolFrom] = useState(currentYear);
	const [periodInSchoolTo, setPeriodInSchoolTo] = useState(currentYear);
	const [invitedBy, setInvitedBy] = useState("");
	const [invitedByName, setInvitedByName] = useState("");
	const [invitedByMobile, setInvitedByMobile] = useState("");
	const [notes, setNotes] = useState("");
	const [existingImages, setExistingImages] = useState([]);
	const [image, setImage] = useState([]);
	const [imagePreviews, setImagePreviews] = useState([]);
	const [paymentSlip, setPaymentSlip] = useState(null);
	const [paymentSlipPreview, setPaymentSlipPreview] = useState("");

	const navigate = useNavigate();
	const location = useLocation();

	const token = localStorage.getItem("token");

    const user = JSON.parse(localStorage.getItem("user") || "null");

	useEffect(() => {
		const previews = image.map((file) => URL.createObjectURL(file));
		setImagePreviews(previews);
		return () => previews.forEach((preview) => URL.revokeObjectURL(preview));
	}, [image]);

	useEffect(() => {
		let previewUrl;
		let cancelled = false;
		setPaymentSlipPreview("");
		if (paymentSlip) {
			previewUrl = URL.createObjectURL(paymentSlip);
			setPaymentSlipPreview(previewUrl);
		} else if (member.memberId && member.paymentSlip) {
			axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/member/${member.memberId}/payment-slip`, {
				headers: { Authorization: `Bearer ${token}` },
				responseType: "blob",
			}).then((response) => {
				if (!cancelled) {
					previewUrl = URL.createObjectURL(response.data);
					setPaymentSlipPreview(previewUrl);
				}
			}).catch(() => {});
		}
		return () => {
			cancelled = true;
			if (previewUrl) URL.revokeObjectURL(previewUrl);
		};
	}, [paymentSlip, member.memberId, member.paymentSlip, token]);

    // if (!user) navigate("/control");
    // if (user.memberRole !== 'secretary') navigate("/control");

    const searchCustomer = async (id) => {
        if (!id || id === "0") return;

        setIsLoading(true);
        try {
            // Fetch applicant details
            const res = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/member/${id}`
            );
            if (res.data) {
                setMember(res.data);
				setMemberId(res.data.memberId || "");
				setTitle(res.data.title || "");
				setFirstName(res.data.firstName || "");
				setLastName(res.data.lastName || "");
				setMemberType(res.data.memberType || "");
				setMemberRole(res.data.memberRole || "");
				setAddress(Array.isArray(res.data.address) ? res.data.address.join(", ") : res.data.address || "");
				setNotes(res.data.notes || "");
				setMobile(res.data.mobile || "");
				setPhone(res.data.phone || "");
				setEmail(res.data.email || "");
				setPeriodInSchoolFrom(res.data.periodInSchoolFrom || "");
				setPeriodInSchoolTo(res.data.periodInSchoolTo || "");
				setInvitedBy(res.data.invitedBy || "");
				setInvitedByName(res.data.invitedByName || "");
				setInvitedByMobile(res.data.invitedByMobile || "");
				setExistingImages(Array.isArray(res.data.image) ? res.data.image : []);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Invalid Member ID");
        } finally {
            setIsLoading(false);
        }
    };

	useEffect(() => {
	if (location.state) {
		const data = location.state;
		setMember(data);
		setMemberId(data.memberId || "");
		setTitle(data.title || "");
		setFirstName(data.firstName || "");
		setLastName(data.lastName || "");
		setMemberType(data.memberType || "");
		setMemberRole(data.memberRole || "");
		setAddress(Array.isArray(data.address) ? data.address.join(", ") : data.address || "");
		setNotes(data.notes || "");
		setMobile(data.mobile || "");
		setPhone(data.phone || "");
		setEmail(data.email || "");
		setPeriodInSchoolFrom(data.periodInSchoolFrom || "");
		setPeriodInSchoolTo(data.periodInSchoolTo || "");
		setInvitedBy(data.invitedBy || "");
		setInvitedByName(data.invitedByName || "");
		setInvitedByMobile(data.invitedByMobile || "");
		setExistingImages(Array.isArray(data.image) ? data.image : []);
	}
	}, [location.state]);



	async function updateProduct() {
		setIsUpdating(true);

		// Validate basic fields
		if (!firstName || !lastName || !mobile || !memberType || !memberRole) {
			toast.error("Please fill in all required fields");
			setIsUpdating(false);
			return;
		}
		if (periodInSchoolFrom && periodInSchoolTo && Number(periodInSchoolFrom) > Number(periodInSchoolTo)) {
			toast.error("School period end year must be after the start year");
			setIsUpdating(false);
			return;
		}
		if (memberType === "life" && member.memberType !== "life" && !member.paymentSlip && !paymentSlip) {
			toast.error("Upload the payment slip before changing this member to life membership");
			setIsUpdating(false);
			return;
		}
		// validate member role
		const validRoles = ['member',
							'president',
							'secretary',
							'treasurer',
							'coordinating-secretary',
							'vice-president',
							'assistant-secretary',
							'assistant-treasurer',
							'committee-member',
							'internal-auditor'
							];
		if (!validRoles.includes(memberRole)) {
			toast.error("Please select a valid member role");
			setIsUpdating(false);
			return;
		}
		if (memberRole === 'member' ||
			memberRole === 'president' ||
			memberRole === 'secretary' ||
			memberRole === 'treasurer' ||
			memberRole === 'vice-president' ||
			memberRole === 'assistant-secretary' ||
			memberRole === 'assistant-treasurer' ||
			memberRole === 'coordinating-secretary' ||
			memberRole === 'committee-member' ||
			memberRole === 'internal-auditor'
		) {
			const response = await axios.get(
				`${import.meta.env.VITE_BACKEND_URL}/api/member/`

			);
			const presidentCount = response.data.filter(
				(cust) => cust.memberRole === 'president' && cust.memberId !== memberId
				).length;
			const secretaryCount = response.data.filter(
				(cust) => cust.memberRole === 'secretary' && cust.memberId !== memberId
				).length;
			const treasurerCount = response.data.filter(
				(cust) => cust.memberRole === 'treasurer' && cust.memberId !== memberId
				).length;
			const vicePresidentCount = response.data.filter(
				(cust) => cust.memberRole === 'vice-president' && cust.memberId !== memberId
				).length;
			const assistantSecretaryCount = response.data.filter(
				(cust) => cust.memberRole === 'assistant-secretary' && cust.memberId !== memberId
				).length;
			const assistantTreasurerCount = response.data.filter(
				(cust) => cust.memberRole === 'assistant-treasurer' && cust.memberId !== memberId
				).length;
			const activityCoordinatorCount = response.data.filter(
				(cust) => cust.memberRole === 'activity-coordinator' && cust.memberId !== memberId
				).length;
			const committeeMemberCount = response.data.filter(
				(cust) => cust.memberRole === 'committee-member' && cust.memberId !== memberId
				).length;
			const internalAuditorCount = response.data.filter(
				(cust) => cust.memberRole === 'internal-auditor' && cust.memberId !== memberId
				).length;

			if (memberRole === 'president' && presidentCount >= 1) {
				toast.error("Please ensure only one President exists. Please delete the existing President first.");
				setIsUpdating(false);
				return;
			}
			if (memberRole === 'secretary' && secretaryCount >= 1) {
				toast.error("Please ensure only one Secretary exists. Please delete the existing Secretary first.");
				setIsUpdating(false);
				return;
			}
			if (memberRole === 'treasurer' && treasurerCount >= 1) {
				toast.error("Please ensure only one Treasurer exists. Please delete the existing Treasurer first.");
				setIsUpdating(false);
				return;
			}
			if (memberRole === 'vice-president' && vicePresidentCount >= 1) {
				toast.error("Please ensure only one Vice President exists. Please delete the existing Vice President first.");
				setIsUpdating(false);
				return;
			}
			if (memberRole === 'assistant-secretary' && assistantSecretaryCount >= 1) {
				toast.error("Please ensure only one Assistant Secretary exists. Please delete the existing Assistant Secretary first.");
				setIsUpdating(false);
				return;
			}
			if (memberRole === 'assistant-treasurer' && assistantTreasurerCount >= 1) {
				toast.error("Please ensure only one Assistant Treasurer exists. Please delete the existing Assistant Treasurer first.");
				setIsUpdating(false);
				return;
			}
			if (memberRole === 'activity-coordinator' && activityCoordinatorCount >= 1) {
				toast.error("Please ensure only one Activity Coordinator exists. Please delete the existing Activity Coordinator first.");
				setIsUpdating(false);
				return;
			}
			if (memberRole === 'committee-member' && committeeMemberCount >= 10) {
				toast.error("Please ensure only ten (10) Committee Members exists. Please delete the existing Committee Member first.");
				setIsUpdating(false);
				return;
			}
			if (memberRole === 'internal-auditor' && internalAuditorCount >= 1) {
				toast.error("Please ensure only one Internal Auditor exists. Please delete the existing Internal Auditor first.");
				setIsUpdating(false);
				return;
			}
		}

		try {
			let uploadedNewImages = [];

			// Upload new images if selected
			if (image.length > 0) {
			const uploadPromises = image.map((img) => mediaUpload(img));
			uploadedNewImages = await Promise.all(uploadPromises);
			}
			const updatedMember = {
				memberId,
				title,
				firstName,
				lastName,
				memberType,
				memberRole,
				address: address
					? address.split(",").map(n => n.trim()).filter(Boolean)  // remove empty strings
					: undefined,
				periodInSchoolFrom: periodInSchoolFrom ? Number(periodInSchoolFrom) : undefined,
				periodInSchoolTo: periodInSchoolTo ? Number(periodInSchoolTo) : undefined,
				invitedBy,
				invitedByName: invitedByName.trim() || undefined,
				invitedByMobile: invitedByMobile.trim() || undefined,
				requestedMemberType: memberType === "life" ? "life" : member.requestedMemberType,
				membershipFeeAmount: memberType === "life" ? 1000 : member.membershipFeeAmount,
				applicationStatus: memberType === "life" && member.applicationStatus !== "pending" ? "approved" : member.applicationStatus,
				paymentSlip: member.paymentSlip || undefined,
				notes: notes || undefined,
				image: [...existingImages, ...uploadedNewImages].length > 0
					? [...existingImages, ...uploadedNewImages]
					: [],
				mobile: mobile || undefined,
				phone: phone || undefined,
				email: email?.trim() || undefined,
			};

			const formData = new FormData();
			Object.entries(updatedMember).forEach(([key, value]) => {
				if (value === undefined || value === null) return;
				if (key === "image" && Array.isArray(value)) value.forEach((url) => formData.append("image", url));
				else if (Array.isArray(value)) formData.append(key, value.join(", "));
				else formData.append(key, String(value));
			});
			if (paymentSlip) formData.append("paymentSlip", paymentSlip);
			await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/member/${memberId}`, formData, {
				headers: { Authorization: `Bearer ${token}` },
			});

			toast.success("Member updated successfully");
			navigate(-1);
		} catch (error) {
			console.error(error);
			toast.error(error?.response?.data?.message || "Update failed");
		} finally {
			setIsUpdating(false);
		}
	}

	return (
		<div className="min-h-screen w-full bg-slate-50 px-3 py-4 sm:px-5 sm:py-6 lg:px-8 lg:py-8">
		<div className="mx-auto flex w-full max-w-7xl flex-col gap-5 sm:gap-6">
			{/* Header Section */}
			<div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-5 text-white shadow-xl shadow-slate-900/10 sm:p-7 lg:p-8">
				<div className="pointer-events-none absolute -right-12 -top-20 -z-10 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />
				<div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
				<div>
					<p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">Member management</p>
					<h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Edit member profile</h1>
					<p className="mt-2 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">Update member details, membership information, and profile images.</p>
					{memberId && <p className="mt-4 inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-slate-100">Selected member · {memberId}</p>}
				</div>

				<div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:justify-end">
					<button
					onClick={async () => {
						setIsUpdating(true);
						await updateProduct();
						setIsUpdating(false);
					}}
					disabled={isUpdating}
					className={`flex min-h-11 flex-1 items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold shadow-md transition focus:outline-none focus:ring-4 focus:ring-white/20 sm:flex-none ${
						isUpdating
						? "cursor-not-allowed bg-slate-500 text-white"
						: "bg-cyan-400 text-slate-950 hover:bg-cyan-300"
					}`}
					>
					{isUpdating ? "Updating..." : "Update Member"}
					</button>

					<button
					type="button"
					onClick={() => navigate(-1)}
					className="flex min-h-11 flex-1 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:flex-none"
					>
					Cancel
					</button>
				</div>
			</div>
			</div>

			{member.applicationStatus && (
				<div className={`rounded-2xl border p-4 sm:px-5 ${member.applicationStatus === "pending" ? "border-amber-200 bg-amber-50" : "border-indigo-100 bg-indigo-50"}`}>
					<p className="text-sm font-bold capitalize text-slate-800">Application status · {member.applicationStatus}</p>
					<p className="mt-1 text-sm text-slate-600">Requested membership: {member.requestedMemberType === "life" ? "Life membership" : member.requestedMemberType || "Not specified"}{member.membershipFeeAmount ? ` · Rs. ${Number(member.membershipFeeAmount).toLocaleString("en-LK")}/-` : ""}</p>
				</div>
			)}

			{/* Form Container */}
			<div className="w-full rounded-3xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 lg:p-6">
				{/* Two-column → stack on mobile */}
				<div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-6">
					{/* Left Column */}
					<div className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 lg:col-span-7">
						<div className="border-b border-slate-100 pb-4">
							<h2 className="text-base font-bold text-slate-900 sm:text-lg">Personal & contact details</h2>
							<p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">Keep the member’s identity and contact information up to date.</p>
						</div>
						{/* Member ID */}
						<div className="flex flex-col sm:flex-row gap-3">
							<div className="w-full sm:max-w-40">
								<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
									Member ID
								</label>
								<input
									type="text"
									className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-center text-sm font-semibold tracking-wider text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
									placeholder="0000"
									maxLength={4}
									value={memberId}
									onChange={async (e) => {
										const value = e.target.value;
										setMemberId(value);
										if (value.length === 4) {
										await searchCustomer(value);
										}
									}}
								/>
							</div>
						</div>

						<div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
							<div className="w-full sm:col-span-2">
								<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
									Title
								</label>
								<select
									value={title}
									onChange={(e) => setTitle(e.target.value)}
									className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
								>
									<option value="Mr.">Mr.</option>
									<option value="Mrs.">Mrs.</option>
									<option value="Miss.">Miss.</option>
									<option value="Ms.">Ms.</option>
									<option value="Dr.">Dr.</option>
									<option value="Prof.">Prof.</option>
								</select>
							</div>

							<div className="w-full sm:col-span-5">
								<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
									First Name
								</label>
								<input
									type="text"
									value={firstName}
									onChange={(e) => setFirstName(e.target.value)}
									className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
									placeholder="e.g. Sunil"
								/>
							</div>

							<div className="w-full sm:col-span-5">
								<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
									Last Name
								</label>
								<input
									type="text"
									value={lastName}
									onChange={(e) => setLastName(e.target.value)}
									className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
									placeholder="e.g. Gunawardena"
								/>
							</div>
						</div>

						{/* Address */}
						<div>
							<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
								Address
							</label>
							<input
								type="text"
								value={address}
								onChange={(e) => setAddress(e.target.value)}
								className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
								placeholder="e.g. 45/B, Colombo Road, Galle"
							/>
						</div>

						{/* Contact Section */}
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
							<div className="w-full">
								<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
									Mobile
								</label>
								<input
									type="text"
									value={mobile}
									onChange={(e) => setMobile(e.target.value)}
									className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
								/>
							</div>
							<div className="w-full">
								<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
									Phone
								</label>
								<input
									type="text"
									value={phone}
									onChange={(e) => setPhone(e.target.value)}
									className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
								/>
							</div>
							<div className="w-full sm:col-span-2 lg:col-span-1">
								<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
									Email
								</label>
								<input
									type="email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
								/>
							</div>
						</div>

						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
							<div className="w-full">
								<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
									Period In School
								</label>
								<input
									type="number"
									min="1900"
									max={new Date().getFullYear()}
									value={periodInSchoolFrom}
									onChange={(e) => setPeriodInSchoolFrom(e.target.value ? Number(e.target.value) : "")}
									className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
								/>
							</div>
							<div className="w-full">
								<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
									Up To
								</label>
								<input
									type="number"
									min="1900"
									max={new Date().getFullYear()}
									value={periodInSchoolTo}
									onChange={(e) => setPeriodInSchoolTo(e.target.value ? Number(e.target.value) : "")}
									className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
								/>

							</div>
			<div className="w-full">
				<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Invitee name (optional)</label>
				<input type="text" value={invitedByName} onChange={(e) => setInvitedByName(e.target.value)} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50" />
			</div>
			<div className="w-full">
				<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Invitee mobile (optional)</label>
				<input type="tel" value={invitedByMobile} onChange={(e) => setInvitedByMobile(e.target.value)} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50" />
			</div>
						</div>

						<div className="border-t border-slate-100 pt-5">
							<h3 className="text-sm font-bold text-slate-900">Membership</h3>
							<p className="mt-1 text-xs leading-5 text-slate-500">Choose the member’s category and current role.</p>
						</div>
						{/* Member Type ,  Member Role */}
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
							<div className="w-full">
								<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
									Member Type
								</label>
								<select
									value={memberType}
									 onChange={(e) => { setMemberType(e.target.value); if (e.target.value !== "life") setPaymentSlip(null); }}
									className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
								>
									<option value="ordinary">Ordinary Member</option>
									<option value="life">Life Member</option>
									<option value="associate">Associate Member</option>
									<option value="honorary">Honorary Member</option>
									<option value="overseas">Overseas Member</option>
								</select>
							</div>

							<div className="w-full">
								<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
									Member Role
								</label>
								<select
									value={memberRole}
									onChange={(e) => setMemberRole(e.target.value)}
									className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
								>
									<option value="member">Member</option>
									<option value="president">President</option>
									<option value="secretary">Secretary</option>
									<option value="treasurer">Treasurer</option>
									<option value="coordinating-secretary">Coordinating Secretary</option>
									<option value="vice-president">Vice President</option>
									<option value="assistant-secretary">Assistant Secretary</option>
									<option value="assistant-treasurer">Assistant Treasurer</option>
									<option value="committee-member">Committee Member</option>
									<option value="internal-auditor">Internal Auditor</option>
								</select>
							</div>
						</div>
						{memberType === "life" && <section className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-4 sm:p-5">
							<p className="text-sm font-bold text-amber-900">Life membership fee: Rs. 1,000/-</p>
			<p className="mt-1 text-sm text-slate-700">Deposit or transfer the fee to this account.</p>
			<dl className="mt-3 grid gap-2 rounded-lg bg-white p-3 text-xs sm:grid-cols-2">
				<div><dt className="text-slate-500">Account name</dt><dd className="font-semibold">Tholangamuwa Central PS Colombo Group</dd></div>
				<div><dt className="text-slate-500">Account number</dt><dd className="font-semibold">174-100110013005</dd></div>
				<div><dt className="text-slate-500">Bank</dt><dd className="font-semibold">People&apos;s Bank</dd></div>
				<div><dt className="text-slate-500">Branch</dt><dd className="font-semibold">Nugegoda</dd></div>
			</dl>
							<p className="mt-2 text-xs text-slate-600">{member.paymentSlip ? "A payment slip is stored for this member. Upload a replacement if needed." : "No payment slip is stored for this member."}</p>
							<label className="mt-3 block text-sm font-semibold text-slate-700">Replace/add deposit slip (JPG, PNG, WebP; max 5 MB)
								<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
									const file = event.target.files?.[0];
									if (!file) return;
									if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
										toast.error("Choose a JPG, PNG, or WebP image up to 5 MB");
										event.target.value = "";
										return;
									}
									setPaymentSlip(file);
								}} className="mt-2 block w-full cursor-pointer rounded-xl border border-amber-200 bg-white p-3 text-sm text-amber-900 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-amber-800" />
							</label>
							{paymentSlipPreview && <a href={paymentSlipPreview} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-amber-900 underline">Preview payment slip</a>}
						</section>}
					</div>

					{/* Right Column */}
					<div className="min-w-0 space-y-4 lg:col-span-5">
						{/* Description */}
						<div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
							<h2 className="text-base font-bold text-slate-900">Additional information</h2>
							<p className="mb-4 mt-1 text-xs leading-5 text-slate-500 sm:text-sm">Add a note to the member record, if needed.</p>
							<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
							Description
							</label>
							<textarea
								rows="6"
								value={notes}
								onChange={(e) => setNotes(e.target.value)}
								className="min-h-32 w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
								placeholder="Additional notes about the member..."
							></textarea>
						</div>

						{/* Image Upload */}
						<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
							<h2 className="text-base font-bold text-slate-900">Profile images</h2>
							<p className="mb-4 mt-1 text-xs leading-5 text-slate-500 sm:text-sm">Remove old images or add new ones to this member’s profile.</p>
							<div className="grid max-h-72 min-h-28 w-full grid-cols-2 gap-3 overflow-y-auto rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 sm:grid-cols-3">
								{existingImages.length === 0 && image.length === 0 && <div className="col-span-full flex min-h-20 items-center justify-center text-center text-xs text-slate-400">No profile images added yet</div>}
								{/* Existing */}
								{existingImages.map((imgUrl, index) => (
									<div key={`existing-${index}`} className="group relative aspect-square overflow-hidden rounded-xl bg-slate-100">
										<img src={imgUrl} alt="Member profile" className="h-full w-full object-cover" />
										<button
											type="button"
											onClick={() =>
											setExistingImages(existingImages.filter((_, i) => i !== index))
											}
											className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-slate-950/70 text-xs text-white transition hover:bg-rose-600"
										>
											✕
										</button>
									</div>
								))}
								{/* New */}
								{image.map((file, index) => (
									<div key={`new-${index}`} className="group relative aspect-square overflow-hidden rounded-xl bg-slate-100">
										<img
													src={imagePreviews[index] || ""}
											alt=""
													className="h-full w-full object-cover"
										/>
										<button
											type="button"
											onClick={() =>
											setImage(image.filter((_, i) => i !== index))
											}
											className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-slate-950/70 text-xs text-white transition hover:bg-rose-600"
										>
											✕
										</button>
									</div>
								))}
							</div>
							<div className="mt-4">
								<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
									Add New Images (optional)
								</label>
								<input
									type="file"
									multiple
									onChange={(e) => {
										const files = Array.from(e.target.files);
										setImage((prev) => [...prev, ...files]);
									}}
									className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-200"
								/>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
		</div>
	);
}
