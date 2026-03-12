import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usersApi } from '../../lib/api';
import swal from '../../utils/swal';
import {
  Loader2, Pencil, Plus, Trash2, X, Save, Mail, Phone, Calendar,
  Github, Globe, Linkedin, Briefcase, Code2, CheckCircle2, Clock,
  TrendingUp, Award, GraduationCap, Star, ExternalLink,
  ImageIcon, Activity, Target, Zap,
} from 'lucide-react';

// ── Helpers ──────────────────────────────────────────────────────────────────
const avatarBg = n => {
  const p = ['bg-violet-500','bg-purple-500','bg-sky-500','bg-teal-500','bg-amber-500','bg-rose-500'];
  return p[(n?.charCodeAt(0) || 0) % p.length];
};
const initials = n => (n || '').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

const AVAILABILITY = ['Available', 'Busy', 'Not Available'];
const AVAILABILITY_META = {
  'Available':     { cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30', dot: 'bg-emerald-400' },
  'Busy':          { cls: 'bg-amber-500/15   text-amber-300   border-amber-400/30',   dot: 'bg-amber-400'  },
  'Not Available': { cls: 'bg-rose-500/15    text-rose-300    border-rose-400/30',    dot: 'bg-rose-400'   },
};

// ── Modal wrapper ──────────────────────────────────────────────────────────
function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={onClose}>
      <div
        className={`rounded-2xl border border-white/[0.09] bg-slate-950/95 backdrop-blur-xl shadow-[0_32px_80px_-16px_rgba(0,0,0,0.8)] w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
          <h3 className="text-base font-bold text-slate-100">{title}</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-white/[0.07] rounded-lg transition-colors">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ── Section header with optional edit btn ─────────────────────────────────
function SectionHeader({ title, icon: Icon, onEdit }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="flex items-center gap-2 text-base font-bold text-slate-100">
        {Icon && <Icon className="w-4 h-4 text-indigo-400" />}
        {title}
      </h2>
      {onEdit && (
        <button onClick={onEdit} className="p-1.5 hover:bg-white/[0.07] rounded-lg transition-colors group" title={`Edit ${title}`}>
          <Pencil className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" />
        </button>
      )}
    </div>
  );
}

// ── Stat pill ─────────────────────────────────────────────────────────────
function StatPill({ icon: Icon, value, label, color = 'indigo' }) {
  const colors = {
    indigo:  'bg-indigo-500/15  text-indigo-300  border-indigo-400/25',
    emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
    amber:   'bg-amber-500/15   text-amber-300   border-amber-400/25',
    violet:  'bg-violet-500/15  text-violet-300  border-violet-400/25',
  };
  return (
    <div className={`flex flex-col items-center p-4 rounded-xl border ${colors[color]} gap-1`}>
      <Icon className="w-5 h-5 mb-0.5" />
      <span className="text-xl font-extrabold leading-none">{value}</span>
      <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70 text-center">{label}</span>
    </div>
  );
}

export default function DeveloperProfile() {
  const { user } = useAuth();

  const [profile, setProfile]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [saving,  setSaving]    = useState(false);

  // Which section modal is open
  const [modal, setModal] = useState(null);
  const [form,  setForm]  = useState({});

  useEffect(() => {
    if (!user?.id) { setLoading(false); return; }
    usersApi.getProfile()
      .then(res => {
        const u = res?.data?.user    || {};
        const p = res?.data?.profile || {};
        setProfile({ ...u, ...p });
      })
      .catch(err => console.error('Profile load error:', err))
      .finally(() => setLoading(false));
  }, [user?.id]);

  // ── Open a modal with pre-filled form values ────────────────────────────
  const openModal = (type) => {
    if (!profile) return;
    if (type === 'overview') {
      setForm({
        name:              profile.name              || '',
        professionalTitle: profile.professionalTitle || '',
        bio:               profile.bio               || '',
        hourlyRate:        profile.hourlyRate         || 0,
        availability:      profile.availability      || 'Available',
        experience:        profile.experience        || '',
        profilePicture:    profile.profilePicture    || '',
        coverPhoto:        profile.coverPhoto        || '',
      });
    } else if (type === 'skills') {
      setForm({ skillsText: (profile.skills || []).join(', ') });
    } else if (type === 'links') {
      setForm({
        githubId:      profile.githubId      || '',
        linkedinUrl:   profile.linkedinUrl   || '',
        portfolioLink: profile.portfolioLink || '',
        phone:         profile.phone         || '',
      });
    } else if (type === 'workHistory') {
      setForm({ items: JSON.parse(JSON.stringify(profile.workHistory || [])) });
    } else if (type === 'education') {
      setForm({ items: JSON.parse(JSON.stringify(profile.education || [])) });
    } else if (type === 'certifications') {
      setForm({ items: JSON.parse(JSON.stringify(profile.certifications || [])) });
    } else if (type === 'addPortfolio') {
      setForm({ title: '', description: '', image: '', link: '', techText: '' });
    }
    setModal(type);
  };

  const closeModal = () => setModal(null);

  // ── Generic save section ────────────────────────────────────────────────
  const saveSection = async (payload) => {
    setSaving(true);
    try {
      const res = await usersApi.update(payload);
      const u = res?.data?.user    || {};
      const p = res?.data?.profile || {};
      setProfile(prev => ({ ...prev, ...u, ...p }));
      closeModal();
    } catch (err) {
      swal.error('Save failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveOverview      = () => saveSection({ name: form.name, professionalTitle: form.professionalTitle, bio: form.bio, hourlyRate: Number(form.hourlyRate), availability: form.availability, experience: form.experience, profilePicture: form.profilePicture, coverPhoto: form.coverPhoto });
  const handleSaveSkills        = () => saveSection({ skills: form.skillsText.split(',').map(s => s.trim()).filter(Boolean) });
  const handleSaveLinks         = () => saveSection({ phone: form.phone, githubId: form.githubId, linkedinUrl: form.linkedinUrl, portfolioLink: form.portfolioLink });
  const handleSaveList          = (key) => saveSection({ [key]: form.items });

  // ── Portfolio: add ───────────────────────────────────────────────────────
  const handleAddPortfolio = async () => {
    if (!form.title?.trim()) {
      swal.show({ icon: 'warning', title: 'Title required', text: 'Please enter a project title.' });
      return;
    }
    setSaving(true);
    try {
      const res = await usersApi.addPortfolioItem({
        title:       form.title.trim(),
        description: form.description?.trim() || '',
        image:       form.image?.trim()       || '',
        link:        form.link?.trim()        || '',
        techStack:   form.techText.split(',').map(s => s.trim()).filter(Boolean),
      });
      setProfile(prev => ({ ...prev, portfolio: [...(prev.portfolio || []), res.data] }));
      closeModal();
    } catch (err) {
      swal.error('Failed to add', err.message);
    } finally {
      setSaving(false);
    }
  };

  // ── Portfolio: delete ────────────────────────────────────────────────────
  const handleDeletePortfolio = async (itemId) => {
    const result = await swal.confirm({
      title: 'Remove portfolio item?', text: 'This cannot be undone.', icon: 'warning',
      confirmButtonColor: '#ef4444', confirmButtonText: 'Remove',
    });
    if (!result.isConfirmed) return;
    try {
      await usersApi.deletePortfolioItem(itemId);
      setProfile(prev => ({ ...prev, portfolio: (prev.portfolio || []).filter(p => (p._id || p.id) !== itemId) }));
    } catch (err) {
      swal.error('Failed', err.message);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="w-10 h-10 animate-spin text-indigo-400" />
    </div>
  );

  if (!user?.id) return (
    <div className="max-w-2xl mx-auto mt-10 px-4">
      <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-6 text-center text-amber-300 font-semibold backdrop-blur-sm">Please log in to view your profile.</div>
    </div>
  );

  if (!profile) return (
    <div className="max-w-2xl mx-auto mt-10 px-4">
      <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6 text-center text-rose-300 font-semibold backdrop-blur-sm">Failed to load profile. Please refresh.</div>
    </div>
  );

  const avail   = AVAILABILITY_META[profile.availability] || AVAILABILITY_META['Available'];
  const joined  = profile.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : '—';
  const totalJobs      = profile.totalJobs      || 0;
  const completionRate = profile.completionRate  || 0;
  const totalEarnings  = profile.totalEarnings   || 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">

      {/* ── Hero card ──────────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-white/[0.08] bg-slate-900/60 backdrop-blur-xl shadow-[0_8px_40px_-12px_rgba(0,0,0,0.5)] overflow-hidden">
        

        {/* Identity row */}
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 mb-5">
            {/* Avatar */}
            <div className="shrink-0">
              {profile.profilePicture ? (
                <img src={profile.profilePicture} alt={profile.name}
                  className="w-24 h-24 rounded-2xl object-cover ring-2 ring-white/20 shadow-lg" />
              ) : (
                <div className={`w-24 h-24 rounded-2xl ring-4 ring-white shadow-lg flex items-center justify-center text-white text-3xl font-black ${avatarBg(profile.name)}`}>
                  {initials(profile.name)}
                </div>
              )}
            </div>
            {/* Name / title / badges */}
            <div className="flex-1 min-w-0 sm:pb-1">
              <h1 className="text-2xl font-extrabold text-white leading-none mb-1 truncate">{profile.name}</h1>
              <p className="text-slate-400 text-sm font-medium mb-3 truncate">{profile.professionalTitle || 'Full-Stack Developer'}</p>
              <div className="flex flex-wrap gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border ${avail.cls}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${avail.dot}`} />
                  {profile.availability || 'Available'}
                </span>
                {profile.sellerLevel && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/15 text-amber-300 border border-amber-400/30 text-xs font-semibold rounded-full">
                    <Award className="w-3 h-3" /> {profile.sellerLevel}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded-full shadow-sm">
                  <Code2 className="w-3 h-3" /> Developer
                </span>
              </div>
            </div>
            {/* Rate */}
            {profile.hourlyRate > 0 && (
              <div className="sm:pb-1 shrink-0">
                <span className="text-sm text-slate-500 block text-right">Hourly Rate</span>
                <span className="text-2xl font-extrabold text-emerald-400">
                  ₹{profile.hourlyRate.toLocaleString('en-IN')}
                  <span className="text-sm font-normal text-slate-500">/hr</span>
                </span>
              </div>
            )}
          </div>
          {/* Stats strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatPill icon={Briefcase}  value={totalJobs}      label="Jobs Completed" color="indigo" />
            <StatPill icon={Target}     value={`${completionRate}%`} label="Success Rate"    color="emerald" />
            <StatPill icon={TrendingUp} value={`₹${(totalEarnings/1000).toFixed(0)}K`} label="Total Earned" color="violet" />
            <StatPill icon={Clock}      value={profile.responseTime || '—'} label="Response Time" color="amber" />
          </div>
        </div>
      </div>

      {/* ── Main grid ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-5 items-start">

        {/* ─── LEFT SIDEBAR ────────────────────────────────────────────── */}
        <div className="space-y-4">

          {/* Contact */}
          <div className="rounded-2xl border border-white/[0.08] bg-slate-900/50 backdrop-blur-sm p-5">
            <SectionHeader title="Contact" icon={Mail} onEdit={() => openModal('links')} />
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 text-sm text-slate-300">
                <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                <span className="truncate">{profile.email}</span>
              </div>
              {profile.phone && (
                <div className="flex items-center gap-2.5 text-sm text-slate-300">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>{profile.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-2.5 text-sm text-slate-400">
                <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Joined {joined}</span>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="rounded-2xl border border-white/[0.08] bg-slate-900/50 backdrop-blur-sm p-5">
            <SectionHeader title="Links" icon={Globe} onEdit={() => openModal('links')} />
            <div className="space-y-2">
              {profile.portfolioLink ? (
                <a href={profile.portfolioLink} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 py-2 px-3 bg-white/[0.04] hover:bg-indigo-500/15 border border-white/[0.08] hover:border-indigo-400/30 text-slate-300 hover:text-indigo-300 text-xs font-semibold rounded-xl transition-all">
                  <Globe className="w-3.5 h-3.5" /> Portfolio Website
                </a>
              ) : (
                <button onClick={() => openModal('links')}
                  className="flex items-center gap-2 py-2 px-3 border border-dashed border-white/[0.10] hover:border-indigo-400/40 text-slate-500 hover:text-indigo-400 text-xs font-medium rounded-xl transition-all w-full">
                  <Plus className="w-3.5 h-3.5" /> Add portfolio link
                </button>
              )}
              {profile.githubId ? (
                <a href={`https://github.com/${profile.githubId}`} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl transition-colors border border-white/[0.08]">
                  <Github className="w-3.5 h-3.5" /> {profile.githubId}
                </a>
              ) : (
                <button onClick={() => openModal('links')}
                  className="flex items-center gap-2 py-2 px-3 border border-dashed border-white/[0.10] hover:border-white/[0.20] text-slate-500 hover:text-slate-300 text-xs font-medium rounded-xl transition-all w-full">
                  <Github className="w-3.5 h-3.5" /> Add GitHub username
                </button>
              )}
              {profile.linkedinUrl && (
                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm">
                  <Linkedin className="w-3.5 h-3.5" /> LinkedIn
                </a>
              )}
            </div>
          </div>

          {/* Certifications */}
          {profile.certifications?.length > 0 ? (
            <div className="rounded-2xl border border-white/[0.08] bg-slate-900/50 backdrop-blur-sm p-5">
              <SectionHeader title="Certifications" icon={Award} onEdit={() => openModal('certifications')} />
              <div className="space-y-2">
                {profile.certifications.map((cert, i) => (
                  <div key={i} className="flex items-start gap-2 p-2.5 bg-amber-500/10 rounded-xl border border-amber-400/20">
                    <Award className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-100 leading-snug">{cert.name}</p>
                      {cert.issuer && <p className="text-[10px] text-slate-400">by {cert.issuer}</p>}
                    </div>
                    {cert.credentialUrl && (
                      <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className="shrink-0 text-indigo-500 hover:text-indigo-700">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <button onClick={() => openModal('certifications')}
              className="w-full flex items-center justify-center gap-2 py-3 border border-dashed border-white/[0.10] hover:border-indigo-400/40 text-slate-500 hover:text-indigo-400 text-xs font-semibold rounded-2xl transition-all">
              <Plus className="w-4 h-4" /> Add Certifications
            </button>
          )}

          {/* Languages */}
          {profile.languages?.length > 0 && (
            <div className="rounded-2xl border border-white/[0.08] bg-slate-900/50 backdrop-blur-sm p-5">
              <SectionHeader title="Languages" icon={Activity} />
              <div className="flex flex-wrap gap-2">
                {profile.languages.map((l, i) => (
                  <span key={i} className="px-3 py-1.5 bg-white/[0.04] border border-white/[0.09] text-xs font-medium text-slate-300 rounded-lg">
                    {l.language} <span className="text-slate-500">· {l.proficiency}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ─── MAIN CONTENT ──────────────────────────────────────────────── */}
        <div className="space-y-5 min-w-0">

          {/* About */}
          <div className="rounded-2xl border border-white/[0.08] bg-slate-900/50 backdrop-blur-sm p-6">
            <SectionHeader title="About" icon={Zap} onEdit={() => openModal('overview')} />
            {profile.bio ? (
              <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{profile.bio}</p>
            ) : (
              <button onClick={() => openModal('overview')}
                className="text-slate-500 text-sm italic hover:text-indigo-400 transition-colors">
                + Add a bio to tell clients about yourself…
              </button>
            )}
            {profile.experience && (
              <div className="mt-4 pt-4 border-t border-white/[0.06]">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Experience</p>
                <p className="text-slate-300 text-sm leading-relaxed">{profile.experience}</p>
              </div>
            )}
          </div>

          {/* Skills */}
          <div className="rounded-2xl border border-white/[0.08] bg-slate-900/50 backdrop-blur-sm p-6">
            <SectionHeader title="Skills" icon={Code2} onEdit={() => openModal('skills')} />
            {profile.skills?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill, i) => (
                  <span key={i}
                    className="px-3 py-1.5 bg-indigo-500/15 text-indigo-300 text-sm font-semibold rounded-lg border border-indigo-400/25 hover:bg-indigo-500/25 transition-colors">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <button onClick={() => openModal('skills')}
                className="text-slate-500 text-sm italic hover:text-indigo-400 transition-colors">
                + Add your technical skills…
              </button>
            )}
          </div>

          {/* Portfolio */}
          <div className="rounded-2xl border border-white/[0.08] bg-slate-900/50 backdrop-blur-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-100">
                <ImageIcon className="w-4 h-4 text-indigo-400" /> Portfolio
              </h2>
              <button onClick={() => openModal('addPortfolio')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 text-indigo-300 text-xs font-semibold rounded-lg transition-colors">
                <Plus className="w-3.5 h-3.5" /> Add Project
              </button>
            </div>
            {profile.portfolio?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                {profile.portfolio.map((item) => {
                  const itemId = item._id || item.id;
                  return (
                    <div key={itemId}
                      className="group flex flex-col h-full rounded-xl border border-white/[0.08] bg-slate-950/50 hover:bg-slate-900/80 hover:border-indigo-400/30 transition-all p-4 gap-3 relative">
                      {/* Delete btn */}
                      <button
                        onClick={() => handleDeletePortfolio(itemId)}
                        className="absolute top-3 right-3 p-1.5 bg-slate-900 hover:bg-rose-500/20 border border-white/[0.08] hover:border-rose-400/30 rounded-lg opacity-0 group-hover:opacity-100 transition-all z-10">
                        <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-rose-400" />
                      </button>
                      {/* Header row */}
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center shrink-0">
                          <Code2 className="w-4 h-4 text-indigo-400" />
                        </div>
                        <div className="flex-1 min-w-0 pr-6">
                          <h3 className="text-sm font-bold text-slate-100 leading-snug line-clamp-1">{item.title}</h3>
                          {item.link && (
                            <a href={item.link} target="_blank" rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold mt-0.5 transition-colors">
                              <ExternalLink className="w-2.5 h-2.5" /> View Project
                            </a>
                          )}
                        </div>
                      </div>
                      {/* Description */}
                      {item.description && (
                        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 flex-1">{item.description}</p>
                      )}
                      {/* Tech stack chips */}
                      {item.techStack?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-auto pt-1">
                          {item.techStack.slice(0, 5).map((t, i) => (
                            <span key={i} className="px-2 py-0.5 bg-indigo-500/15 text-indigo-300 border border-indigo-400/20 text-[10px] font-semibold rounded-md">{t}</span>
                          ))}
                          {item.techStack.length > 5 && (
                            <span className="px-2 py-0.5 bg-white/[0.05] text-slate-400 text-[10px] rounded-md">+{item.techStack.length - 5}</span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 border-2 border-dashed border-white/[0.08] rounded-xl">
                <ImageIcon className="w-10 h-10 text-slate-500 mx-auto mb-3" />
                <p className="text-slate-500 text-sm font-medium mb-3">No portfolio projects yet</p>
                <button onClick={() => openModal('addPortfolio')}
                  className="px-4 py-2 bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 text-indigo-300 text-xs font-semibold rounded-lg transition-colors">
                  Add your first project
                </button>
              </div>
            )}
          </div>

          {/* Work History */}
          <div className="rounded-2xl border border-white/[0.08] bg-slate-900/50 backdrop-blur-sm p-6">
            <SectionHeader title="Work History" icon={Briefcase} onEdit={() => openModal('workHistory')} />
            {profile.workHistory?.length > 0 ? (
              <div className="space-y-4">
                {profile.workHistory.map((w, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-400/20 flex items-center justify-center shrink-0">
                      <Briefcase className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-slate-100">{w.role}</p>
                          <p className="text-xs text-slate-400">{w.company}</p>
                        </div>
                        {w.duration && <span className="text-xs text-slate-500 shrink-0">{w.duration}</span>}
                      </div>
                      {w.description && <p className="text-xs text-slate-400 mt-1 leading-relaxed">{w.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <button onClick={() => openModal('workHistory')}
                className="text-slate-500 text-sm italic hover:text-indigo-400 transition-colors">+ Add work experience…</button>
            )}
          </div>

          {/* Education */}
          <div className="rounded-2xl border border-white/[0.08] bg-slate-900/50 backdrop-blur-sm p-6">
            <SectionHeader title="Education" icon={GraduationCap} onEdit={() => openModal('education')} />
            {profile.education?.length > 0 ? (
              <div className="space-y-4">
                {profile.education.map((edu, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/20 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-4 h-4 text-violet-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-100">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</p>
                      <p className="text-xs text-slate-400">{edu.institution}{edu.year ? ` · ${edu.year}` : ''}</p>
                      {edu.description && <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{edu.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <button onClick={() => openModal('education')}
                className="text-slate-500 text-sm italic hover:text-indigo-400 transition-colors">+ Add education…</button>
            )}
          </div>

          {/* Reviews — empty state */}
          <div className="rounded-2xl border border-white/[0.08] bg-slate-900/50 backdrop-blur-sm p-6">
            <SectionHeader title="Client Reviews" icon={Star} />
            <div className="text-center py-8 text-slate-500">
              <Star className="w-8 h-8 mx-auto mb-2 text-slate-700" />
              <p className="text-sm font-medium">Reviews from clients will appear here</p>
              <p className="text-xs mt-1">Complete jobs to earn your first review.</p>
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════════ MODALS ════════════════════ */}

      {/* Overview modal */}
      {modal === 'overview' && (
        <Modal title="Edit Profile" onClose={closeModal} wide>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Full Name</label>
                <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Professional Title</label>
                <input type="text" value={form.professionalTitle} onChange={e => setForm(f => ({ ...f, professionalTitle: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Hourly Rate (₹)</label>
                <input type="number" min="0" value={form.hourlyRate} onChange={e => setForm(f => ({ ...f, hourlyRate: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Availability</label>
                <select value={form.availability} onChange={e => setForm(f => ({ ...f, availability: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition">
                  {AVAILABILITY.map(a => <option key={a} className="bg-slate-900">{a}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Bio</label>
              <textarea rows={4} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                placeholder="Write a compelling bio about yourself..."
                className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition resize-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Experience Summary</label>
              <input type="text" value={form.experience} onChange={e => setForm(f => ({ ...f, experience: e.target.value }))}
                placeholder="e.g. 5 years in full-stack development..."
                className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Profile Picture URL</label>
              <input type="url" value={form.profilePicture} onChange={e => setForm(f => ({ ...f, profilePicture: e.target.value }))}
                placeholder="https://..."
                className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Cover Photo URL</label>
              <input type="url" value={form.coverPhoto} onChange={e => setForm(f => ({ ...f, coverPhoto: e.target.value }))}
                placeholder="https://... (optional banner image)"
                className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={closeModal} className="px-4 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/[0.07] rounded-xl transition-colors">Cancel</button>
              <button onClick={handleSaveOverview} disabled={saving}
                className="flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors shadow-sm disabled:opacity-60">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Changes
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Skills modal */}
      {modal === 'skills' && (
        <Modal title="Edit Skills" onClose={closeModal}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Skills <span className="text-slate-500 font-normal">(comma-separated)</span></label>
              <textarea rows={4} value={form.skillsText} onChange={e => setForm(f => ({ ...f, skillsText: e.target.value }))}
                placeholder="React, Node.js, TypeScript, MongoDB..."
                className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition resize-none" />
            </div>
            {form.skillsText && (
              <div className="flex flex-wrap gap-1.5 p-3 bg-white/[0.04] rounded-xl border border-white/[0.07]">
                {form.skillsText.split(',').map(s => s.trim()).filter(Boolean).map((s, i) => (
                  <span key={i} className="px-2.5 py-1 bg-indigo-500/15 text-indigo-300 text-xs font-semibold rounded-lg border border-indigo-400/25">{s}</span>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={closeModal} className="px-4 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/[0.07] rounded-xl transition-colors">Cancel</button>
              <button onClick={handleSaveSkills} disabled={saving}
                className="flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors shadow-sm disabled:opacity-60">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Links modal */}
      {modal === 'links' && (
        <Modal title="Edit Links & Contact" onClose={closeModal}>
          <div className="space-y-4">
            {[{ key: 'phone', label: 'Phone', ph: '+91 98765 43210', type: 'tel' },
              { key: 'portfolioLink', label: 'Portfolio Website URL', ph: 'https://yoursite.dev', type: 'url' },
              { key: 'githubId', label: 'GitHub Username', ph: 'yourhandle', type: 'text' },
              { key: 'linkedinUrl', label: 'LinkedIn URL', ph: 'https://linkedin.com/in/yourprofile', type: 'url' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-semibold text-slate-400 mb-1">{f.label}</label>
                <input type={f.type} value={form[f.key]} placeholder={f.ph}
                  onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition" />
              </div>
            ))}
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={closeModal} className="px-4 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/[0.07] rounded-xl transition-colors">Cancel</button>
              <button onClick={handleSaveLinks} disabled={saving}
                className="flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors shadow-sm disabled:opacity-60">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Work History modal */}
      {modal === 'workHistory' && (
        <Modal title="Edit Work History" onClose={closeModal} wide>
          <WorkListEditor items={form.items || []} onChange={items => setForm(f => ({ ...f, items }))}
            fields={[
              { key: 'role',        label: 'Job Title',   placeholder: 'e.g. Senior Developer' },
              { key: 'company',     label: 'Company',     placeholder: 'e.g. Acme Corp' },
              { key: 'duration',    label: 'Duration',    placeholder: 'e.g. Jan 2022 – Present' },
              { key: 'description', label: 'Description', placeholder: 'What you did...', textarea: true },
            ]}
            emptyItem={{ role: '', company: '', duration: '', description: '' }}
          />
          <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.06] mt-4">
            <button onClick={closeModal} className="px-4 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/[0.07] rounded-xl transition-colors">Cancel</button>
            <button onClick={() => handleSaveList('workHistory')} disabled={saving}
              className="flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors shadow-sm disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
            </button>
          </div>
        </Modal>
      )}

      {/* Education modal */}
      {modal === 'education' && (
        <Modal title="Edit Education" onClose={closeModal} wide>
          <WorkListEditor items={form.items || []} onChange={items => setForm(f => ({ ...f, items }))}
            fields={[
              { key: 'degree',      label: 'Degree',     placeholder: 'e.g. B.Tech' },
              { key: 'field',       label: 'Field',       placeholder: 'e.g. Computer Science' },
              { key: 'institution', label: 'Institution', placeholder: 'e.g. IIT Delhi' },
              { key: 'year',        label: 'Year',        placeholder: 'e.g. 2018–2022' },
              { key: 'description', label: 'Description', placeholder: 'Optional...', textarea: true },
            ]}
            emptyItem={{ degree: '', field: '', institution: '', year: '', description: '' }}
          />
          <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.06] mt-4">
            <button onClick={closeModal} className="px-4 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/[0.07] rounded-xl transition-colors">Cancel</button>
            <button onClick={() => handleSaveList('education')} disabled={saving}
              className="flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors shadow-sm disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
            </button>
          </div>
        </Modal>
      )}

      {/* Certifications modal */}
      {modal === 'certifications' && (
        <Modal title="Edit Certifications" onClose={closeModal} wide>
          <WorkListEditor items={form.items || []} onChange={items => setForm(f => ({ ...f, items }))}
            fields={[
              { key: 'name',          label: 'Certification Name', placeholder: 'e.g. AWS Certified Developer' },
              { key: 'issuer',        label: 'Issued By',           placeholder: 'e.g. Amazon Web Services' },
              { key: 'credentialUrl', label: 'Credential URL',      placeholder: 'https://...' },
            ]}
            emptyItem={{ name: '', issuer: '', credentialUrl: '' }}
          />
          <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.06] mt-4">
            <button onClick={closeModal} className="px-4 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/[0.07] rounded-xl transition-colors">Cancel</button>
            <button onClick={() => handleSaveList('certifications')} disabled={saving}
              className="flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors shadow-sm disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
            </button>
          </div>
        </Modal>
      )}

      {/* Add Portfolio modal */}
      {modal === 'addPortfolio' && (
        <Modal title="Add Portfolio Project" onClose={closeModal} wide>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Project Title *</label>
              <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="e.g. E-commerce Platform"
                className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Description</label>
              <textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="What problem does this project solve?"
                className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition resize-none" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Project URL</label>
                <input type="url" value={form.link} onChange={e => setForm(f => ({ ...f, link: e.target.value }))}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Screenshot URL</label>
                <input type="url" value={form.image} onChange={e => setForm(f => ({ ...f, image: e.target.value }))}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Tech Stack <span className="text-slate-500 font-normal">(comma-separated)</span></label>
              <input type="text" value={form.techText} onChange={e => setForm(f => ({ ...f, techText: e.target.value }))}
                placeholder="React, Node.js, PostgreSQL..."
                className="w-full px-3 py-2 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={closeModal} className="px-4 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/[0.07] rounded-xl transition-colors">Cancel</button>
              <button onClick={handleAddPortfolio} disabled={saving}
                className="flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors shadow-sm disabled:opacity-60">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Add Project
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── Generic list editor ───────────────────────────────────────────────────
function WorkListEditor({ items, onChange, fields, emptyItem }) {
  const addItem    = () => onChange([...items, { ...emptyItem }]);
  const removeItem = index => onChange(items.filter((_, i) => i !== index));
  const updateItem = (index, key, value) => {
    const next = [...items]; next[index] = { ...next[index], [key]: value }; onChange(next);
  };
  return (
    <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-1">
      {items.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed border-white/[0.08] rounded-xl text-slate-500 text-sm">No entries yet. Click "Add" below.</div>
      )}
      {items.map((item, index) => (
        <div key={index} className="p-4 border border-white/[0.08] rounded-xl space-y-3 bg-slate-900/50 relative">
          <button onClick={() => removeItem(index)}
            className="absolute top-3 right-3 p-1 hover:bg-rose-500/15 hover:text-rose-400 text-slate-500 rounded-lg transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {fields.filter(f => !f.textarea).map(f => (
              <div key={f.key}>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{f.label}</label>
                <input type="text" value={item[f.key] || ''} placeholder={f.placeholder}
                  onChange={e => updateItem(index, f.key, e.target.value)}
                  className="w-full px-3 py-1.5 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-lg focus:ring-2 focus:ring-indigo-500/40 outline-none transition" />
              </div>
            ))}
          </div>
          {fields.filter(f => f.textarea).map(f => (
            <div key={f.key}>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{f.label}</label>
              <textarea rows={2} value={item[f.key] || ''} placeholder={f.placeholder}
                onChange={e => updateItem(index, f.key, e.target.value)}
                className="w-full px-3 py-1.5 text-sm bg-slate-900/60 border border-white/[0.10] text-slate-100 placeholder-slate-500 rounded-lg focus:ring-2 focus:ring-indigo-500/40 outline-none transition resize-none" />
            </div>
          ))}
        </div>
      ))}
      <button onClick={addItem}
        className="w-full flex items-center justify-center gap-2 py-2.5 border border-dashed border-indigo-400/30 hover:border-indigo-400/50 text-indigo-400 hover:text-indigo-300 text-sm font-semibold rounded-xl transition-all hover:bg-indigo-500/10">
        <Plus className="w-4 h-4" /> Add Entry
      </button>
    </div>
  );
}
