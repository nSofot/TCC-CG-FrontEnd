import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Modal from "react-modal";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, BadgeCheck, Mail, MapPin, Pencil, Phone, Search, Users, X } from "lucide-react";
import LoadingSpinner from "../../components/loadingSpinner";

Modal.setAppElement("#root");

const memberTypeLabels = {
  ordinary: "Ordinary",
  life: "Life",
  associate: "Associate",
  honorary: "Honorary",
  overseas: "Overseas",
};

const typeStyles = {
  life: "bg-amber-50 text-amber-800 ring-amber-200",
  ordinary: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  associate: "bg-cyan-50 text-cyan-800 ring-cyan-200",
  honorary: "bg-fuchsia-50 text-fuchsia-800 ring-fuchsia-200",
  overseas: "bg-emerald-50 text-emerald-800 ring-emerald-200",
};

const formatRole = (role = "Member") => role.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const formatAddress = (address) => Array.isArray(address) ? address.filter(Boolean).join(", ") : address || "Address not provided";

export default function MembersPage() {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeRecord, setActiveRecord] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    currentUser = null;
  }
  const currentRole = currentUser?.email === "nihalranathunge@gmail.com"
    ? "admin"
    : currentUser?.memberRole?.toLowerCase().trim();
  const canEditMembers = ["admin", "secretary", "assistant-secretary"].includes(currentRole);

  useEffect(() => {
    let isCurrent = true;
    window.scrollTo(0, 0);
    setIsLoading(true);
    setLoadError("");

    axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/member`)
      .then(({ data }) => {
        if (!isCurrent) return;
        const sorted = data
          .filter((member) => member.memberRole !== "guest")
          .sort((a, b) => String(a.memberId).localeCompare(String(b.memberId), undefined, { numeric: true }));
        setCustomers(sorted);
      })
      .catch((error) => {
        console.error("Error fetching members:", error);
        if (isCurrent) setLoadError("We couldn't load the member directory. Please try again.");
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => { isCurrent = false; };
  }, [location]);

  const getImageUrl = (image) => image?.startsWith("http") ? image : `${import.meta.env.VITE_BACKEND_URL}${image}`;
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
  const normalizedDigits = normalizedQuery.replace(/\D/g, "");
  const filteredCustomers = useMemo(() => customers.filter((member) => {
    if (!normalizedQuery) return true;
    const fullName = `${member.title || ""} ${member.firstName || ""} ${member.lastName || ""}`.toLocaleLowerCase();
    const mobileDigits = String(member.mobile || "").replace(/\D/g, "");
    return fullName.includes(normalizedQuery)
      || String(member.memberId || "").toLocaleLowerCase().includes(normalizedQuery)
      || (normalizedDigits.length > 0 && mobileDigits.includes(normalizedDigits));
  }), [customers, normalizedQuery, normalizedDigits]);

  const lifeMembers = customers.filter((member) => member.memberType === "life").length;
  const activeMembers = customers.filter((member) => member.isActive !== false).length;

  const openMember = (member) => {
    setActiveRecord(member);
    setIsModalOpen(true);
  };

  return (
    <main className="min-h-screen bg-slate-50 px-3 py-5 font-sans sm:px-5 sm:py-7 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 sm:gap-6">
        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-5 py-6 text-white shadow-xl shadow-slate-900/10 sm:px-8 sm:py-8 lg:px-10">
          <div className="pointer-events-none absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 right-1/3 -z-10 h-64 w-64 rounded-full bg-indigo-400/20 blur-3xl" />
          <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <button onClick={() => navigate("/control")} className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 text-sm font-medium text-slate-200 transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-300">
                <ArrowLeft size={16} aria-hidden="true" /> Control panel
              </button>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">Member directory</p>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">Our community</h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">Find and view member contact details in one place.</p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:min-w-[350px] sm:gap-3">
              {[
                ["Total members", customers.length],
                ["Life members", lifeMembers],
                ["Active", activeMembers],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.07] px-3 py-3 backdrop-blur sm:px-4 sm:py-4">
                  <p className="text-xl font-bold sm:text-2xl">{value}</p>
                  <p className="mt-1 text-[10px] leading-4 text-slate-300 sm:text-xs">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between lg:px-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">Member list</h2>
              <p className="mt-1 text-sm text-slate-500">Search by name, mobile number, or member ID.</p>
            </div>
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto">
              <label htmlFor="member-search" className="sr-only">Search members</label>
              <div className="relative min-w-0 flex-1 sm:min-w-[300px] lg:w-[380px] lg:flex-none">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} aria-hidden="true" />
                <input
                  id="member-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search members..."
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />
                {searchQuery && <button type="button" onClick={() => setSearchQuery("")} aria-label="Clear search" className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-700"><X size={16} /></button>}
              </div>
              <p className="whitespace-nowrap text-xs text-slate-500 sm:px-1" aria-live="polite">
                {normalizedQuery ? `${filteredCustomers.length} result${filteredCustomers.length === 1 ? "" : "s"}` : `${customers.length} members`}
              </p>
            </div>
          </div>

          <div className="p-3 sm:p-5 lg:p-6">
            {isLoading ? (
              <div className="flex min-h-64 items-center justify-center"><LoadingSpinner /></div>
            ) : loadError ? (
              <div className="rounded-2xl border border-rose-100 bg-rose-50 px-5 py-12 text-center text-sm text-rose-700">{loadError}</div>
            ) : filteredCustomers.length === 0 ? (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 text-center">
                <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-white text-slate-400 shadow-sm"><Users size={24} /></div>
                <h3 className="font-semibold text-slate-800">{normalizedQuery ? "No matching members" : "No members yet"}</h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500">{normalizedQuery ? "Try a different name, phone number, or member ID." : "Members will appear here once they have been added."}</p>
                {normalizedQuery && <button onClick={() => setSearchQuery("")} className="mt-4 rounded-lg px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">Clear search</button>}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                {filteredCustomers.map((member) => {
                  const typeKey = member.memberType?.toLowerCase() || "ordinary";
                  const photo = Array.isArray(member.image) ? member.image[0] : member.image;
                  return (
                    <button
                      type="button"
                      key={member.memberId}
                      onClick={() => openMember(member)}
                      className="group flex min-w-0 items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-950/5 focus:outline-none focus:ring-4 focus:ring-indigo-100 sm:gap-4 sm:p-5"
                    >
                      <div className="relative shrink-0">
                        <img
                          src={photo ? getImageUrl(photo) : "/userDefault.jpg"}
                          alt={`${member.firstName || "Member"} ${member.lastName || ""}`}
                          className="h-14 w-14 rounded-2xl bg-slate-100 object-cover ring-1 ring-slate-200 sm:h-16 sm:w-16"
                          onError={(event) => { event.currentTarget.src = "/userDefault.jpg"; }}
                        />
                        {member.isActive !== false && <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-[3px] border-white bg-emerald-500" title="Active member" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="max-w-full truncate font-bold text-slate-900 group-hover:text-indigo-800">{member.title} {member.firstName} {member.lastName}</span>
                          <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${typeStyles[typeKey] || typeStyles.ordinary}`}>{memberTypeLabels[typeKey] || formatRole(typeKey)}</span>
                        </div>
                        <p className="mt-1 text-xs font-semibold tracking-wide text-slate-400">ID {member.memberId || "—"}</p>
                        <div className="mt-3 space-y-1.5 text-xs text-slate-600 sm:text-sm">
                          <p className="flex min-w-0 items-center gap-2"><Phone size={14} className="shrink-0 text-indigo-500" /><span className="truncate">{member.mobile || "No mobile number"}</span></p>
                          <p className="flex min-w-0 items-center gap-2"><MapPin size={14} className="shrink-0 text-indigo-500" /><span className="truncate">{formatAddress(member.address)}</span></p>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          <span className="truncate text-xs font-medium capitalize text-slate-500">{formatRole(member.memberRole)}</span>
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-indigo-700">View profile <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span></span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        overlayClassName="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
        className="my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl outline-none sm:p-7"
      >
        {activeRecord && (
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Member profile</p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Member details</h2>
              </div>
              <button onClick={() => setIsModalOpen(false)} aria-label="Close member details" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200"><X size={18} /></button>
            </div>

            <div className="mt-6 flex flex-col items-center rounded-2xl bg-gradient-to-br from-indigo-50 to-cyan-50 p-5 text-center sm:flex-row sm:text-left">
              <img
                src={Array.isArray(activeRecord.image) && activeRecord.image.length ? getImageUrl(activeRecord.image[0]) : "/userDefault.jpg"}
                alt={`${activeRecord.firstName || "Member"} ${activeRecord.lastName || ""}`}
                className="h-24 w-24 rounded-3xl bg-white object-cover shadow-sm ring-4 ring-white"
                onError={(event) => { event.currentTarget.src = "/userDefault.jpg"; }}
              />
              <div className="mt-4 min-w-0 sm:ml-5 sm:mt-0">
                <h3 className="text-xl font-bold text-slate-900">{activeRecord.title} {activeRecord.firstName} {activeRecord.lastName}</h3>
                <p className="mt-1 text-sm text-slate-600">{formatRole(activeRecord.memberRole)} · ID {activeRecord.memberId}</p>
                <span className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${typeStyles[activeRecord.memberType] || typeStyles.ordinary}`}>{memberTypeLabels[activeRecord.memberType] || formatRole(activeRecord.memberType)}</span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                [Phone, "Mobile", activeRecord.mobile],
                [Mail, "Email", activeRecord.email],
                [MapPin, "Address", formatAddress(activeRecord.address)],
                [BadgeCheck, "Status", activeRecord.isActive === false ? "Inactive" : "Active"],
              ].map(([Icon, label, value]) => (
                <div key={label} className="min-w-0 rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400"><Icon size={15} className="text-indigo-500" />{label}</div>
                  <p className="mt-2 break-words text-sm font-medium text-slate-800">{value || "Not provided"}</p>
                </div>
              ))}
            </div>

            {canEditMembers && (
              <div className="mt-5 flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const selectedMember = activeRecord;
                    setIsModalOpen(false);
                    navigate("/control/edit-member-secretary", { state: selectedMember });
                  }}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                >
                  <Pencil size={16} aria-hidden="true" />
                  Edit full profile
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </main>
  );
}
