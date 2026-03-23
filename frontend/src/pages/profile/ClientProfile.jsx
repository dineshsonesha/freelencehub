import { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  Link as LinkIcon,
  Mail,
  MapPin,
  Phone,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usersApi } from '../../lib/api';
import swal from '../../utils/swal';
import ProfileHeader from '../../components/profile/ProfileHeader';
import ProfileCard from '../../components/profile/ProfileCard';
import EditableSection from '../../components/profile/EditableSection';
import LinksSection from '../../components/profile/LinksSection';

const inputClass = 'w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40';

const formatMonthYear = (value) => {
  if (!value) return 'N/A';
  return new Date(value).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
};

function Skeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-36 rounded-xl bg-slate-800/70" />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="h-56 rounded-xl bg-slate-800/60" />
        <div className="h-56 rounded-xl bg-slate-800/60" />
      </div>
    </div>
  );
}

export default function ClientProfilePage() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({});
  const [account, setAccount] = useState({});
  const [savingKey, setSavingKey] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(null);

  const handleEditToggle = async () => {
    if (isEditing) {
      setSavingKey('all');
      try {
        await usersApi.update(draft);
        if (draft.name || draft.profilePicture) {
          updateUser({ ...user, name: draft.name, profilePicture: draft.profilePicture });
        }
        await loadProfile();
        swal.successToast('Profile saved successfully');
        setIsEditing(false);
      } catch (error) {
        swal.error('Save failed', error.message);
      } finally {
        setSavingKey('');
      }
    } else {
      setDraft({
        name: account.name || user?.name || '',
        headline: profile.headline || '',
        companyDescription: profile.companyDescription || '',
        companyName: profile.companyName || '',
        industry: profile.industry || '',
        companySize: profile.companySize || '',
        yearFounded: profile.yearFounded || '',
        city: profile.city || '',
        country: profile.country || '',
        website: profile.website || '',
        linkedinUrl: profile.linkedinUrl || '',
      });
      setIsEditing(true);
    }
  };

  const loadProfile = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await usersApi.getClientPublicProfile(user.id);
      setProfile(response?.data?.profile || {});
      setAccount(response?.data?.user || {});
    } catch {
      try {
        const fallback = await usersApi.getProfile();
        setProfile(fallback?.data?.profile || {});
        setAccount(fallback?.data?.user || {});
      } catch {
        setProfile({});
        setAccount(user || {});
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const saveSection = async (key, payload) => {
    setSavingKey(key);
    try {
      await usersApi.update(payload);
      if (payload.name || payload.phone || payload.profilePicture) {
        updateUser(payload);
      }
      await loadProfile();
      swal.successToast('Profile updated');
    } catch (error) {
      swal.error('Update failed', error.message);
      throw error;
    } finally {
      setSavingKey('');
    }
  };

  if (loading) return <Skeleton />;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 rounded-xl p-4 sm:p-6 space-y-4">
      <ProfileHeader
        name={account.name || user?.name || 'Client'}
        role="Client"
        email={account.email || user?.email}
        phone={account.phone || user?.phone}
        joinDate={`Since ${formatMonthYear(account.createdAt || user?.createdAt)}`}
        avatar={account.profilePicture || user?.profilePicture}
        subtitle={profile.headline || profile.companyName || 'Professional hiring profile'}
        theme="blue"
        onAvatarChange={(image) => saveSection('avatar', { profilePicture: image })}
        onEdit={handleEditToggle}
        isEditing={isEditing}
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <EditableSection
          title="Bio / About"
          icon={FileText}
          isEditing={isEditing}
          value={isEditing ? draft : {
            name: account.name || '',
            headline: profile.headline || '',
            companyDescription: profile.companyDescription || '',
          }}
          onChange={setDraft}
          className="xl:col-span-1"
          theme="blue"
          renderView={({ value }) => (
            <div id="client-primary-edit" className="space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-6">{value.companyDescription || 'Add a clear company or hiring bio to build trust with freelancers.'}</p>
            </div>
          )}
          renderEdit={({ draft, setDraft }) => (
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Full Name</label>
                <input className={inputClass} value={draft.name || ''} onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Professional Headline</label>
                <input className={inputClass} value={draft.headline || ''} onChange={(event) => setDraft((prev) => ({ ...prev, headline: event.target.value }))} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Bio</label>
                <textarea rows={4} className={inputClass} value={draft.companyDescription || ''} onChange={(event) => setDraft((prev) => ({ ...prev, companyDescription: event.target.value }))} />
              </div>
            </div>
          )}
        />

        <EditableSection
          title="Company / Experience"
          icon={TrendingUp}
          isEditing={isEditing}
          value={isEditing ? draft : {
            companyName: profile.companyName || '',
            industry: profile.industry || '',
            companySize: profile.companySize || '',
            yearFounded: profile.yearFounded || '',
            city: profile.city || '',
            country: profile.country || '',
          }}
          onChange={setDraft}
          theme="blue"
          renderView={({ value }) => (
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                ['Company', value.companyName],
                ['Industry', value.industry],
                ['Company Size', value.companySize],
                ['Founded', value.yearFounded],
                ['City', value.city],
                ['Country', value.country],
              ].map(([label, val]) => (
                <div key={label} className="rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 px-3 py-2">
                  <p className="text-slate-500 dark:text-slate-400">{label}</p>
                  <p className="text-slate-800 dark:text-slate-200 font-semibold mt-0.5">{val || '—'}</p>
                </div>
              ))}
            </div>
          )}
          renderEdit={({ draft, setDraft }) => (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                ['companyName', 'Company Name'],
                ['industry', 'Industry'],
                ['yearFounded', 'Year Founded'],
                ['city', 'City'],
                ['country', 'Country'],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">{label}</label>
                  <input className={inputClass} value={draft[key] || ''} onChange={(event) => setDraft((prev) => ({ ...prev, [key]: event.target.value }))} />
                </div>
              ))}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Company Size</label>
                <select className={inputClass} value={draft.companySize || '1-10'} onChange={(event) => setDraft((prev) => ({ ...prev, companySize: event.target.value }))}>
                  <option value="1-10">1-10</option>
                  <option value="11-50">11-50</option>
                  <option value="51-200">51-200</option>
                  <option value="201-500">201-500</option>
                  <option value="501-1000">501-1000</option>
                  <option value="1000+">1000+</option>
                </select>
              </div>
            </div>
          )}
        />

        <LinksSection
          title="Portfolio / Social Links"
          icon={LinkIcon}
          isEditing={isEditing}
          value={isEditing ? draft : { website: profile.website || '', linkedinUrl: profile.linkedinUrl || '' }}
          onChange={setDraft}
          theme="blue"
          fields={[
            { key: 'website', label: 'Portfolio Website', placeholder: 'https://your-site.com' },
            { key: 'linkedinUrl', label: 'LinkedIn Profile', placeholder: 'https://linkedin.com/in/your-id' },
          ]}
        />

        <ProfileCard title="Contact Info" icon={Mail} theme="blue">
          <div className="space-y-2.5 text-sm">
            <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
              <Mail className="w-4 h-4 text-indigo-500 dark:text-indigo-300 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Email</p>
                <p className="text-slate-800 dark:text-slate-200 break-all">{account.email || user?.email || '—'}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
              <Phone className="w-4 h-4 text-indigo-500 dark:text-indigo-300 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Phone</p>
                <p className="text-slate-800 dark:text-slate-200">{account.phone || user?.phone || '—'}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
              <MapPin className="w-4 h-4 text-indigo-500 dark:text-indigo-300 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Location</p>
                <p className="text-slate-800 dark:text-slate-200">{[profile.city, profile.country].filter(Boolean).join(', ') || '—'}</p>
              </div>
            </div>
          </div>
        </ProfileCard>
      </div>
    </div>
  );
}
