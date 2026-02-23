import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usersApi } from '../../lib/api';
import { Settings as SettingsIcon, Lock, Bell, Shield, User, Key, Code2, Link as LinkIcon } from 'lucide-react';
import Swal from 'sweetalert2';

export default function DeveloperSettings() {
  const { user } = useAuth();
  const [saving, setSaving]     = useState(false);
  const [pwForm, setPwForm]     = useState({ current: '', newPass: '', confirm: '' });
  const [notif, setNotif]       = useState({ proposals: true, messages: true, updates: true, newsletter: false });
  const setP = k => e => setPwForm(f => ({ ...f, [k]: e.target.value }));

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPass !== pwForm.confirm) {
      return Swal.fire({ icon: 'error', title: 'Mismatch', text: 'New passwords do not match.' });
    }
    if (pwForm.newPass.length < 6) {
      return Swal.fire({ icon: 'error', title: 'Too short', text: 'Password must be at least 6 characters.' });
    }
    setSaving(true);
    try {
      await usersApi.update({ password: pwForm.newPass });
      setPwForm({ current: '', newPass: '', confirm: '' });
      Swal.fire({ icon: 'success', title: 'Password Updated', toast: true, position: 'top-end', timer: 2500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Update Failed', text: err.message });
    } finally { setSaving(false); }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center gap-4 mb-2">
        <div className="p-3 bg-purple-100 text-purple-600 rounded-xl"><SettingsIcon className="w-6 h-6"/></div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Settings</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your account preferences and security.</p>
        </div>
      </div>

      {/* Account Info */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
        <div className="flex items-center gap-2 mb-5">
          <User className="w-4 h-4 text-slate-500"/><h2 className="font-semibold text-slate-800">Account Info</h2>
        </div>
        <div className="flex items-center gap-5 p-4 bg-slate-50 rounded-xl border border-slate-100">
          <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-slate-900">{user?.name}</p>
            <p className="text-slate-500 text-sm">{user?.email}</p>
            <span className="mt-1 inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-purple-100 text-purple-700 uppercase tracking-wider">{user?.role}</span>
          </div>
        </div>
      </div>

      {/* Change Password */}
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

      {/* Notification Preferences */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
        <div className="flex items-center gap-2 mb-5">
          <Bell className="w-4 h-4 text-slate-500"/><h2 className="font-semibold text-slate-800">Notification Preferences</h2>
        </div>
        <div className="space-y-4">
          {[
            { key: 'proposals', label: 'Task Assignments',  desc: 'Get notified when a client accepts your proposal' },
            { key: 'messages',  label: 'Messages',          desc: 'Get notified when you receive a new message' },
            { key: 'updates',   label: 'Escrow Changes',    desc: 'Get notified on payment and escrow events' },
            { key: 'newsletter',label: 'Newsletter',        desc: 'Receive platform news and product updates' },
          ].map(({ key, label, desc }) => (
            <label key={key} className="flex items-center justify-between p-3.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors border border-transparent hover:border-slate-100">
              <div>
                <p className="font-medium text-slate-800 text-sm">{label}</p>
                <p className="text-slate-500 text-xs mt-0.5">{desc}</p>
              </div>
              <div
                onClick={() => setNotif(n => ({ ...n, [key]: !n[key] }))}
                className={`w-11 h-6 rounded-full transition-colors cursor-pointer flex-shrink-0 relative ${notif[key] ? 'bg-purple-500' : 'bg-slate-300'}`}>
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${notif[key] ? 'translate-x-5' : 'translate-x-0.5'}`}/>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Security */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
        <div className="flex items-center gap-2 mb-5">
          <Shield className="w-4 h-4 text-slate-500"/><h2 className="font-semibold text-slate-800">Security</h2>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3.5 bg-green-50 rounded-xl border border-green-100">
            <div><p className="font-medium text-slate-800 text-sm">Email Verified</p><p className="text-slate-500 text-xs mt-0.5">{user?.email}</p></div>
            <span className="text-xs font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded">✓ Verified</span>
          </div>
          <div className="flex items-center justify-between p-3.5 bg-amber-50 rounded-xl border border-amber-100">
            <div><p className="font-medium text-slate-800 text-sm">Two-Factor Authentication</p><p className="text-slate-500 text-xs mt-0.5">Add an extra layer of security</p></div>
            <button className="text-xs font-bold text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-lg transition-colors">Enable</button>
          </div>
        </div>
      </div>
    </div>
  );
}
