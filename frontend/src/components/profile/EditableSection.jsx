import { useEffect, useState } from 'react';
import ProfileCard from './ProfileCard';

export default function EditableSection({
  title,
  icon,
  initialValue,
  onSave,
  saving,
  theme = 'emerald',
  renderView,
  renderEdit,
  className = '',
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(initialValue);

  useEffect(() => {
    if (!editing) {
      setDraft(initialValue);
    }
  }, [initialValue, editing]);

  const handleCancel = () => {
    setDraft(initialValue);
    setEditing(false);
  };

  const handleSave = async () => {
    try {
      await onSave(draft);
      setEditing(false);
    } catch {
      // error surfaced by parent
    }
  };

  return (
    <ProfileCard
      title={title}
      icon={icon}
      theme={theme}
      className={className}
      onEdit={!editing ? () => setEditing(true) : undefined}
    >
      {editing ? (
        <div className="space-y-3">
          {renderEdit({ draft, setDraft })}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-60 transition-colors"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              onClick={handleCancel}
              disabled={saving}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-60 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        renderView({ value: draft })
      )}
    </ProfileCard>
  );
}
