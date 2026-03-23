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
  Phone,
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
        professionalTitle: profile.professionalTitle || '',
        bio: profile.bio || '',
        experience: profile.experience || '',
        availability: profile.availability || 'Available',
        skills: profile.skills || [],
        portfolioLink: profile.portfolioLink || '',
        githubId: profile.githubId || '',
        linkedinUrl: profile.linkedinUrl || '',
        portfolio: profile.portfolio || [],
        workHistory: profile.workHistory || [],
        education: profile.education || [],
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
        experience={profile.experience}
        avatar={account.profilePicture || user?.profilePicture}
        subtitle={profile.professionalTitle || 'Full Stack Developer'}
        theme="emerald"
        onAvatarChange={(image) => saveSection('avatar', { profilePicture: image })}
        onEdit={handleEditToggle}
        isEditing={isEditing}
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <EditableSection
          title="Bio / Experience"
          icon={FileText}
          isEditing={isEditing}
          value={isEditing ? draft : {
            name: account.name || '',
            professionalTitle: profile.professionalTitle || '',
            bio: profile.bio || '',
            experience: profile.experience || '',
            availability: profile.availability || 'Available',
          }}
          onChange={setDraft}
          theme="emerald"
          renderView={({ value }) => (
            <div id="developer-primary-edit" className="space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-6">{value.bio || 'Add a compelling professional bio that highlights your strengths.'}</p>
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
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Availability</label>
                  <select className={inputClass} value={draft.availability || 'Available'} onChange={(event) => setDraft((prev) => ({ ...prev, availability: event.target.value }))}>
                    <option>Available</option>
                    <option>Busy</option>
                    <option>Not Available</option>
                  </select>
                </div>
            </div>
          )}
        />

        <EditableSection
          title="Skills / Tech Stack"
          icon={Layers}
          isEditing={isEditing}
          value={isEditing ? draft : { skills: profile.skills || [] }}
          onChange={setDraft}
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
          isEditing={isEditing}
          value={isEditing ? draft : {
            portfolioLink: profile.portfolioLink || '',
            githubId: profile.githubId || '',
            linkedinUrl: profile.linkedinUrl || '',
          }}
          onChange={setDraft}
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
              <Phone className="w-4 h-4 text-emerald-400 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Phone</p>
                <p className="text-slate-800 dark:text-slate-200">{account.phone || user?.phone || '—'}</p>
              </div>
            </div>
          </div>
        </ProfileCard>

        <EditableSection title="Portfolio Projects" icon={FileCode2} className="xl:col-span-2" theme="emerald"
          isEditing={isEditing} value={isEditing ? draft : { portfolio: profile.portfolio || [] }} onChange={setDraft}
          renderView={({ value }) => (
          (value.portfolio || []).length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No portfolio projects added yet.</p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {value.portfolio.map((item, idx) => (
                <article key={item._id || idx} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2.5">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 line-clamp-1">{item.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{item.description || 'No description'}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {(Array.isArray(item.techStack) ? item.techStack : (item.techStack || '').split(',')).map((tech) => tech ? (
                      <span key={tech} className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">{tech}</span>
                    ) : null)}
                  </div>
                  {item.link ? (
                    <a href={item.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-300 mt-2 hover:text-emerald-500 dark:hover:text-emerald-200">
                      <LinkIcon className="w-3 h-3" /> Open project
                    </a>
                  ) : null}
                </article>
              ))}
            </div>
          )
          )}
          renderEdit={({ draft, setDraft }) => (
            <div className="space-y-4">
              {(draft.portfolio || []).map((item, idx) => (
                <div key={idx} className="p-3 border border-slate-200 dark:border-slate-700 rounded-lg relative gap-3 grid grid-cols-1 sm:grid-cols-2">
                  <button onClick={() => setDraft(p => ({ ...p, portfolio: p.portfolio.filter((_, i) => i !== idx) }))} className="absolute right-2 top-2 text-red-500 text-xs">Remove</button>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Project Title</label>
                    <input className={inputClass} value={item.title || ''} onChange={e => { const newP = [...draft.portfolio]; newP[idx].title = e.target.value; setDraft(p => ({ ...p, portfolio: newP })) }} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Description</label>
                    <textarea rows={2} className={inputClass} value={item.description || ''} onChange={e => { const newP = [...draft.portfolio]; newP[idx].description = e.target.value; setDraft(p => ({ ...p, portfolio: newP })) }} />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Tech Stack (comma separated)</label>
                    <input className={inputClass} value={Array.isArray(item.techStack) ? item.techStack.join(',') : (item.techStack || '')} onChange={e => { const newP = [...draft.portfolio]; newP[idx].techStack = e.target.value.split(','); setDraft(p => ({ ...p, portfolio: newP })) }} />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Link</label>
                    <input className={inputClass} value={item.link || ''} onChange={e => { const newP = [...draft.portfolio]; newP[idx].link = e.target.value; setDraft(p => ({ ...p, portfolio: newP })) }} />
                  </div>
                </div>
              ))}
              <button onClick={() => setDraft(p => ({ ...p, portfolio: [...(p.portfolio || []), { title: '', description: '', techStack: [], link: '' }] }))} className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600">Add Project</button>
            </div>
          )}
        />

        <EditableSection title="Work History" icon={Briefcase} theme="emerald"
          isEditing={isEditing} value={isEditing ? draft : { workHistory: profile.workHistory || [] }} onChange={setDraft}
          renderView={({ value }) => (
          (value.workHistory || []).length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No work history added yet.</p>
          ) : (
            <div className="space-y-2">
              {value.workHistory.slice(0, 5).map((work, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{work.role || 'Role'} · {work.company || 'Company'}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{work.duration || [work.startDate, work.endDate].filter(Boolean).join(' - ') || 'Duration not provided'}</p>
                </div>
              ))}
            </div>
          )
          )}
          renderEdit={({ draft, setDraft }) => (
            <div className="space-y-4">
              {(draft.workHistory || []).map((item, idx) => (
                <div key={idx} className="p-3 border border-slate-200 dark:border-slate-700 rounded-lg relative gap-3 grid grid-cols-1 sm:grid-cols-2">
                  <button onClick={() => setDraft(p => ({ ...p, workHistory: p.workHistory.filter((_, i) => i !== idx) }))} className="absolute right-2 top-2 text-red-500 text-xs">Remove</button>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Company</label>
                    <input className={inputClass} value={item.company || ''} onChange={e => { const newP = [...draft.workHistory]; newP[idx].company = e.target.value; setDraft(p => ({ ...p, workHistory: newP })) }} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Role</label>
                    <input className={inputClass} value={item.role || ''} onChange={e => { const newP = [...draft.workHistory]; newP[idx].role = e.target.value; setDraft(p => ({ ...p, workHistory: newP })) }} />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Duration / Year</label>
                    <input className={inputClass} value={item.duration || ''} onChange={e => { const newP = [...draft.workHistory]; newP[idx].duration = e.target.value; setDraft(p => ({ ...p, workHistory: newP })) }} />
                  </div>
                </div>
              ))}
              <button onClick={() => setDraft(p => ({ ...p, workHistory: [...(p.workHistory || []), { role: '', company: '', duration: '' }] }))} className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600">Add Work History</button>
            </div>
          )}
        />

        <EditableSection title="Education" icon={GraduationCap} theme="emerald"
          isEditing={isEditing} value={isEditing ? draft : { education: profile.education || [] }} onChange={setDraft}
          renderView={({ value }) => (
          (value.education || []).length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No education data added yet.</p>
          ) : (
            <div className="space-y-2">
              {value.education.slice(0, 4).map((edu, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{edu.degree || 'Degree'} {edu.field ? `· ${edu.field}` : ''}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{edu.institution || 'Institution'} {edu.year ? `· ${edu.year}` : ''}</p>
                </div>
              ))}
            </div>
          )
          )}
          renderEdit={({ draft, setDraft }) => (
            <div className="space-y-4">
              {(draft.education || []).map((item, idx) => (
                <div key={idx} className="p-3 border border-slate-200 dark:border-slate-700 rounded-lg relative gap-3 grid grid-cols-1 sm:grid-cols-2">
                  <button onClick={() => setDraft(p => ({ ...p, education: p.education.filter((_, i) => i !== idx) }))} className="absolute right-2 top-2 text-red-500 text-xs">Remove</button>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Institution</label>
                    <input className={inputClass} value={item.institution || ''} onChange={e => { const newP = [...draft.education]; newP[idx].institution = e.target.value; setDraft(p => ({ ...p, education: newP })) }} />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Degree</label>
                    <input className={inputClass} value={item.degree || ''} onChange={e => { const newP = [...draft.education]; newP[idx].degree = e.target.value; setDraft(p => ({ ...p, education: newP })) }} />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Field</label>
                    <input className={inputClass} value={item.field || ''} onChange={e => { const newP = [...draft.education]; newP[idx].field = e.target.value; setDraft(p => ({ ...p, education: newP })) }} />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Year</label>
                    <input className={inputClass} value={item.year || ''} onChange={e => { const newP = [...draft.education]; newP[idx].year = e.target.value; setDraft(p => ({ ...p, education: newP })) }} />
                  </div>
                </div>
              ))}
              <button onClick={() => setDraft(p => ({ ...p, education: [...(p.education || []), { institution: '', degree: '', field: '', year: '' }] }))} className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600">Add Education</button>
            </div>
          )}
        />
      </div>
    </div>
  );
}
