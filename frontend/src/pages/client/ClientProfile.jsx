import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { usersApi } from "../../lib/api";
import {
  Loader2, Save, Mail, Phone, Camera, Building2, MapPin, Globe,
  CheckCircle2, Calendar, Users, Briefcase, Edit3, X, DollarSign,
  TrendingUp, Star, Shield, Award, Layers, BarChart2, Activity,
  AlertCircle, UserCheck, ExternalLink, FileText, Link2,
} from "lucide-react";
import Swal from "sweetalert2";

// helpers
const fmtINR  = n => (n ? `\u20B9${Number(n).toLocaleString("en-IN")}` : "\u2014");
const fmtShort = n => {
  if (!n) return "0";
  if (n >= 10000000) return `\u20B9${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000)   return `\u20B9${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)     return `\u20B9${(n / 1000).toFixed(0)}k`;
  return String(n);
};
const fmtMon  = d => (d ? new Date(d).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "N/A");
const SIZES   = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];

// StarRow
function StarRow({ rating = 0, size = "w-4 h-4" }) {
  const full    = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.3 && rating % 1 < 0.8;
  const empty   = 5 - full - (hasHalf ? 1 : 0);
  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: full  }).map((_, i) => <Star key={"f"+i} className={`${size} fill-amber-400 text-amber-400`} />)}
      {hasHalf && <Star className={`${size} fill-amber-200 text-amber-400`} />}
      {Array.from({ length: empty }).map((_, i) => <Star key={"e"+i} className={`${size} fill-none text-slate-200`} />)}
    </span>
  );
}

// Stat pill
function Stat({ icon, label, value, color }) {
  return (
    <div className="flex flex-col items-center gap-1.5 py-5 px-3 text-center group">
      <div className={`w-10 h-10 rounded-2xl ${color} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <p className="text-[22px] font-black text-slate-900 tabular-nums leading-none">{value}</p>
      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.12em] leading-tight">{label}</p>
    </div>
  );
}

// Section header
function SectionHead({ icon, title, iconBg, onEdit }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-2.5">
        <div className={`w-8 h-8 rounded-xl ${iconBg} flex items-center justify-center shadow-sm`}>{icon}</div>
        <h2 className="text-sm font-extrabold text-slate-800 tracking-tight">{title}</h2>
      </div>
      {onEdit && (
        <button onClick={onEdit}
          className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 hover:text-emerald-700 px-2.5 py-1 rounded-lg hover:bg-emerald-50 transition-all">
          <Edit3 className="w-3 h-3" /> Edit
        </button>
      )}
    </div>
  );
}

// Verify badge
function Badge({ ok, label }) {
  return (
    <div className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-[11px] font-semibold transition-all
      ${ok ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-slate-50 border-dashed border-slate-200 text-slate-400"}`}>
      {ok
        ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
        : <AlertCircle  className="w-3.5 h-3.5 text-slate-300 shrink-0"   />}
      {label}
      {ok && <span className="ml-auto text-emerald-400 text-[9px] font-black uppercase tracking-wider">OK</span>}
    </div>
  );
}

