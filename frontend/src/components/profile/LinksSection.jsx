import { Globe, Github, Linkedin } from 'lucide-react';
import EditableSection from './EditableSection';

export default function LinksSection({
  title = 'Links',
  icon,
  value,
  isEditing = false,
  onChange,
  fields,
  theme = 'emerald',
}) {
  const inputClass = theme === 'blue'
    ? 'w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40'
    : 'w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40';

  const rowClass = theme === 'blue'
    ? 'flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:border-indigo-400/30 hover:text-indigo-600 dark:hover:text-indigo-200'
    : 'flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:border-emerald-400/30 hover:text-emerald-600 dark:hover:text-emerald-200';

  return (
    <EditableSection
      title={title}
      icon={icon}
      isEditing={isEditing}
      value={value}
      onChange={onChange}
      theme={theme}
      renderView={({ value: current }) => (
        <div className="space-y-2">
          {fields.map((field) => {
            if (!current?.[field.key]) return null;
            const itemIcon = field.key.includes('github') ? Github : field.key.includes('linkedin') ? Linkedin : Globe;
            const ItemIcon = itemIcon;
            const href = field.key === 'githubId'
              ? `https://github.com/${current[field.key]}`
              : current[field.key];
            return (
              <a
                key={field.key}
                href={href}
                target="_blank"
                rel="noreferrer"
                className={rowClass}
              >
                <ItemIcon className="w-4 h-4" />
                <span className="truncate">{field.label}</span>
              </a>
            );
          })}
          {fields.every((field) => !current?.[field.key]) ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No links added.</p>
          ) : null}
        </div>
      )}
      renderEdit={({ draft, setDraft }) => (
        <div className="grid grid-cols-1 gap-3">
          {fields.map((field) => (
            <div key={field.key}>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">{field.label}</label>
              <input
                value={draft?.[field.key] || ''}
                onChange={(event) => setDraft((prev) => ({ ...prev, [field.key]: event.target.value }))}
                placeholder={field.placeholder}
                className={inputClass}
              />
            </div>
          ))}
        </div>
      )}
    />
  );
}
