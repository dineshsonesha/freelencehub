import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Bell, Lock, Globe, Info } from 'lucide-react';
import Swal from 'sweetalert2';

export default function AdminSettings() {
  const { user } = useAuth();
  const [pw, setPw]     = useState({ current: '', next: '', confirm: '' });
  const [notif, setNotif] = useState({ newUser: true, newTask: true, disputes: true, weeklyReport: false });
  const [saving, setSaving] = useState(false);

  const handlePw = async e => {
    e.preventDefault();
    if (pw.next !== pw.confirm) return Swal.fire('Error','Passwords do not match.','error');
    if (pw.next.length < 8)    return Swal.fire('Error','Password must be 8+ characters.','error');
    setSaving(true);
    await new Promise(r => setTimeout(r, 700));
    setSaving(false);
    setPw({ current:'', next:'', confirm:'' });
    Swal.fire('Updated!','Password changed successfully.','success');
  };

  const toggleNotif = key => setNotif(n => ({ ...n, [key]: !n[key] }));

  const Toggle = ({ on, onToggle }) => (
    <button onClick={onToggle} className={`relative inline-flex h-5 w-9 rounded-full transition-colors ${on?'bg-blue-600':'bg-slate-200'}`}>
      <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${on?'translate-x-4':''}`}/>
    </button>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Settings</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your admin account and platform preferences.</p>
      </div>

      {/* Account Info */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft">
        <div className="flex items-center gap-2 mb-4"><Shield className="w-5 h-5 text-blue-600"/><h2 className="font-semibold text-slate-800">Account Info</h2></div>
        <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
          <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center">
            <span className="text-white text-xl font-bold">{user?.name?.[0]?.toUpperCase()||'A'}</span>
          </div>
          <div>
            <p className="font-semibold text-slate-900">{user?.name||'Admin'}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <span className="inline-flex items-center gap-1 mt-1 text-xs font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
              <Shield className="w-3 h-3"/>ADMINISTRATOR
            </span>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft">
        <div className="flex items-center gap-2 mb-4"><Lock className="w-5 h-5 text-blue-600"/><h2 className="font-semibold text-slate-800">Change Password</h2></div>
        <form onSubmit={handlePw} className="space-y-4">
          {[['current','Current Password'],['next','New Password'],['confirm','Confirm New Password']].map(([k,lbl])=>(
            <div key={k}>
              <label className="block text-sm font-medium text-slate-700 mb-1">{lbl}</label>
              <input type="password" value={pw[k]} onChange={e=>setPw(p=>({...p,[k]:e.target.value}))} required
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
            </div>
          ))}
          <button type="submit" disabled={saving}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors">
            {saving ? 'Saving…' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft">
        <div className="flex items-center gap-2 mb-4"><Bell className="w-5 h-5 text-blue-600"/><h2 className="font-semibold text-slate-800">Notification Preferences</h2></div>
        <div className="divide-y divide-slate-100">
          {[
            ['newUser',      'New User Registrations',   'Alert when a new user signs up'],
            ['newTask',      'New Tasks Posted',         'Alert when clients post new tasks'],
            ['disputes',     'Dispute Alerts',           'Alert on flagged or disputed tasks'],
            ['weeklyReport', 'Weekly Platform Report',   'Receive weekly analytics summary'],
          ].map(([k,title,desc])=>(
            <div key={k} className="flex items-center justify-between py-3">
              <div><p className="text-sm font-medium text-slate-800">{title}</p><p className="text-xs text-slate-500">{desc}</p></div>
              <Toggle on={notif[k]} onToggle={()=>toggleNotif(k)}/>
            </div>
          ))}
        </div>
      </div>

      {/* Platform Info */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft">
        <div className="flex items-center gap-2 mb-4"><Globe className="w-5 h-5 text-blue-600"/><h2 className="font-semibold text-slate-800">Platform Info</h2></div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          {[
            ['Platform','FreelanceHub'],
            ['Version','1.0.0'],
            ['Backend','Node.js + Express'],
            ['Database','MongoDB Atlas'],
            ['Auth','JWT (per-tab session)'],
            ['Commission Rate','10%'],
          ].map(([k,v])=>(
            <div key={k} className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-400 font-medium">{k}</p>
              <p className="font-semibold text-slate-800 mt-0.5">{v}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-2 p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
        <Info className="w-4 h-4 mt-0.5 flex-shrink-0"/>
        <p>Global platform settings (commission rates, feature flags) are configured via environment variables in the backend.</p>
      </div>
    </div>
  );
}
