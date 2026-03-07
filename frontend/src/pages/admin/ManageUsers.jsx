import { useEffect, useState } from 'react';
import { usersApi } from '../../lib/api';
import { Search, Users } from 'lucide-react';

const ROLE_STYLE = {
  CLIENT:    { badge: 'bg-emerald-100 text-emerald-700', avatar: 'bg-emerald-500' },
  DEVELOPER: { badge: 'bg-violet-100 text-violet-700',  avatar: 'bg-violet-500'  },
  ADMIN:     { badge: 'bg-rose-100 text-rose-700',      avatar: 'bg-rose-500'    },
};
const avatarBg = r => ROLE_STYLE[r]?.avatar ?? 'bg-slate-400';
const initials = n => (n||'').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)||'?';
const statusCls = s => s?.toLowerCase()==='active' ? 'bg-emerald-100 text-emerald-700' : s?.toLowerCase()==='suspended' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500';

export default function ManageUsers() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [filter, setFilter]   = useState('ALL');

  useEffect(() => {
    usersApi.getAll().then(r=>setUsers(r.data||[])).catch(console.error).finally(()=>setLoading(false));
  }, []);

  const filtered = users.filter(u =>
    (filter==='ALL' || u.role===filter) &&
    (!search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"/></div>;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-900">Manage Users</h1>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or email..."
            className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
        </div>
        <div className="flex gap-2">
          {['ALL','CLIENT','DEVELOPER','ADMIN'].map(r=>(
            <button key={r} onClick={()=>setFilter(r)}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-colors ${filter===r?'bg-indigo-600 text-white':'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 text-center py-16">
          <Users className="w-12 h-12 text-slate-200 mx-auto mb-4"/>
          <p className="text-slate-400">No users found</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['#','User','Email','Role','Status','Phone','Joined'].map(h=>(
                    <th key={h} className="text-left px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((u, idx) => {
                  const rc = ROLE_STYLE[u.role] || { badge: 'bg-slate-100 text-slate-600', avatar: 'bg-slate-400' };
                  return (
                  <tr key={u._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-3.5 text-slate-400 text-xs">{idx+1}</td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarBg(u.role)}`}>
                          {initials(u.name)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 leading-tight">{u.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 text-xs">{u.email}</td>
                    <td className="px-6 py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${rc.badge}`}>{u.role}</span>
                    </td>
                    <td className="px-6 py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${statusCls(u.status)}`}>{u.status||'active'}</span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-400 text-xs">{u.phone || '—'}</td>
                    <td className="px-6 py-3.5 text-slate-400 text-xs">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 text-xs text-slate-500">
            Showing {filtered.length} of {users.length} users
          </div>
        </div>
      )}
    </div>
  );
}
