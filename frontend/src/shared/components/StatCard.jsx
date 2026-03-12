import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

// Map legacy hex colors → semantic color keys
const COLOR_MAP = {
  '#6366f1': 'indigo', '#4f46e5': 'indigo',
  '#10b981': 'emerald','#059669': 'emerald',
  '#f59e0b': 'amber',  '#d97706': 'amber',
  '#ef4444': 'rose',   '#dc2626': 'rose',
  '#8b5cf6': 'purple', '#7c3aed': 'purple',
  '#06b6d4': 'cyan',   '#ec4899': 'pink',
};

const THEMES = {
  indigo:  { bar: 'bg-indigo-500',  icon: 'text-indigo-600',  bg: 'bg-indigo-50'  },
  emerald: { bar: 'bg-emerald-500', icon: 'text-emerald-600', bg: 'bg-emerald-50' },
  amber:   { bar: 'bg-amber-500',   icon: 'text-amber-600',   bg: 'bg-amber-50'   },
  rose:    { bar: 'bg-rose-500',    icon: 'text-rose-600',    bg: 'bg-rose-50'    },
  purple:  { bar: 'bg-purple-500',  icon: 'text-purple-600',  bg: 'bg-purple-50'  },
  cyan:    { bar: 'bg-cyan-500',    icon: 'text-cyan-600',    bg: 'bg-cyan-50'    },
  pink:    { bar: 'bg-pink-500',    icon: 'text-pink-600',    bg: 'bg-pink-50'    },
};

export default function StatCard({ title, value, icon: Icon, color = 'indigo', trend, trendValue, subtitle }) {
  const key = COLOR_MAP[color] || color || 'indigo';
  const t   = THEMES[key] || THEMES.indigo;
  const isUp = trend === 'up';

  return (
    <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${t.bar}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 truncate">{title}</p>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-none">{value}</p>
          {(trend || subtitle) && (
            <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
              {trend && (
                <>
                  {isUp
                    ? <TrendingUp className="w-3 h-3 text-emerald-500 shrink-0" />
                    : <TrendingDown className="w-3 h-3 text-rose-500 shrink-0" />}
                  <span className={`text-xs font-semibold ${isUp ? 'text-emerald-600' : 'text-rose-600'}`}>{trendValue}</span>
                </>
              )}
              {subtitle && <span className="text-xs text-slate-400">{trend ? '·' : ''} {subtitle}</span>}
            </div>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${t.bg} shrink-0`}>
            <Icon className={`w-5 h-5 ${t.icon}`} />
          </div>
        )}
      </div>
    </div>
  );
}
