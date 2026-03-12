import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { usersApi } from '../../lib/api';
import {
  Loader2, Mail, Phone, Globe, Github, Code2, CheckCircle2, XCircle,
  Clock, Calendar, ChevronRight, ArrowLeft, IndianRupee, Star, Briefcase,
  Award, BarChart2, ImageIcon, ExternalLink, TrendingUp,
} from 'lucide-react';

// ── Helpers ────────────────────────────────────────────────────────────────
const avatarBg = n => {
  const p = ['bg-violet-500','bg-purple-500','bg-sky-500','bg-teal-500','bg-amber-500','bg-rose-500'];
  return p[(n?.charCodeAt(0)||0) % p.length];
};
const initials = n => (n||'').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2) || '?';
const fmt = d => d ? new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) : '—';

export default function DeveloperProfileView() {
  const { developerId } = useParams();
  const navigate = useNavigate();

  const [developer, setDeveloper] = useState(null);
  const [profile, setProfile]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [tab, setTab]             = useState('about');

  useEffect(() => {
    if (!developerId) return;
    setLoading(true);
    usersApi.getDeveloperPublicProfile(developerId)
      .then(resp => {
        const u = resp?.data?.user;
        const p = resp?.data?.profile;
        if (!u) { setError('Developer not found'); return; }
        setDeveloper(u);
        setProfile(p || {});
      })
      .catch(err => setError(err.message || 'Failed to load profile'))
      .finally(() => setLoading(false));
  }, [developerId]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
    </div>
  );

  if (error) return (
    <div className="max-w-2xl mx-auto mt-10 px-4">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 mb-4 font-semibold">
        <ArrowLeft className="w-4 h-4"/> Back
      </button>
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-600">
        <XCircle className="w-10 h-10 mx-auto mb-2 text-red-400"/>
        <p className="font-bold">{error}</p>
      </div>
    </div>
  );

  const memberSince = developer?.createdAt
    ? new Date(developer.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : 'N/A';

  const availabilityMeta = {
    Available:     { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: <CheckCircle2 className="w-3.5 h-3.5"/> },
    Busy:          { cls: 'bg-amber-50 text-amber-700 border-amber-200',       icon: <Clock className="w-3.5 h-3.5"/> },
    'Not Available':{ cls: 'bg-rose-50 text-rose-700 border-rose-200',         icon: <XCircle className="w-3.5 h-3.5"/> },
  };
  const avail = availabilityMeta[profile?.availability] || availabilityMeta['Available'];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">

      {/* ── Breadcrumb ──────────────────────────────────────────────── */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-400">
        <Link to="/client/my-jobs" className="hover:text-indigo-600 font-semibold">My Jobs</Link>
        <ChevronRight className="w-3 h-3 text-slate-300"/>
        <span className="text-slate-500 font-semibold">Developer Profile</span>
      </nav>

      {/* ── Main grid ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-5">

        {/* ─── LEFT SIDEBAR ──────────────────────────────────────── */}
        <div className="space-y-4">

          {/* Avatar + Identity card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center">
            {/* Avatar */}
            <div className="flex justify-center mb-4">
              {developer.profilePicture ? (
                <img src={developer.profilePicture} alt={developer.name}
                  className="w-24 h-24 rounded-2xl object-cover ring-4 ring-indigo-100 shadow-lg"/>
              ) : (
                <div className={`w-24 h-24 rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-lg ring-4 ring-indigo-100 ${avatarBg(developer.name)}`}>
                  {initials(developer.name)}
                </div>
              )}
            </div>

            <h1 className="text-xl font-extrabold text-slate-900 mb-1">{developer.name}</h1>
            {profile?.professionalTitle && (
              <p className="text-sm text-slate-500 font-medium mb-3">{profile.professionalTitle}</p>
            )}

            {/* Role badge */}
            <div className="flex justify-center mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded-full shadow-sm">
                <Code2 className="w-3 h-3"/> Developer
              </span>
            </div>

            {/* Availability */}
            {profile?.availability && (
              <div className="flex justify-center mb-3">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border ${avail.cls}`}>
                  {avail.icon}{profile.availability}
                </span>
              </div>
            )}

            {/* Hourly rate */}
            {profile?.hourlyRate > 0 && (
              <div className="mt-3 flex items-center justify-center gap-1 text-sm text-slate-600 font-semibold">
                <IndianRupee className="w-3.5 h-3.5 text-emerald-500"/>
                <span className="text-base font-extrabold text-emerald-600">{profile.hourlyRate.toLocaleString('en-IN')}</span>
                <span className="text-slate-400 font-normal text-xs">/ hr</span>
              </div>
            )}
          </div>

          {/* Contact & Links */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Contact & Links</p>

            {developer.email && (
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <Mail className="w-4 h-4 text-slate-400 shrink-0"/>
                <span className="truncate">{developer.email}</span>
              </div>
            )}
            {developer.phone && (
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <Phone className="w-4 h-4 text-slate-400 shrink-0"/>
                <span>{developer.phone}</span>
              </div>
            )}
            <div className="flex items-center gap-2.5 text-sm text-slate-500">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0"/>
              <span>Joined {memberSince}</span>
            </div>

            {(profile?.portfolioLink || profile?.githubId || profile?.linkedinUrl) && (
              <div className="pt-2 space-y-2">
                {profile?.portfolioLink && (
                  <a href={profile.portfolioLink} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 py-2 px-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-slate-600 hover:text-indigo-600 text-xs font-semibold rounded-xl transition-all">
                    <Globe className="w-3.5 h-3.5"/> Portfolio Website
                  </a>
                )}
                {profile?.githubId && (
                  <a href={`https://github.com/${profile.githubId}`} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 py-2 px-3 bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm">
                    <Github className="w-3.5 h-3.5"/> GitHub: {profile.githubId}
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Stats card */}
          {(profile?.totalJobs > 0 || profile?.completionRate > 0 || profile?.sellerLevel) && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Stats</p>
              <div className="space-y-2.5">
                {profile?.sellerLevel && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1.5"><Award className="w-3.5 h-3.5"/>Level</span>
                    <span className="font-bold text-indigo-600">{profile.sellerLevel}</span>
                  </div>
                )}
                {profile?.totalJobs > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5"/>Jobs done</span>
                    <span className="font-bold text-slate-700">{profile.totalJobs}</span>
                  </div>
                )}
                {profile?.completionRate > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1.5"><BarChart2 className="w-3.5 h-3.5"/>Completion</span>
                    <span className="font-bold text-emerald-600">{profile.completionRate}%</span>
                  </div>
                )}
                {profile?.responseTime && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5"/>Response</span>
                    <span className="font-semibold text-slate-600">{profile.responseTime}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ─── MAIN CONTENT ──────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

          {/* Tab bar */}
          <div className="flex border-b border-slate-100 bg-slate-50/60">
            {[
              { key: 'about',     label: 'About' },
              { key: 'skills',    label: 'Skills' },
              ...(profile?.workHistory?.length > 0 ? [{ key: 'experience', label: 'Experience' }] : []),
              ...(profile?.portfolio?.length > 0   ? [{ key: 'portfolio',  label: `Portfolio (${profile.portfolio.length})` }] : []),
            ].map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`px-6 py-3.5 text-sm font-semibold transition-colors border-b-2 ${
                  tab === t.key
                    ? 'border-indigo-500 text-indigo-600 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}>
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-6">

            {/* ── ABOUT TAB ──────────────────────────────────────── */}
            {tab === 'about' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-base font-bold text-slate-800 mb-3">About</h2>
                  <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
                    {profile?.bio || <span className="text-slate-400 italic">No bio provided.</span>}
                  </p>
                </div>

                {profile?.experience && (
                  <div>
                    <h2 className="text-base font-bold text-slate-800 mb-2">Experience Summary</h2>
                    <p className="text-slate-600 text-sm leading-relaxed">{profile.experience}</p>
                  </div>
                )}

                {/* Education */}
                {profile?.education?.length > 0 && (
                  <div>
                    <h2 className="text-base font-bold text-slate-800 mb-3">Education</h2>
                    <div className="space-y-3">
                      {profile.education.map((edu, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                            <Star className="w-4 h-4 text-indigo-400"/>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{edu.degree} {edu.field && `in ${edu.field}`}</p>
                            <p className="text-xs text-slate-500">{edu.institution} {edu.year && `· ${edu.year}`}</p>
                            {edu.description && <p className="text-xs text-slate-400 mt-0.5">{edu.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Certifications */}
                {profile?.certifications?.length > 0 && (
                  <div>
                    <h2 className="text-base font-bold text-slate-800 mb-3">Certifications</h2>
                    <div className="space-y-2">
                      {profile.certifications.map((cert, i) => (
                        <div key={i} className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <Award className="w-4 h-4 text-amber-500 shrink-0"/>
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{cert.name}</p>
                            {cert.issuer && <p className="text-xs text-slate-500">by {cert.issuer}</p>}
                          </div>
                          {cert.credentialUrl && (
                            <a href={cert.credentialUrl} target="_blank" rel="noreferrer"
                              className="ml-auto text-xs text-indigo-500 hover:underline font-semibold">View</a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── SKILLS TAB ──────────────────────────────────────── */}
            {tab === 'skills' && (
              <div>
                <h2 className="text-base font-bold text-slate-800 mb-4">Technical Skills</h2>
                {(profile?.skills || []).length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((skill, i) => (
                      <span key={i}
                        className="px-3 py-1.5 bg-indigo-50 text-indigo-700 text-sm font-semibold rounded-lg border border-indigo-100">
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm italic">No skills listed.</p>
                )}

                {/* Languages */}
                {profile?.languages?.length > 0 && (
                  <div className="mt-6">
                    <h2 className="text-base font-bold text-slate-800 mb-3">Languages</h2>
                    <div className="flex flex-wrap gap-2">
                      {profile.languages.map((l, i) => (
                        <span key={i} className="px-3 py-1.5 bg-slate-50 text-slate-700 text-sm font-medium rounded-lg border border-slate-200">
                          {l.language} <span className="text-slate-400">· {l.proficiency}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── EXPERIENCE TAB ──────────────────────────────────── */}
            {tab === 'experience' && (
              <div>
                <h2 className="text-base font-bold text-slate-800 mb-4">Work History</h2>
                {(profile?.workHistory || []).length > 0 ? (
                  <div className="space-y-4">
                    {profile.workHistory.map((w, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                          <Briefcase className="w-4 h-4 text-indigo-400"/>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-slate-800">{w.role}</p>
                              <p className="text-xs text-slate-500">{w.company}</p>
                            </div>
                            {w.duration && (
                              <span className="text-xs text-slate-400 shrink-0">{w.duration}</span>
                            )}
                          </div>
                          {w.description && <p className="text-xs text-slate-500 mt-1 leading-relaxed">{w.description}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm italic">No work history added.</p>
                )}
              </div>
            )}

            {/* ── PORTFOLIO TAB ─────────────────────────────────── */}
            {tab === 'portfolio' && (
              <div>
                <h2 className="text-base font-bold text-slate-800 mb-4">Portfolio Projects</h2>
                {profile?.portfolio?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                    {profile.portfolio.map((item, i) => (
                      <div key={item._id || i}
                        className="flex flex-col h-full rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-white hover:shadow-md hover:border-indigo-200 transition-all p-4 gap-3">
                        {/* Header: icon + title + link */}
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center shrink-0">
                            <Code2 className="w-4 h-4 text-indigo-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-bold text-slate-800 leading-snug line-clamp-1">{item.title}</h3>
                            {item.link && (
                              <a href={item.link} target="_blank" rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-indigo-500 hover:text-indigo-700 font-semibold mt-0.5 transition-colors">
                                <ExternalLink className="w-2.5 h-2.5" /> View Project
                              </a>
                            )}
                          </div>
                        </div>
                        {/* Description */}
                        {item.description && (
                          <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 flex-1">{item.description}</p>
                        )}
                        {/* Tech stack */}
                        {item.techStack?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-auto pt-1">
                            {item.techStack.slice(0, 5).map((t, ti) => (
                              <span key={ti} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-100 text-[10px] font-semibold rounded-md">{t}</span>
                            ))}
                            {item.techStack.length > 5 && (
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-400 text-[10px] rounded-md">+{item.techStack.length - 5}</span>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm italic">No portfolio projects shared yet.</p>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
