export default function ProfileStats({ items = [] }) {
  return (
    <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <article
            key={item.label}
            className="rounded-xl border border-emerald-500/15 bg-white dark:bg-[#1e293b]/90 px-4 py-3 shadow-[0_10px_30px_-16px_rgba(16,185,129,0.18)] dark:shadow-[0_10px_30px_-16px_rgba(16,185,129,0.25)] hover:-translate-y-0.5 transition-all"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500/30 to-cyan-500/20 text-emerald-300 flex items-center justify-center mb-2.5">
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">{item.value}</p>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wide">{item.label}</p>
          </article>
        );
      })}
    </section>
  );
}
