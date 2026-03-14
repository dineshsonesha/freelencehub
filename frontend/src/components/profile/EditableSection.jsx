import { useEffect, useState } from 'react';
import ProfileCard from './ProfileCard';

export default function EditableSection({
  title,
  icon,
  initialValue,
  onSave,
  saving = false,
  renderView,
  renderEdit,
  className,
  theme = 'emerald',
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(initialValue);

  useEffect(() => {
    setDraft(initialValue);
  }, [initialValue]);

  const handleCancel = () => {
    setDraft(initialValue);
    setEditing(false);
  };

  const handleSave = async () => {
    await onSave(draft);
    setEditing(false);
  };

  return (
    <ProfileCard
      title={title}
      icon={icon}
      onEdit={!editing ? () => setEditing(true) : undefined}
      className={className}
      theme={theme}
    >
      {editing ? (
        <div className="space-y-4">
          {renderEdit({ draft, setDraft })}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              onClick={handleCancel}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-3 py-2 text-xs font-bold rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      ) : (
        renderView({ value: initialValue })
      )}
    </ProfileCard>
  );
}