// Form field
function Field({ label, req, children }) {
  return (
    <div>
      <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5">
        {label}{req && <span className="text-rose-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}
const inp = "w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/30 focus:border-emerald-400 bg-white/80 backdrop-blur-sm transition-all placeholder:text-slate-300";
const sel = inp + " appearance-none cursor-pointer";

// Loading skeleton
function Skeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-56 bg-slate-200" />
      <div className="max-w-5xl mx-auto px-6 -mt-10 space-y-5">
        <div className="bg-white rounded-3xl h-44 shadow-md" />
        <div className="h-24 bg-white rounded-2xl shadow" />
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2 space-y-4">
            <div className="h-40 bg-white rounded-2xl shadow" />
            <div className="h-36 bg-white rounded-2xl shadow" />
          </div>
          <div className="space-y-4">
            <div className="h-52 bg-white rounded-2xl shadow" />
            <div className="h-36 bg-white rounded-2xl shadow" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ClientProfile() {
  const { user, updateUser } = useAuth();
  const [data,         setData]         = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [showEdit,     setShowEdit]     = useState(false);
  const [editTab,      setEditTab]      = useState("profile");
  const [form,         setForm]         = useState({});
  const [saving,       setSaving]       = useState(false);
  const [editingCover, setEditingCover] = useState(false);
  const [coverInput,   setCoverInput]   = useState("");

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const load = useCallback(async () => {
    if (!user?.id) { setLoading(false); return; }
    try {
      const res = await usersApi.getClientPublicProfile(user.id);
      if (res?.data) {
        setData(res.data);
        setCoverInput(res.data.profile?.coverPhoto || "");
      }
    } catch {
      try {
        const r = await usersApi.getProfile();
        setData({ user: r.data?.user || user, profile: r.data?.profile || {}, recentJobs: [] });
      } catch {}
    } finally { setLoading(false); }
  }, [user?.id]);

  useEffect(() => { load(); }, [load]);

  const openEdit = (tab = "profile") => {
    const p = data?.profile || {}, u = data?.user || user;
    setForm({
      name:               u.name               || "",
      profilePicture:     u.profilePicture      || "",
      headline:           p.headline            || "",
      companyDescription: p.companyDescription  || "",
      companyName:        p.companyName         || "",
      industry:           p.industry            || "",
      companySize:        p.companySize         || "",
      yearFounded:        p.yearFounded         || "",
      city:               p.city               || "",
      country:            p.country            || "",
      website:            p.website            || "",
      linkedinUrl:        p.linkedinUrl         || "",
      coverPhoto:         p.coverPhoto          || "",
    });
    setEditTab(tab);
    setShowEdit(true);
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      await usersApi.update(form);
      if (form.name !== data?.user?.name) updateUser({ name: form.name });
      if (form.profilePicture !== undefined) updateUser({ profilePicture: form.profilePicture });
      await load();
      setShowEdit(false);
      Swal.fire({ icon: "success", title: "Profile updated!", toast: true, position: "top-end", showConfirmButton: false, timer: 2000 });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Update failed", text: err.message });
    } finally { setSaving(false); }
  };

  const saveCover = async () => {
    try {
      await usersApi.update({ coverPhoto: coverInput });
      setData(d => ({ ...d, profile: { ...d.profile, coverPhoto: coverInput } }));
      setEditingCover(false);
      Swal.fire({ icon: "success", title: "Cover updated", toast: true, position: "top-end", showConfirmButton: false, timer: 1500 });
    } catch (err) { Swal.fire({ icon: "error", title: "Failed", text: err.message }); }
  };

  if (loading) return <Skeleton />;

  const p           = data?.profile || {};
  const u           = data?.user    || user;
  const loc         = [p.city, p.country].filter(Boolean).join(", ") || p.location || "";
  const headline    = p.headline || "";
  const anyVerified = u?.emailVerified || p?.paymentVerified || p?.identityVerified;
  const rating      = p?.averageRating;
  const name        = u?.name || "Client";
  const initials    = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";

  const TABS = [
    { key: "profile",  label: "Profile"  },
    { key: "company",  label: "Company"  },
    { key: "location", label: "Location" },
    { key: "media",    label: "Media"    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-white pb-20">

      {/* Cover Banner */}
      <div className="relative h-60 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-800 via-teal-700 to-cyan-700" />
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "28px 28px" }} />
        {(p.coverPhoto || coverInput) && (
          <img src={p.coverPhoto || coverInput} alt="cover" className="absolute inset-0 w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10" />
        <button onClick={() => setEditingCover(v => !v)}
          className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 bg-white/90 hover:bg-white text-slate-700 text-sm font-semibold rounded-2xl shadow-lg backdrop-blur-sm transition-all hover:shadow-xl">
          <Camera className="w-4 h-4" /> Edit Cover
        </button>
        {editingCover && (
          <div className="absolute top-14 right-4 z-40 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 w-80">
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Cover Photo URL</p>
            <input type="url" value={coverInput} onChange={e => setCoverInput(e.target.value)}
              placeholder="https://images.unsplash.com/..." className={`${inp} mb-3`} />
            <div className="flex gap-2">
              <button onClick={saveCover}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-colors">
                <Save className="w-3.5 h-3.5" /> Save
              </button>
              <button onClick={() => setEditingCover(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-500 text-sm font-semibold rounded-xl transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Profile Hero Card */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="relative -mt-12 bg-white rounded-3xl shadow-xl border border-slate-100/80 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400" />
          <div className="p-6 pt-7">
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              {/* Avatar */}
              <div className="relative shrink-0 -mt-16 sm:-mt-20">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl ring-4 ring-white shadow-2xl overflow-hidden
                  bg-gradient-to-br from-emerald-200 via-teal-100 to-cyan-200 flex items-center justify-center">
                  {u.profilePicture
                    ? <img src={u.profilePicture} alt={name} className="w-full h-full object-cover" />
                    : <span className="text-4xl sm:text-5xl font-black text-emerald-700">{initials}</span>}
                </div>
                <button onClick={() => openEdit("profile")}
                  className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full bg-white border-2 border-slate-100 shadow-md
                    flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:border-emerald-200 transition-all">
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Identity */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start flex-wrap justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h1 className="text-2xl font-black text-slate-900 capitalize leading-tight">{name}</h1>
                      {anyVerified && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-extrabold
                          bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full shrink-0">
                          <UserCheck className="w-2.5 h-2.5" /> Verified
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-extrabold
                        bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full shrink-0">
                        <Building2 className="w-2.5 h-2.5" /> Client
                      </span>
                    </div>
                    {headline && <p className="text-sm font-semibold text-slate-500 mb-1">{headline}</p>}
                    {p.companyName && (
                      <p className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 mb-2">
                        <Building2 className="w-3.5 h-3.5" /> {p.companyName}
                        {p.industry && <span className="text-slate-300 font-light">·</span>}
                        {p.industry && <span className="font-medium text-slate-500">{p.industry}</span>}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-400 font-medium">
                      {loc && (
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-rose-400" /> {loc}</span>
                      )}
                      {u.email && (
                        <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-sky-400" /> {u.email}</span>
                      )}
                      {u.phone && (
                        <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-emerald-400" /> {u.phone}</span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-violet-400" /> Since {fmtMon(u?.createdAt)}
                      </span>
                    </div>
                    {rating > 0 && (
                      <div className="flex items-center gap-2 mt-2.5">
                        <StarRow rating={rating} />
                        <span className="text-sm font-black text-amber-600">{rating.toFixed(1)}</span>
                        <span className="text-xs text-slate-400">/ 5.0</span>
                      </div>
                    )}
                  </div>
                  <button onClick={() => openEdit("profile")}
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold
                      rounded-2xl shadow-md hover:shadow-lg transition-all shrink-0">
                    <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                  </button>
                </div>
                {(p.website || p.linkedinUrl) && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {p.website && (
                      <a href={p.website} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-50 hover:bg-emerald-50 border border-slate-200
                          hover:border-emerald-300 text-slate-500 hover:text-emerald-600 text-xs font-semibold rounded-xl transition-all">
                        <Globe className="w-3.5 h-3.5" /> Website <ExternalLink className="w-2.5 h-2.5 opacity-40" />
                      </a>
                    )}
                    {p.linkedinUrl && (
                      <a href={p.linkedinUrl} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0077B5] hover:bg-[#006096] text-white text-xs font-bold
                          rounded-xl shadow-sm transition-colors">
                        <Link2 className="w-3.5 h-3.5" /> LinkedIn
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div className="border-t border-slate-100 grid grid-cols-3 sm:grid-cols-5 divide-x divide-slate-100">
            <Stat icon={<Briefcase    className="w-4 h-4 text-white" />} label="Jobs Posted"  value={p.totalJobsPosted ?? 0}    color="bg-indigo-500" />
            <Stat icon={<Activity     className="w-4 h-4 text-white" />} label="Active"       value={p.activeJobs ?? 0}          color="bg-sky-500" />
            <Stat icon={<CheckCircle2 className="w-4 h-4 text-white" />} label="Completed"    value={p.completedJobs ?? 0}       color="bg-emerald-500" />
            <Stat icon={<TrendingUp   className="w-4 h-4 text-white" />} label="Hire Rate"    value={`${p.hireRate ?? 0}%`}      color="bg-violet-500" />
            <Stat icon={<DollarSign   className="w-4 h-4 text-white" />} label="Total Spent"  value={fmtShort(p.totalSpent)}     color="bg-teal-500" />
          </div>
        </div>

        {/* Two-column body */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_272px] gap-5">

          {/* Main column */}
          <div className="space-y-5">

            {/* About */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <SectionHead
                icon={<FileText className="w-3.5 h-3.5 text-emerald-600" />}
                iconBg="bg-emerald-50"
                title="About / Bio"
                onEdit={() => openEdit("profile")}
              />
              {p.companyDescription ? (
                <p className="text-sm text-slate-600 leading-7 whitespace-pre-wrap">{p.companyDescription}</p>
              ) : (
                <div className="flex flex-col items-center py-8 gap-3 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-slate-300" />
                  </div>
                  <p className="text-sm text-slate-400">No bio added yet.</p>
                  <button onClick={() => openEdit("profile")}
                    className="text-sm font-bold text-emerald-600 hover:text-emerald-700 transition-colors">
                    + Add a bio
                  </button>
                </div>
              )}
            </div>

            {/* Company Details */}
            {(p.companyName || p.industry || p.companySize || p.yearFounded || loc) && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <SectionHead
                  icon={<Building2 className="w-3.5 h-3.5 text-indigo-600" />}
                  iconBg="bg-indigo-50"
                  title="Company Details"
                  onEdit={() => openEdit("company")}
                />
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { label: "Company",  val: p.companyName,                                     icon: <Building2 className="w-3.5 h-3.5 text-indigo-400" /> },
                    { label: "Industry", val: p.industry,                                        icon: <Layers    className="w-3.5 h-3.5 text-violet-400" /> },
                    { label: "Size",     val: p.companySize ? `${p.companySize} employees` : null, icon: <Users  className="w-3.5 h-3.5 text-sky-400"    /> },
                    { label: "Founded",  val: p.yearFounded,                                     icon: <Award     className="w-3.5 h-3.5 text-amber-400" /> },
                    { label: "City",     val: p.city,                                            icon: <MapPin    className="w-3.5 h-3.5 text-rose-400"  /> },
                    { label: "Country",  val: p.country,                                         icon: <Globe     className="w-3.5 h-3.5 text-teal-500"  /> },
                  ].filter(c => c.val).map(c => (
                    <div key={c.label}
                      className="group p-4 bg-slate-50/60 hover:bg-white rounded-xl border border-slate-100 hover:border-emerald-100 hover:shadow-sm transition-all cursor-default">
                      <div className="flex items-center gap-1.5 mb-2">
                        {c.icon}
                        <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">{c.label}</span>
                      </div>
                      <p className="text-sm font-bold text-slate-800 leading-snug">{c.val}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Budget banner */}
            {p.avgProjectBudget > 0 && (
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 p-6 flex items-center justify-between shadow-lg">
                <div className="absolute right-4 opacity-10"><BarChart2 className="w-28 h-28 text-white" /></div>
                <div className="relative">
                  <p className="text-xs font-extrabold text-emerald-200 uppercase tracking-widest mb-1">Average Project Budget</p>
                  <p className="text-4xl font-black text-white tabular-nums">{fmtINR(p.avgProjectBudget)}</p>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">

            {/* Contact */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <SectionHead
                icon={<Mail className="w-3.5 h-3.5 text-sky-500" />}
                iconBg="bg-sky-50"
                title="Contact Info"
              />
              <div className="space-y-3.5">
                {[
                  { label: "Email",        val: u.email,              icon: <Mail     className="w-3 h-3 text-sky-400"     /> },
                  { label: "Phone",        val: u.phone,              icon: <Phone    className="w-3 h-3 text-emerald-400" /> },
                  { label: "Location",     val: loc,                  icon: <MapPin   className="w-3 h-3 text-rose-400"    /> },
                  { label: "Member Since", val: fmtMon(u?.createdAt), icon: <Calendar className="w-3 h-3 text-violet-400"  /> },
                ].filter(r => r.val).map(r => (
                  <div key={r.label} className="flex items-start gap-2.5">
                    <div className="mt-0.5 w-5 h-5 rounded-md bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
                      {r.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest leading-none mb-0.5">{r.label}</p>
                      <p className="text-xs font-semibold text-slate-700 break-all leading-snug">{r.val}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trust */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <SectionHead
                icon={<Shield className="w-3.5 h-3.5 text-emerald-600" />}
                iconBg="bg-emerald-50"
                title="Trust & Safety"
              />
              <div className="space-y-2">
                <Badge ok={p.paymentVerified}  label="Payment Verified"  />
                <Badge ok={p.identityVerified} label="Identity Verified" />
                <Badge ok={u.emailVerified}    label="Email Verified"    />
                <Badge ok={u.phoneVerified}    label="Phone Verified"    />
              </div>
            </div>

            {/* Hiring stats */}
            {(Number(p.hireRate) > 0 || Number(p.totalSpent) > 0) && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <SectionHead
                  icon={<TrendingUp className="w-3.5 h-3.5 text-violet-500" />}
                  iconBg="bg-violet-50"
                  title="Hiring Overview"
                />
                {Number(p.hireRate) > 0 && (
                  <div className="mb-4">
                    <div className="flex justify-between text-xs font-semibold mb-2">
                      <span className="text-slate-500">Hire Rate</span>
                      <span className="font-extrabold text-emerald-600">{p.hireRate}%</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-700"
                        style={{ width: `${p.hireRate}%` }} />
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {[
                    { label: "Total Spent", val: fmtINR(p.totalSpent),       cls: "text-emerald-600", span: 2 },
                    { label: "Avg Budget",  val: fmtINR(p.avgProjectBudget), cls: "text-slate-800",   span: 2 },
                    { label: "Total Jobs",  val: p.totalJobsPosted ?? 0,      cls: "text-slate-800",   span: 1 },
                    { label: "Completed",   val: p.completedJobs ?? 0,        cls: "text-emerald-600", span: 1 },
                  ].map(s => (
                    <div key={s.label}
                      className={`p-3.5 bg-slate-50/70 rounded-xl border border-slate-100 ${s.span === 2 ? "col-span-2" : ""}`}>
                      <p className={`text-sm font-extrabold tabular-nums ${s.cls}`}>{s.val}</p>
                      <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-wider">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rating card */}
            {rating > 0 && (
              <div className="relative overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-5 text-center shadow-sm">
                <div className="absolute top-0 right-0 w-20 h-20 bg-amber-300/10 rounded-full -translate-y-6 translate-x-6" />
                <p className="text-[9px] font-extrabold text-amber-500/80 uppercase tracking-[0.15em] mb-2">Client Rating</p>
                <p className="text-5xl font-black text-amber-600 tabular-nums leading-none mb-3">{rating.toFixed(1)}</p>
                <div className="flex justify-center mb-2"><StarRow rating={rating} size="w-5 h-5" /></div>
                <p className="text-xs text-amber-400 font-semibold">based on hire performance</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEdit && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm"
          onClick={e => e.target === e.currentTarget && setShowEdit(false)}>
          <div className="bg-white w-full max-w-2xl max-h-[92vh] sm:rounded-3xl rounded-t-3xl shadow-2xl border border-slate-200/80 flex flex-col overflow-hidden">

            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">Edit Profile</h2>
                <p className="text-xs text-slate-400 font-medium">Changes are saved across all sections</p>
              </div>
              <button onClick={() => setShowEdit(false)}
                className="w-9 h-9 rounded-2xl hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex shrink-0 border-b border-slate-100 px-6 pt-1 gap-0.5 overflow-x-auto">
              {TABS.map(t => (
                <button key={t.key} onClick={() => setEditTab(t.key)}
                  className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap rounded-t-xl transition-all ${
                    editTab === t.key
                      ? "bg-emerald-50 text-emerald-700 border border-slate-100 border-b-emerald-50 -mb-px"
                      : "text-slate-400 hover:text-slate-600"
                  }`}>
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {editTab === "profile" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Full Name" req>
                      <input className={inp} value={form.name} onChange={set("name")} placeholder="Your full name" />
                    </Field>
                    <Field label="Headline">
                      <input className={inp} value={form.headline} onChange={set("headline")}
                        maxLength={120} placeholder="e.g. Tech Startup Founder" />
                    </Field>
                  </div>
                  <Field label="Profile Picture URL">
                    <input className={inp} value={form.profilePicture} onChange={set("profilePicture")} placeholder="https://..." />
                    {form.profilePicture && (
                      <img src={form.profilePicture} alt="" className="mt-2 w-16 h-16 rounded-xl object-cover border-2 border-slate-100 shadow-sm" />
                    )}
                  </Field>
                  <Field label="Bio / About">
                    <textarea className={`${inp} resize-none`} rows={5}
                      value={form.companyDescription} onChange={set("companyDescription")}
                      placeholder="Tell developers about your company and the work you hire for..." />
                    <p className="text-[10px] text-slate-400 mt-1 text-right">{(form.companyDescription || "").length} characters</p>
                  </Field>
                </>
              )}
              {editTab === "company" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Company Name">
                      <input className={inp} value={form.companyName} onChange={set("companyName")} placeholder="Acme Corp" />
                    </Field>
                    <Field label="Industry">
                      <input className={inp} value={form.industry} onChange={set("industry")} placeholder="e.g. FinTech" />
                    </Field>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Company Size">
                      <select className={sel} value={form.companySize} onChange={set("companySize")}>
                        <option value="">Select size...</option>
                        {SIZES.map(s => <option key={s} value={s}>{s} employees</option>)}
                      </select>
                    </Field>
                    <Field label="Year Founded">
                      <input className={inp} type="number" value={form.yearFounded} onChange={set("yearFounded")}
                        placeholder="e.g. 2018" min="1800" max={new Date().getFullYear()} />
                    </Field>
                  </div>
                  <Field label="Website URL">
                    <input className={inp} type="url" value={form.website} onChange={set("website")} placeholder="https://yourcompany.com" />
                  </Field>
                  <Field label="LinkedIn URL">
                    <input className={inp} type="url" value={form.linkedinUrl} onChange={set("linkedinUrl")} placeholder="https://linkedin.com/company/..." />
                  </Field>
                </>
              )}
              {editTab === "location" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="City">
                      <input className={inp} value={form.city} onChange={set("city")} placeholder="e.g. Mumbai" />
                    </Field>
                    <Field label="Country">
                      <input className={inp} value={form.country} onChange={set("country")} placeholder="e.g. India" />
                    </Field>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                    <div>
                      <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">Preview</p>
                      <p className="text-sm font-semibold text-slate-700">
                        {[form.city, form.country].filter(Boolean).join(", ") || "No location set"}
                      </p>
                    </div>
                  </div>
                </>
              )}
              {editTab === "media" && (
                <Field label="Cover Photo URL">
                  <input className={inp} type="url" value={form.coverPhoto} onChange={set("coverPhoto")} placeholder="https://images.unsplash.com/..." />
                  {form.coverPhoto && (
                    <img src={form.coverPhoto} alt="" className="mt-2 w-full h-28 rounded-xl object-cover border-2 border-slate-100 shadow-sm" />
                  )}
                  <p className="mt-2 text-[10px] text-slate-400">Recommended: 1400 x 350 px. Landscape images work best.</p>
                </Field>
              )}
            </div>

            <div className="shrink-0 flex items-center justify-between gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/60">
              <p className="text-[10px] text-slate-400 hidden sm:block">Tab between sections - all saved at once</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowEdit(false)}
                  className="px-5 py-2.5 text-slate-500 hover:text-slate-700 text-sm font-semibold hover:bg-slate-100 rounded-2xl transition-colors">
                  Cancel
                </button>
                <button onClick={saveAll} disabled={saving}
                  className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60
                    text-white text-sm font-bold rounded-2xl shadow-md hover:shadow-lg transition-all">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
