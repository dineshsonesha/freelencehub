import { useMemo, useState } from 'react';
import { X } from 'lucide-react';

export default function SkillsInput({ value = [], onChange, placeholder = 'Add a skill and press Enter' }) {
  const [input, setInput] = useState('');
  const normalized = useMemo(() => value.map((v) => v.toLowerCase().trim()), [value]);

  const addSkill = (raw) => {
    const skill = raw.trim();
    if (!skill) return;
    if (normalized.includes(skill.toLowerCase())) return;
    onChange([...value, skill]);
    setInput('');
  };

  const removeSkill = (skill) => onChange(value.filter((item) => item !== skill));

  return (
    <div className="space-y-3">
      <input
        value={input}
        onChange={(event) => setInput(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ',') {
            event.preventDefault();
            addSkill(input);
          }
        }}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
      />

      <div className="flex flex-wrap gap-2">
        {value.length === 0 ? (
          <span className="text-xs text-slate-500 dark:text-slate-400">No skills added yet.</span>
        ) : (
          value.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-400/25 text-emerald-700 dark:text-emerald-200"
            >
              {skill}
              <button onClick={() => removeSkill(skill)} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))
        )}
      </div>
    </div>
  );
}
