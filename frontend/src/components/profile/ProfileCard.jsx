import { Pencil } from 'lucide-react';

export default function ProfileCard({ title, icon: Icon, theme = 'emerald', className = '', children, onEdit }) {
  const accentGradient = theme === 'blue'
    ? 'from-indigo-500/25 to-blue-500/15 text-indigo-400 dark:text-indigo-300'
    : 'from-emerald-500/25 to-cyan-500/15 text-emerald-400 dark:text-emerald-300';

  const borderClass = theme === 'blue' ? 'border-indigo-500/15' : 'border-emerald-500/15';

  return (
    <section className={`rounded-xl border ${borderClass} bg-white dark:bg-[#1e293b]/90 shadow-sm p-4 space-y-3 ${className}`}>
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {Icon && (
            <span className={`w-8 h-8 rounded-lg bg-gradient-to-br ${accentGradient} flex items-center justify-center`}>
              <Icon className="w-4 h-4" />
            </span>
          )}
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{title}</h3>
        </div>
        {onEdit && (
          <button
            onClick={onEdit}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/60 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}
      </header>
      <div>{children}</div>
    </section>
  );
}
