import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import { FcGoogle } from "react-icons/fc";

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

export default function RegisterPage() {
  const [title, setTitle] = useState("Mr.");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [schoolFrom, setSchoolFrom] = useState("");
  const [schoolTo, setSchoolTo] = useState("");
  const [inviteeName, setInviteeName] = useState("");
  const [inviteeMobile, setInviteeMobile] = useState("");
  const [paymentSlip, setPaymentSlip] = useState(null);
  const [slipPreview, setSlipPreview] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    if (!paymentSlip) {
      setSlipPreview("");
      return undefined;
    }
    const objectUrl = URL.createObjectURL(paymentSlip);
    setSlipPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [paymentSlip]);

  const handlePaymentSlipChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Choose a JPG, PNG, or WebP image");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Payment slip image must be 5 MB or smaller");
      event.target.value = "";
      return;
    }
    setPaymentSlip(file);
  };

  const handleRegister = async () => {
    if (!firstName.trim() || !lastName.trim() || !mobile.trim() || !email.trim() || !password || !confirmPassword) {
      toast.error("Please complete your name, mobile, email, and password");
      return;
    }
    if (!paymentSlip) {
      toast.error("Please upload your deposit slip image");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (schoolFrom && schoolTo && Number(schoolFrom) > Number(schoolTo)) {
      toast.error("School period end year must be after the start year");
      return;
    }

    const newMember = {
      title,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      address: address.trim() ? [address.trim()] : undefined,
      password,
      invitedByName: inviteeName.trim() || undefined,
      invitedByMobile: inviteeMobile.trim() || undefined,
      memberType: "guest",
      memberRole: "guest",
      periodInSchoolFrom: schoolFrom ? Number(schoolFrom) : undefined,
      periodInSchoolTo: schoolTo ? Number(schoolTo) : undefined,
    };

    try {
      setIsRegistering(true);
      const formData = new FormData();
      Object.entries(newMember).forEach(([key, value]) => {
        if (value !== undefined) formData.append(key, Array.isArray(value) ? value.join(", ") : String(value));
      });
      formData.append("registrationSource", "public");
      formData.append("paymentSlip", paymentSlip);
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/member`, formData);
      toast.success(response.data.message || "Your application was received and is under review.");
      if (response.data.applicantEmailSent === false) toast.error("Application received, but the confirmation email could not be sent.");
      if (response.data.officerEmailSent === false) toast.error("Application received, but the Secretary/Treasurer notification could not be sent.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setIsRegistering(false);
    }
  };

  const googleRegister = useGoogleLogin({
    onSuccess: async (response) => {
      if (!mobile.trim() || !firstName.trim() || !lastName.trim() || !email.trim() || !paymentSlip) {
        toast.error("Complete your name, mobile, email, and deposit slip before Google registration");
        return;
      }
      try {
        setIsRegistering(true);
        const formData = new FormData();
        [
          ["accessToken", response.access_token], ["registrationSource", "public"],
          ["title", title], ["firstName", firstName.trim()], ["lastName", lastName.trim()],
          ["mobile", mobile.trim()], ["email", email.trim()], ["address", address.trim()],
          ["periodInSchoolFrom", schoolFrom], ["periodInSchoolTo", schoolTo],
          ["invitedByName", inviteeName.trim()], ["invitedByMobile", inviteeMobile.trim()],
        ].forEach(([key, value]) => { if (value) formData.append(key, value); });
        formData.append("paymentSlip", paymentSlip);
        const result = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/user/create-google-user`, formData);
        toast.success(result.data.message || "Life membership application received");
        if (result.data.applicantEmailSent === false) toast.error("Application received, but the confirmation email could not be sent.");
        if (result.data.officerEmailSent === false) toast.error("Application received, but the Secretary/Treasurer notification could not be sent.");
        navigate("/login");
      } catch (err) {
        toast.error(err.response?.data?.message || "Google registration failed");
      } finally {
        setIsRegistering(false);
      }
    },
    onError: () => toast.error("Google registration failed"),
  });

  const submitGoogleRegistration = () => {
    if (!mobile.trim() || !firstName.trim() || !lastName.trim() || !email.trim() || !paymentSlip) {
      toast.error("Complete your name, mobile, email, and deposit slip before Google registration");
      return;
    }
    googleRegister();
  };

  return (
    <main className="min-h-screen w-full bg-slate-100 px-4 py-10 sm:px-6">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-slate-300/50 lg:grid-cols-[0.8fr_1.2fr]">
        <aside className="relative flex min-h-56 flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-700 p-8 text-white sm:p-10 lg:min-h-full">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[36px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-violet-400/20 blur-2xl" />
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-indigo-200">Tholangamuwa Central College · Colombo Group</p>
            <h1 className="mt-8 text-3xl font-bold leading-tight sm:text-4xl">Stay connected to your school community.</h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-indigo-100">Join the Colombo Group and reconnect with fellow past students.</p>
          </div>
          <p className="relative mt-10 text-xs text-indigo-200">A community built on shared memories and lasting connections.</p>
        </aside>

        <section className="p-6 sm:p-10">
          <div className="mb-8">
            <p className="text-sm font-semibold text-indigo-600">MEMBERSHIP</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">New member registration</h2>
            <p className="mt-2 text-sm text-slate-500">Complete your details to join. Fields marked <span className="text-rose-600">*</span> are required.</p>
          </div>

          <section className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-5" aria-labelledby="membership-payment-title">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">Life membership fee</p>
                <h3 id="membership-payment-title" className="mt-1 text-2xl font-extrabold text-slate-900">Rs. 1,000/-</h3>
                <p className="mt-1 text-sm text-slate-600">Deposit, transfer, or pay to the account below, then attach an image of your slip.</p>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">Application reviewed after submission</span>
            </div>
            <dl className="mt-4 grid gap-3 rounded-xl bg-white p-4 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-slate-500">Account name</dt><dd className="mt-0.5 font-semibold text-slate-800">Tholangamuwa Central PS Colombo Group</dd></div>
              <div><dt className="text-xs text-slate-500">Account number</dt><dd className="mt-0.5 font-semibold text-slate-800">174-100110013005</dd></div>
              <div><dt className="text-xs text-slate-500">Bank</dt><dd className="mt-0.5 font-semibold text-slate-800">People&apos;s Bank</dd></div>
              <div><dt className="text-xs text-slate-500">Branch</dt><dd className="mt-0.5 font-semibold text-slate-800">Nugegoda</dd></div>
            </dl>
          </section>

          <form className="space-y-7" onSubmit={(e) => { e.preventDefault(); handleRegister(); }}>
            <fieldset className="space-y-4">
              <legend className="mb-4 text-sm font-bold text-slate-800">Your details</legend>
              <div className="grid gap-4 sm:grid-cols-[130px_1fr_1fr]">
                <label className="block text-xs font-semibold text-slate-600">Title
                  <select className={`${inputClass} mt-1.5`} value={title} onChange={(e) => setTitle(e.target.value)}>
                    <option>Mr.</option><option>Mrs.</option><option>Miss.</option><option>Dr.</option><option>Prof.</option>
                  </select>
                </label>
                <label className="block text-xs font-semibold text-slate-600">First name <span className="text-rose-600">*</span>
                  <input className={`${inputClass} mt-1.5`} autoComplete="given-name" placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                </label>
                <label className="block text-xs font-semibold text-slate-600">Last name <span className="text-rose-600">*</span>
                  <input className={`${inputClass} mt-1.5`} autoComplete="family-name" placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-600">Mobile number <span className="text-rose-600">*</span>
                  <input className={`${inputClass} mt-1.5`} type="tel" autoComplete="tel" placeholder="Your mobile number" value={mobile} onChange={(e) => setMobile(e.target.value)} required />
                </label>
                <label className="block text-xs font-semibold text-slate-600">Email address <span className="text-rose-600">*</span>
                  <input className={`${inputClass} mt-1.5`} type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </label>
              </div>
              <label className="block text-xs font-semibold text-slate-600">Address
                <textarea className={`${inputClass} mt-1.5 min-h-20 resize-y`} autoComplete="street-address" placeholder="Your current address (optional)" value={address} onChange={(e) => setAddress(e.target.value)} />
              </label>
            </fieldset>

            <fieldset className="space-y-4 border-t border-slate-100 pt-6">
              <legend className="mb-1 text-sm font-bold text-slate-800">Payment slip <span className="text-rose-600">*</span></legend>
              <p className="-mt-2 text-xs text-slate-500">Upload a clear JPG, PNG, or WebP image of the Rs. 1,000 deposit slip. Maximum file size: 5 MB.</p>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/60 px-5 py-7 text-center transition hover:border-indigo-400 hover:bg-indigo-50">
                <span className="text-sm font-semibold text-indigo-800">{paymentSlip ? "Choose a different slip image" : "Choose your deposit slip image"}</span>
                <span className="mt-1 text-xs text-slate-500">JPG, PNG, or WebP · up to 5 MB</span>
                <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePaymentSlipChange} required={!paymentSlip} />
              </label>
              {slipPreview && paymentSlip && <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-3">
                <img src={slipPreview} alt="Selected deposit slip preview" className="h-24 w-32 rounded-lg object-cover" />
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-700">{paymentSlip.name}</p><p className="mt-1 text-xs text-slate-500">{(paymentSlip.size / (1024 * 1024)).toFixed(2)} MB</p><button type="button" onClick={() => setPaymentSlip(null)} className="mt-2 text-xs font-semibold text-rose-600 hover:text-rose-700">Remove image</button></div>
              </div>}
            </fieldset>

            <fieldset className="space-y-4 border-t border-slate-100 pt-6">
              <legend className="mb-1 text-sm font-bold text-slate-800">School details <span className="font-normal text-slate-400">(optional)</span></legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-600">Year started at school
                  <input className={`${inputClass} mt-1.5`} type="number" min="1900" max={currentYear} placeholder="e.g. 2005" value={schoolFrom} onChange={(e) => setSchoolFrom(e.target.value)} />
                </label>
                <label className="block text-xs font-semibold text-slate-600">Year left school
                  <input className={`${inputClass} mt-1.5`} type="number" min="1900" max={currentYear} placeholder="e.g. 2012" value={schoolTo} onChange={(e) => setSchoolTo(e.target.value)} />
                </label>
              </div>
            </fieldset>

            <fieldset className="space-y-4 border-t border-slate-100 pt-6">
              <legend className="mb-1 text-sm font-bold text-slate-800">Who invited you? <span className="font-normal text-slate-400">(optional)</span></legend>
              <p className="-mt-2 text-xs text-slate-500">You can leave these blank. No member ID or verification is needed.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-600">Invitee name
                  <input className={`${inputClass} mt-1.5`} autoComplete="off" placeholder="Name of the person who invited you" value={inviteeName} onChange={(e) => setInviteeName(e.target.value)} />
                </label>
                <label className="block text-xs font-semibold text-slate-600">Invitee mobile
                  <input className={`${inputClass} mt-1.5`} type="tel" autoComplete="off" placeholder="Their mobile number (optional)" value={inviteeMobile} onChange={(e) => setInviteeMobile(e.target.value)} />
                </label>
              </div>
            </fieldset>

            <fieldset className="space-y-4 border-t border-slate-100 pt-6">
              <legend className="mb-1 text-sm font-bold text-slate-800">Create your password</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-600">Password <span className="text-rose-600">*</span>
                  <input className={`${inputClass} mt-1.5`} type="password" autoComplete="new-password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </label>
                <label className="block text-xs font-semibold text-slate-600">Confirm password <span className="text-rose-600">*</span>
                  <input className={`${inputClass} mt-1.5`} type="password" autoComplete="new-password" placeholder="Enter it again" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                </label>
              </div>
            </fieldset>

            <div className="grid gap-3 border-t border-slate-100 pt-6 sm:grid-cols-3">
              <button type="submit" disabled={isRegistering} className="rounded-xl bg-indigo-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2">
                {isRegistering ? "Registering…" : "Create account"}
              </button>
              <button type="button" onClick={submitGoogleRegistration} disabled={isRegistering} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60">
                <FcGoogle className="text-xl" /> Google
              </button>
              <button type="button" onClick={() => navigate("/")} className="text-sm font-semibold text-slate-500 hover:text-indigo-700 sm:col-span-3">Back to home</button>
            </div>
          </form>
          <p className="mt-8 text-center text-xs text-slate-400">© {currentYear} Tholangamuwa Central College - Colombo Group</p>
        </section>
      </div>
    </main>
  );
}
