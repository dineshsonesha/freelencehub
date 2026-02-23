import { useEffect, useState } from 'react';
import { usersApi } from '../../lib/api';
import { Search, Users } from 'lucide-react';

const ROLE_STYLE = {
  CLIENT:'bg-blue-100 text-blue-700', DEVELOPER:'bg-purple-100 text-purple-700', ADMIN:'bg-red-100 text-red-700'
};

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

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"/></div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-900">Manage Users</h1>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or email..."
            className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
        </div>
        <div className="flex gap-2">
          {['ALL','CLIENT','DEVELOPER','ADMIN'].map(r=>(
            <button key={r} onClick={()=>setFilter(r)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${filter===r?'bg-blue-600 text-white':'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'}`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 text-center py-16">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-4"/>
          <p className="text-slate-500">No users found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {['#','Name','Email','Role','Phone','Joined'].map(h=>(
                    <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u, idx) => (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 text-slate-400 font-mono text-xs">{idx+1}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-slate-100 rounded-full flex items-center justify-center">
                          <span className="text-xs font-semibold text-slate-600">{u.name?.[0]?.toUpperCase()}</span>
                        </div>
                        <span className="font-medium text-slate-800">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-slate-500">{u.email}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${ROLE_STYLE[u.role]||'bg-slate-100 text-slate-600'}`}>{u.role}</span>
                    </td>
                    <td className="px-6 py-3 text-slate-500">{u.phone || '—'}</td>
                    <td className="px-6 py-3 text-slate-500">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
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
