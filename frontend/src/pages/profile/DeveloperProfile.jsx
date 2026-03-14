import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Briefcase,
  FileCode2,
  FileText,
  Github,
  GraduationCap,
  Layers,
  Link as LinkIcon,
  Mail,
  Rocket,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usersApi } from '../../lib/api';
import swal from '../../utils/swal';
import ProfileHeader from '../../components/profile/ProfileHeader';
import ProfileCard from '../../components/profile/ProfileCard';
import EditableSection from '../../components/profile/EditableSection';
import SkillsInput from '../../components/profile/SkillsInput';
import LinksSection from '../../components/profile/LinksSection';

const inputClass = 'w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40';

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

export default function DeveloperProfilePage() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({});
  const [account, setAccount] = useState({});
  const [savingKey, setSavingKey] = useState('');

  const loadProfile = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await usersApi.getDeveloperPublicProfile(user.id);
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
        name={account.name || user?.name || 'Developer'}
        role="Developer"
        email={account.email || user?.email}
        phone={account.phone || user?.phone}
        joinDate={`Since ${formatMonthYear(account.createdAt || user?.createdAt)}`}
        availability={profile.availability || 'Available'}
        avatar={account.profilePicture || user?.profilePicture}
        subtitle={profile.professionalTitle || 'Full Stack Developer'}
        theme="emerald"
        onAvatarChange={(image) => saveSection('avatar', { profilePicture: image })}
        onEdit={() => document.getElementById('developer-primary-edit')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <EditableSection
          title="Bio / Experience"
          icon={FileText}
          initialValue={{
            name: account.name || '',
            professionalTitle: profile.professionalTitle || '',
            bio: profile.bio || '',
            experience: profile.experience || '',
            availability: profile.availability || 'Available',
            phone: account.phone || '',
          }}
          saving={savingKey === 'bio'}
          onSave={(draft) => saveSection('bio', draft)}
          theme="emerald"
          renderView={({ value }) => (
            <div id="developer-primary-edit" className="space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-6">{value.bio || 'Add a compelling professional bio that highlights your strengths.'}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 px-3 py-2"><span className="text-slate-500 dark:text-slate-400">Title</span><p className="text-slate-800 dark:text-slate-200 font-semibold mt-0.5">{value.professionalTitle || '—'}</p></div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 px-3 py-2"><span className="text-slate-500 dark:text-slate-400">Experience</span><p className="text-slate-800 dark:text-slate-200 font-semibold mt-0.5">{value.experience || '—'}</p></div>
              </div>
            </div>
          )}
          renderEdit={({ draft, setDraft }) => (
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Full Name</label>
                <input className={inputClass} value={draft.name || ''} onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Professional Title</label>
                <input className={inputClass} value={draft.professionalTitle || ''} onChange={(event) => setDraft((prev) => ({ ...prev, professionalTitle: event.target.value }))} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Bio</label>
                <textarea rows={4} className={inputClass} value={draft.bio || ''} onChange={(event) => setDraft((prev) => ({ ...prev, bio: event.target.value }))} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Experience</label>
                <input className={inputClass} value={draft.experience || ''} onChange={(event) => setDraft((prev) => ({ ...prev, experience: event.target.value }))} placeholder="e.g. 5+ years in SaaS products" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Availability</label>
                  <select className={inputClass} value={draft.availability || 'Available'} onChange={(event) => setDraft((prev) => ({ ...prev, availability: event.target.value }))}>
                    <option>Available</option>
                    <option>Busy</option>
                    <option>Not Available</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Phone Number</label>
                  <input className={inputClass} value={draft.phone || ''} onChange={(event) => setDraft((prev) => ({ ...prev, phone: event.target.value }))} />
                </div>
              </div>
            </div>
          )}
        />

        <EditableSection
          title="Skills / Tech Stack"
          icon={Layers}
          initialValue={{ skills: profile.skills || [] }}
          saving={savingKey === 'skills'}
          onSave={(draft) => saveSection('skills', { skills: draft.skills || [] })}
          theme="emerald"
          renderView={({ value }) => (
            <div className="flex flex-wrap gap-2">
              {(value.skills || []).length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">No skills added yet.</p>
              ) : (
                value.skills.map((skill) => (
                  <span key={skill} className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-400/25 text-emerald-700 dark:text-emerald-200">
                    {skill}
                  </span>
                ))
              )}
            </div>
          )}
          renderEdit={({ draft, setDraft }) => (
            <SkillsInput value={draft.skills || []} onChange={(skills) => setDraft((prev) => ({ ...prev, skills }))} />
          )}
        />

        <LinksSection
          title="Portfolio / Social Links"
          icon={LinkIcon}
          value={{
            portfolioLink: profile.portfolioLink || '',
            githubId: profile.githubId || '',
            linkedinUrl: profile.linkedinUrl || '',
          }}
          onSave={(draft) => saveSection('links', draft)}
          saving={savingKey === 'links'}
          theme="emerald"
          fields={[
            { key: 'portfolioLink', label: 'Portfolio Website', placeholder: 'https://your-site.com' },
            { key: 'githubId', label: 'GitHub Username', placeholder: 'your-github-id' },
            { key: 'linkedinUrl', label: 'LinkedIn Profile', placeholder: 'https://linkedin.com/in/your-id' },
          ]}
        />

        <ProfileCard title="Contact Info" icon={Mail} theme="emerald">
          <div className="space-y-2.5 text-sm">
            <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
              <Mail className="w-4 h-4 text-emerald-400 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Email</p>
                <p className="text-slate-800 dark:text-slate-200 break-all">{account.email || user?.email || '—'}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
              <Rocket className="w-4 h-4 text-emerald-400 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Professional Title</p>
                <p className="text-slate-800 dark:text-slate-200">{profile.professionalTitle || '—'}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
              <Activity className="w-4 h-4 text-emerald-400 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Availability</p>
                <p className="text-slate-800 dark:text-slate-200">{profile.availability || '—'}</p>
              </div>
            </div>
          </div>
        </ProfileCard>

        <ProfileCard title="Portfolio Projects" icon={FileCode2} className="xl:col-span-2" theme="emerald">
          {(profile.portfolio || []).length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No portfolio projects added yet.</p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {profile.portfolio.map((item) => (
                <article key={item._id || item.title} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2.5">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 line-clamp-1">{item.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{item.description || 'No description'}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {(item.techStack || []).map((tech) => (
                      <span key={tech} className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">{tech}</span>
                    ))}
                  </div>
                  {item.link ? (
                    <a href={item.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-300 mt-2 hover:text-emerald-500 dark:hover:text-emerald-200">
                      <LinkIcon className="w-3 h-3" /> Open project
                    </a>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </ProfileCard>

        <ProfileCard title="Work History" icon={Briefcase} theme="emerald">
          {(profile.workHistory || []).length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No work history added yet.</p>
          ) : (
            <div className="space-y-2">
              {profile.workHistory.slice(0, 5).map((work, idx) => (
                <div key={`${work.company}-${idx}`} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{work.role || 'Role'} · {work.company || 'Company'}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{work.duration || [work.startDate, work.endDate].filter(Boolean).join(' - ') || 'Duration not provided'}</p>
                </div>
              ))}
            </div>
          )}
        </ProfileCard>

        <ProfileCard title="Education" icon={GraduationCap} theme="emerald">
          {(profile.education || []).length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No education data added yet.</p>
          ) : (
            <div className="space-y-2">
              {profile.education.slice(0, 4).map((edu, idx) => (
                <div key={`${edu.institution}-${idx}`} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{edu.degree || 'Degree'} {edu.field ? `· ${edu.field}` : ''}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{edu.institution || 'Institution'} {edu.year ? `· ${edu.year}` : ''}</p>
                </div>
              ))}
            </div>
          )}
        </ProfileCard>
      </div>
    </div>
  );
}
