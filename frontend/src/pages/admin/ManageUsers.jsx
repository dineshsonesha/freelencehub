import { useEffect, useState } from 'react';
import { usersApi } from '../../lib/api';
import { Search, Users, X, Eye, ShieldOff, ShieldCheck, Star, Briefcase, MapPin, Mail, Phone, Calendar } from 'lucide-react';
import { useAppTheme } from '../../context/ThemeContext';

const ROLES = ['ALL', 'CLIENT', 'DEVELOPER'];

const ROLE_META_D = {
  CLIENT:    { bg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25', avatar: 'bg-emerald-600', dot: 'bg-emerald-400' },
  DEVELOPER: { bg: 'bg-violet-500/15  text-violet-300  border-violet-500/25',  avatar: 'bg-violet-600',  dot: 'bg-violet-400'  },
  ADMIN:     { bg: 'bg-amber-500/15   text-amber-300   border-amber-500/25',   avatar: 'bg-amber-600',   dot: 'bg-amber-400'   },
};
const ROLE_META_L = {
  CLIENT:    { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', avatar: 'bg-emerald-500', dot: 'bg-emerald-500' },
  DEVELOPER: { bg: 'bg-violet-50  text-violet-700  border-violet-200',  avatar: 'bg-violet-500',  dot: 'bg-violet-500'  },
  ADMIN:     { bg: 'bg-amber-50   text-amber-700   border-amber-200',   avatar: 'bg-amber-500',   dot: 'bg-amber-500'   },
};
const roleMeta  = r => ROLE_META_D[r] ?? { bg: 'bg-slate-500/15 text-slate-400 border-slate-500/25', avatar: 'bg-slate-500', dot: 'bg-slate-400' };
const initials  = n => (n || '').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
const fmtDate   = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';
const getAvatar = (u) => u?.profilePicture || u?.photoURL || u?.picture || u?.avatar || u?.googleImage || u?.googlePhotoUrl || '';

const FILTER_META = {
  ALL:       { label: 'All',       textL: 'text-amber-600',   textD: 'text-amber-400',   badgeL: 'bg-amber-100 text-amber-600',     badgeD: 'bg-amber-500/20 text-amber-300'    },
  CLIENT:    { label: 'Client',    textL: 'text-emerald-600', textD: 'text-emerald-400', badgeL: 'bg-emerald-100 text-emerald-600', badgeD: 'bg-emerald-500/20 text-emerald-300' },
  DEVELOPER: { label: 'Developer', textL: 'text-violet-600',  textD: 'text-violet-400',  badgeL: 'bg-violet-100 text-violet-600',   badgeD: 'bg-violet-500/20 text-violet-300'  },
};

function ProfileModal({ user, onClose }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = user.role === 'CLIENT'
      ? usersApi.getClientPublicProfile(user._id)
      : usersApi.getDeveloperPublicProfile(user._id);
    fetch.then(r => setProfile(r.data)).catch(console.error).finally(() => setLoading(false));
  }, [user._id, user.role]);

  const rm = roleMeta(user.role);
  const avatarSrc = getAvatar(user);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg rounded-2xl border border-white/[0.08] bg-[#0f172a] shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="relative h-20 bg-gradient-to-r from-slate-800 to-slate-700">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
          >
            <X className="w-4 h-4 text-slate-300" />
          </button>
        </div>

        <div className="px-6 pb-5">
          {avatarSrc ? (
            <img src={avatarSrc} alt="User" className="w-16 h-16 rounded-2xl border-4 border-[#0f172a] -mt-8 object-cover shadow-sm bg-[#0f172a] z-10 relative"
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=0f172a&color=ffffff&size=128`; }} />
          ) : (
            <div className={`w-16 h-16 rounded-2xl border-4 border-[#0f172a] -mt-8 flex items-center justify-center text-white text-xl font-bold relative z-10 ${rm.avatar}`}>
              {initials(user.name)}
            </div>
          )}

          <div className="mt-3 flex items-start justify-between">
            <div>
              <h2 className="text-slate-100 font-bold text-lg leading-tight">{user.name}</h2>
              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border mt-1 ${rm.bg}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${rm.dot}`} />
                {user.role}
              </span>
            </div>
            <span className={`mt-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${user.isActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
              {user.isActive ? 'Active' : 'Blocked'}
            </span>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Mail className="w-4 h-4 text-slate-600 shrink-0" />
              {user.email}
            </div>
            {user.phone && (
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Phone className="w-4 h-4 text-slate-600 shrink-0" />
                {user.phone}
              </div>
            )}
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Calendar className="w-4 h-4 text-slate-600 shrink-0" />
              Joined {fmtDate(user.createdAt)}
            </div>
          </div>

          {loading ? (
            <div className="mt-5 grid grid-cols-3 gap-3 animate-pulse">
              {[...Array(3)].map((_, i) => <div key={i} className="h-14 rounded-xl bg-white/5" />)}
            </div>
          ) : profile && (
            <>
              {user.role === 'CLIENT' && (
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {[
                    { label: 'Jobs Posted', value: profile.stats?.totalJobsPosted ?? 0, icon: <Briefcase className="w-4 h-4" /> },
                    { label: 'Completed',   value: profile.stats?.completedJobs ?? 0,   icon: <ShieldCheck className="w-4 h-4" /> },
                    { label: 'Active',      value: profile.stats?.activeJobs ?? 0,       icon: <Star className="w-4 h-4" /> },
                  ].map(s => (
                    <div key={s.label} className="rounded-xl bg-white/[0.04] border border-white/[0.06] p-3 text-center">
                      <div className="text-slate-500 flex justify-center mb-1">{s.icon}</div>
                      <p className="text-slate-100 font-bold text-lg leading-tight">{s.value}</p>
                      <p className="text-slate-500 text-[10px] mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>
              )}
              {user.role === 'DEVELOPER' && (
                <div className="mt-5 space-y-3">
                  {profile.profile?.skills?.length > 0 && (
                    <div>
                      <p className="text-slate-500 text-[10px] uppercase tracking-widest mb-2">Skills</p>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.profile.skills.slice(0, 10).map(s => (
                          <span key={s} className="px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-400 text-[11px] border border-violet-500/20">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {profile.profile?.location && (
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                      <MapPin className="w-4 h-4 text-slate-600 shrink-0" />
                      {profile.profile.location}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Rating', value: profile.stats?.averageRating ? profile.stats.averageRating.toFixed(1) : '—' },
                      { label: 'Reviews', value: profile.stats?.totalReviews ?? 0 },
                    ].map(s => (
                      <div key={s.label} className="rounded-xl bg-white/[0.04] border border-white/[0.06] p-3 text-center">
                        <p className="text-slate-100 font-bold text-lg">{s.value}</p>
                        <p className="text-slate-500 text-[10px] mt-0.5">{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ManageUsers() {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [filter,  setFilter]  = useState('ALL');
  const [blocking, setBlocking] = useState(null);  // id of user being toggled
  const [viewUser, setViewUser] = useState(null);  // user object for profile modal

  const { mode } = useAppTheme();
  const isDark = mode === 'dark';
  const roleMeta_t = r => (isDark ? ROLE_META_D : ROLE_META_L)[r] ??
    (isDark
      ? { bg: 'bg-slate-500/15 text-slate-400 border-slate-500/25', avatar: 'bg-slate-500', dot: 'bg-slate-400' }
      : { bg: 'bg-slate-100 text-slate-600 border-slate-200',        avatar: 'bg-slate-400', dot: 'bg-slate-400' });

  useEffect(() => {
    usersApi.getAll().then(r => setUsers(r.data || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(u =>
    (filter === 'ALL' || u.role === filter) &&
    (!search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()))
  );

  const countOf = r => r === 'ALL' ? users.length : users.filter(u => u.role === r).length;

  const handleToggleBlock = async (u) => {
    setBlocking(u._id);
    try {
      const res = await usersApi.toggleBlock(u._id);
      setUsers(prev => prev.map(x => x._id === u._id ? { ...x, isActive: res.data.isActive } : x));
    } catch (e) {
      console.error(e);
    } finally {
      setBlocking(null);
    }
  };

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      <div className="flex gap-3">
        <div className={`h-10 flex-1 rounded-xl ${isDark ? 'bg-white/[0.05]' : 'bg-slate-100'}`} />
        <div className={`h-10 w-56 rounded-2xl ${isDark ? 'bg-white/[0.04]' : 'bg-slate-100'}`} />
      </div>
      <div className={`rounded-2xl overflow-hidden ${isDark ? 'border border-white/[0.07] bg-[#0a1628]' : 'border border-slate-200 bg-white'}`}>
        {[...Array(6)].map((_, i) => (
          <div key={i} className={`flex items-center gap-4 px-6 py-4 border-b ${isDark ? 'border-white/[0.05]' : 'border-slate-100'}`}>
            <div className={`w-9 h-9 rounded-full shrink-0 ${isDark ? 'bg-white/[0.07]' : 'bg-slate-100'}`} />
            <div className="flex-1 space-y-1.5">
              <div className={`h-3.5 w-36 rounded ${isDark ? 'bg-white/[0.07]' : 'bg-slate-100'}`} />
              <div className={`h-3 w-52 rounded ${isDark ? 'bg-white/[0.04]' : 'bg-slate-100'}`} />
            </div>
            <div className={`h-5 w-16 rounded-full ${isDark ? 'bg-white/[0.07]' : 'bg-slate-100'}`} />
            <div className={`h-7 w-20 rounded-lg ${isDark ? 'bg-white/[0.07]' : 'bg-slate-100'}`} />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {viewUser && <ProfileModal user={viewUser} onClose={() => setViewUser(null)} />}

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or email…"
              className={`w-full pl-10 pr-9 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition ${
                isDark
                  ? 'border-white/[0.08] bg-white/[0.05] text-slate-200 placeholder-slate-500 focus:ring-amber-500/40 focus:border-amber-500/50'
                  : 'border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:ring-indigo-500/30 focus:border-indigo-400 shadow-sm'
              }`}
            />
            {search && (
              <button onClick={() => setSearch('')} className={`absolute right-3 top-1/2 -translate-y-1/2 transition ${isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className={`flex items-center gap-1 p-1 rounded-xl border shrink-0 ${
            isDark ? 'bg-slate-800/60 border-slate-700/50' : 'bg-slate-100 border-slate-200'
          }`}>
            {ROLES.map(r => {
              const fm = FILTER_META[r];
              const isActive = filter === r;
              const activeText  = isDark ? fm.textD  : fm.textL;
              const activeBadge = isDark ? fm.badgeD : fm.badgeL;
              return (
                <button
                  key={r}
                  onClick={() => setFilter(r)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                    isActive
                      ? `${isDark ? 'bg-slate-700 shadow-sm shadow-slate-900/50' : 'bg-white shadow-sm'} ${activeText}`
                      : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {fm.label}
                  <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                    isActive ? activeBadge : isDark ? 'bg-slate-700/60 text-slate-400' : 'bg-slate-200 text-slate-500'
                  }`}>
                    {countOf(r)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className={`flex flex-col items-center py-20 gap-3 rounded-2xl border ${isDark ? 'border-white/[0.07] bg-[#0a1628]' : 'border-slate-200 bg-white shadow-sm'}`}>
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-amber-400" />
            </div>
            <p className={`font-medium text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>No users found</p>
            <p className={`text-xs ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>Try a different search or filter</p>
          </div>
        ) : (
          <div className={`rounded-2xl overflow-hidden ${isDark ? 'border border-white/[0.07] bg-[#0a1628]' : 'border border-slate-200 bg-white shadow-sm'}`}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[800px]">
                <thead>
                  <tr className={`border-b ${isDark ? 'border-white/[0.06] bg-white/[0.025]' : 'border-slate-200 bg-slate-50'}`}>
                    {['#', 'User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                      <th key={h} className={`text-center px-5 py-3.5 text-[10px] font-bold uppercase tracking-[0.12em] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        <div className="w-full flex justify-center">{h}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u, idx) => {
                    const rm = roleMeta_t(u.role);
                    const isBlocked = u.isActive === false;
                    const avatarSrc = getAvatar(u);
                    return (
                      <tr key={u._id} className={`transition-colors ${idx < filtered.length - 1 ? (isDark ? 'border-b border-white/[0.05]' : 'border-b border-slate-100') : ''} ${isDark ? 'hover:bg-white/[0.025]' : 'hover:bg-slate-50'}`}>

                        <td className={`px-5 py-4 text-xs font-mono w-10 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>{idx + 1}</td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {avatarSrc ? (
                              <img src={avatarSrc} alt="User" className="w-9 h-9 rounded-full object-cover shrink-0 shadow-sm"
                                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || 'User')}&background=334155&color=ffffff&size=72`; }} />
                            ) : (
                              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${rm.avatar}`}>
                                {initials(u.name)}
                              </div>
                            )}
                            <p className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>{u.name}</p>
                          </div>
                        </td>

                        <td className={`px-5 py-4 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{u.email}</td>

                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${rm.bg}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${rm.dot}`} />
                            {u.role}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            isBlocked
                              ? isDark ? 'bg-rose-500/15 text-rose-300 border-rose-500/25' : 'bg-rose-50 text-rose-700 border-rose-200'
                              : isDark ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}>
                            {isBlocked ? 'Blocked' : 'Active'}
                          </span>
                        </td>

                        <td className={`px-5 py-4 text-xs whitespace-nowrap ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>{fmtDate(u.createdAt)}</td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            {(u.role === 'CLIENT' || u.role === 'DEVELOPER') && (
                              <button
                                onClick={() => setViewUser(u)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all border ${
                                  isDark
                                    ? 'bg-white/[0.06] border-white/[0.10] text-slate-300 hover:bg-amber-500/15 hover:text-amber-300 hover:border-amber-500/30 hover:shadow-[0_0_16px_rgba(245,158,11,0.2)]'
                                    : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200'
                                }`}
                              >
                                <Eye className="w-3.5 h-3.5" />
                                View
                              </button>
                            )}

                            {u.role !== 'ADMIN' && (
                              <button
                                onClick={() => handleToggleBlock(u)}
                                disabled={blocking === u._id}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all border ${
                                  blocking === u._id
                                    ? isDark ? 'opacity-50 cursor-not-allowed bg-white/[0.04] border-white/[0.08] text-slate-500' : 'opacity-50 cursor-not-allowed bg-slate-100 border-slate-200 text-slate-400'
                                    : isBlocked
                                    ? isDark ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]' : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-500 hover:shadow-[0_4px_16px_rgba(16,185,129,0.25)]'
                                    : isDark ? 'bg-rose-500/15 border-rose-500/30 text-rose-400 hover:bg-rose-500 hover:text-white hover:border-rose-500 hover:shadow-[0_0_20px_rgba(244,63,94,0.3)]' : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-600 hover:text-white hover:border-rose-500 hover:shadow-[0_4px_16px_rgba(244,63,94,0.25)]'
                                }`}
                              >
                                {blocking === u._id ? (
                                  <span className="w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin" />
                                ) : isBlocked ? (
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                ) : (
                                  <ShieldOff className="w-3.5 h-3.5" />
                                )}
                                {isBlocked ? 'Unblock' : 'Block'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className={`px-5 py-3 border-t flex items-center justify-between ${isDark ? 'border-white/[0.05] bg-white/[0.02]' : 'border-slate-100 bg-slate-50'}`}>
              <p className={`text-xs ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>
                Showing <span className={`font-semibold ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>{filtered.length}</span> of <span className={`font-semibold ${isDark ? 'text-slate-400' : 'text-slate-700'}`}>{users.length}</span> users
              </p>
              {filter !== 'ALL' && (
                <button onClick={() => setFilter('ALL')} className={`text-xs transition-colors flex items-center gap-1 ${isDark ? 'text-slate-500 hover:text-amber-400' : 'text-slate-400 hover:text-amber-600'}`}>
                  <X className="w-3 h-3" /> Clear filter
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

