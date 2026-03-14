import { Pencil } from 'lucide-react';

export default function ProfileCard({
  title,
  icon: Icon,
  onEdit,
  rightSlot,
  theme = 'emerald',
  className = '',
  children,
}) {
  const styles = {
    emerald: {
      container: 'border-emerald-500/15 shadow-[0_12px_40px_-18px_rgba(16,185,129,0.18)] dark:shadow-[0_12px_40px_-18px_rgba(16,185,129,0.28)] hover:shadow-[0_18px_44px_-18px_rgba(16,185,129,0.28)]',
      icon: 'text-emerald-500 dark:text-emerald-400',
      edit: 'text-emerald-600 dark:text-emerald-300 hover:text-emerald-500 dark:hover:text-emerald-200 hover:bg-emerald-500/10',
    },
    blue: {
      container: 'border-indigo-500/15 shadow-[0_12px_40px_-18px_rgba(99,102,241,0.18)] dark:shadow-[0_12px_40px_-18px_rgba(99,102,241,0.28)] hover:shadow-[0_18px_44px_-18px_rgba(99,102,241,0.28)]',
      icon: 'text-indigo-500 dark:text-indigo-300',
      edit: 'text-indigo-600 dark:text-indigo-300 hover:text-indigo-500 dark:hover:text-indigo-200 hover:bg-indigo-500/10',
    },
  };
  const t = styles[theme] || styles.emerald;

  return (
    <section
      className={`rounded-xl border bg-white dark:bg-[#1e293b]/90 backdrop-blur-sm transition-all ${t.container} ${className}`}
    >
      {(title || onEdit || rightSlot) && (
        <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-700/60">
          <div className="flex items-center gap-2">
            {Icon ? <Icon className={`w-4 h-4 ${t.icon}`} /> : null}
            {title ? <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{title}</h3> : null}
          </div>
          <div className="flex items-center gap-2">
            {rightSlot}
            {onEdit ? (
              <button
                onClick={onEdit}
                className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${t.edit}`}
              >
                <Pencil className="w-3 h-3" /> Edit
              </button>
            ) : null}
          </div>
        </header>
      )}
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}
