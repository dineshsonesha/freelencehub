import { useEffect, useState } from 'react';
import { usersApi, tasksApi, projectsApi } from '../../lib/api';
import { Users, Briefcase, Store, DollarSign, TrendingUp } from 'lucide-react';

export default function AdminDashboard() {
  const [data, setData] = useState({ users:[], tasks:[], projects:[], loading:true });

  useEffect(() => {
    Promise.all([usersApi.getAll(), tasksApi.getAll(), projectsApi.getAll()])
      .then(([u,t,p]) => setData({ users:u.data||[], tasks:t.data||[], projects:p.data||[], loading:false }))
      .catch(() => setData(d=>({...d,loading:false})));
  }, []);

  const clients   = data.users.filter(u => u.role==='CLIENT').length;
  const devs      = data.users.filter(u => u.role==='DEVELOPER').length;
  const openTasks = data.tasks.filter(t => t.status==='OPEN').length;
  const completed = data.tasks.filter(t => t.status==='COMPLETED').length;

  if (data.loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"/></div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Platform overview and key metrics</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label:'Total Clients',   value:clients,        icon:Users,     color:'text-blue-600',    bg:'bg-blue-50'    },
          { label:'Total Developers',value:devs,           icon:TrendingUp,color:'text-purple-600',  bg:'bg-purple-50'  },
          { label:'Open Tasks',      value:openTasks,      icon:Briefcase, color:'text-amber-600',   bg:'bg-amber-50'   },
          { label:'Completed Tasks', value:completed,      icon:DollarSign,color:'text-green-600',   bg:'bg-green-50'   },
          { label:'Total Users',     value:data.users.length,   icon:Users, color:'text-indigo-600', bg:'bg-indigo-50'  },
          { label:'Total Tasks',     value:data.tasks.length,   icon:Briefcase,color:'text-slate-600',bg:'bg-slate-50'  },
          { label:'Marketplace',     value:data.projects.length,icon:Store, color:'text-teal-600',   bg:'bg-teal-50'    },
          { label:'In Progress',     value:data.tasks.filter(t=>t.status==='IN_PROGRESS').length, icon:TrendingUp,color:'text-orange-600',bg:'bg-orange-50'},
        ].map(({ label, value, icon:Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-5">
            <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}><Icon className={`w-5 h-5 ${color}`}/></div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent users */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-100"><h2 className="font-semibold text-slate-800">Recent Users</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                {['Name','Email','Role','Joined'].map(h=>(
                  <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.users.slice(0,10).map(u => (
                <tr key={u._id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-medium text-slate-800">{u.name}</td>
                  <td className="px-6 py-3 text-slate-500">{u.email}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.role==='CLIENT'?'bg-blue-100 text-blue-700':u.role==='DEVELOPER'?'bg-purple-100 text-purple-700':'bg-red-100 text-red-700'}`}>{u.role}</span>
                  </td>
                  <td className="px-6 py-3 text-slate-500">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
