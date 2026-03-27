import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usersApi } from '../../lib/api';
import { Settings as SettingsIcon, Lock, Bell, Shield, User, Key, Code2, Link as LinkIcon } from 'lucide-react';
import swal from '../../utils/swal';

export default function DeveloperSettings() {
  const { user } = useAuth();
  const [saving, setSaving]     = useState(false);
  const [pwForm, setPwForm]     = useState({ current: '', newPass: '', confirm: '' });
  const [notif, setNotif]       = useState({ proposals: true, messages: true, updates: true, newsletter: false });
  const setP = k => e => setPwForm(f => ({ ...f, [k]: e.target.value }));

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPass !== pwForm.confirm) {
      return swal.error('Mismatch', 'New passwords do not match.');
    }
    if (pwForm.newPass.length < 6) {
      return swal.error('Too short', 'Password must be at least 6 characters.');
    }
    setSaving(true);
    try {
      await usersApi.updatePassword({ currentPassword: pwForm.current, newPassword: pwForm.newPass });
      setPwForm({ current: '', newPass: '', confirm: '' });
      swal.successToast('Password Updated');
    } catch (err) {
      swal.error('Update Failed', err.response?.data?.error || err.message);
    } finally { setSaving(false); }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
        <div className="flex items-center gap-2 mb-5">
          <User className="w-4 h-4 text-slate-500"/><h2 className="font-semibold text-slate-800">Account Info</h2>
        </div>
        <div className="flex items-center gap-5 p-4 bg-slate-50 rounded-xl border border-slate-100">
          {user?.profilePicture ? (
            <img 
              src={user.profilePicture} 
              alt="User" 
              className="w-14 h-14 rounded-full object-cover shadow-sm bg-white" 
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-bold text-slate-900">{user?.name}</p>
            <p className="text-slate-500 text-sm">{user?.email}</p>
            <span className="mt-1 inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-purple-100 text-purple-700 uppercase tracking-wider">{user?.role}</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
        <div className="flex items-center gap-2 mb-5">
          <Key className="w-4 h-4 text-slate-500"/><h2 className="font-semibold text-slate-800">Change Password</h2>
        </div>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          {[
            { label: 'Current Password', key: 'current', ph: 'Enter current password' },
            { label: 'New Password',     key: 'newPass', ph: 'Enter new password (min 6 chars)' },
            { label: 'Confirm Password', key: 'confirm', ph: 'Re-enter new password' },
          ].map(({ label, key, ph }) => (
            <div key={key}>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>
              <input type="password" value={pwForm[key]} onChange={setP(key)} placeholder={ph} required
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"/>
            </div>
          ))}
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-all disabled:opacity-60">
            {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Lock className="w-4 h-4"/>}
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
