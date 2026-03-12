import React from 'react';
const STATUS_MAP = {
  // Task statuses (uppercase)
  OPEN:           { label: 'Open',            dot: 'bg-sky-400',     bg: 'bg-sky-50',      text: 'text-sky-700',      border: 'border-sky-200'      },
  PAYMENT_HELD:   { label: 'Funded · Escrow', dot: 'bg-amber-400',   bg: 'bg-amber-50',    text: 'text-amber-700',    border: 'border-amber-200'    },
  IN_PROGRESS:    { label: 'In Progress',     dot: 'bg-indigo-500',  bg: 'bg-indigo-50',   text: 'text-indigo-700',   border: 'border-indigo-200'   },
  SUBMITTED:      { label: 'Under Review',    dot: 'bg-purple-500',  bg: 'bg-purple-50',   text: 'text-purple-700',   border: 'border-purple-200'   },
  COMPLETED:      { label: 'Completed',       dot: 'bg-emerald-500', bg: 'bg-emerald-50',  text: 'text-emerald-700',  border: 'border-emerald-200'  },
  DISPUTED:       { label: 'Disputed',        dot: 'bg-rose-500',    bg: 'bg-rose-50',     text: 'text-rose-700',     border: 'border-rose-200'     },
  CANCELLED:      { label: 'Cancelled',       dot: 'bg-slate-400',   bg: 'bg-slate-100',   text: 'text-slate-600',    border: 'border-slate-200'    },
  REFUNDED:       { label: 'Refunded',        dot: 'bg-blue-400',    bg: 'bg-blue-50',     text: 'text-blue-700',     border: 'border-blue-200'     },
  PENDING:        { label: 'Pending',         dot: 'bg-amber-400',   bg: 'bg-amber-50',    text: 'text-amber-700',    border: 'border-amber-200'    },
  ACCEPTED:       { label: 'Accepted',        dot: 'bg-emerald-500', bg: 'bg-emerald-50',  text: 'text-emerald-700',  border: 'border-emerald-200'  },
  REJECTED:       { label: 'Rejected',        dot: 'bg-rose-500',    bg: 'bg-rose-50',     text: 'text-rose-700',     border: 'border-rose-200'     },
  WITHDRAWN:      { label: 'Withdrawn',       dot: 'bg-slate-400',   bg: 'bg-slate-100',   text: 'text-slate-500',    border: 'border-slate-200'    },
  // lowercase variants
  open:           { label: 'Open',            dot: 'bg-sky-400',     bg: 'bg-sky-50',      text: 'text-sky-700',      border: 'border-sky-200'      },
  'in-progress':  { label: 'In Progress',     dot: 'bg-indigo-500',  bg: 'bg-indigo-50',   text: 'text-indigo-700',   border: 'border-indigo-200'   },
  completed:      { label: 'Completed',       dot: 'bg-emerald-500', bg: 'bg-emerald-50',  text: 'text-emerald-700',  border: 'border-emerald-200'  },
  cancelled:      { label: 'Cancelled',       dot: 'bg-slate-400',   bg: 'bg-slate-100',   text: 'text-slate-600',    border: 'border-slate-200'    },
  pending:        { label: 'Pending',         dot: 'bg-amber-400',   bg: 'bg-amber-50',    text: 'text-amber-700',    border: 'border-amber-200'    },
  rejected:       { label: 'Rejected',        dot: 'bg-rose-500',    bg: 'bg-rose-50',     text: 'text-rose-700',     border: 'border-rose-200'     },
  active:         { label: 'Active',          dot: 'bg-emerald-500', bg: 'bg-emerald-50',  text: 'text-emerald-700',  border: 'border-emerald-200'  },
  suspended:      { label: 'Suspended',       dot: 'bg-rose-500',    bg: 'bg-rose-50',     text: 'text-rose-700',     border: 'border-rose-200'     },
  inactive:       { label: 'Inactive',        dot: 'bg-slate-400',   bg: 'bg-slate-100',   text: 'text-slate-500',    border: 'border-slate-200'    },
  'under-review': { label: 'Under Review',    dot: 'bg-purple-500',  bg: 'bg-purple-50',   text: 'text-purple-700',   border: 'border-purple-200'   },
  resolved:       { label: 'Resolved',        dot: 'bg-emerald-500', bg: 'bg-emerald-50',  text: 'text-emerald-700',  border: 'border-emerald-200'  },
  high:           { label: 'High',            dot: 'bg-rose-500',    bg: 'bg-rose-50',     text: 'text-rose-700',     border: 'border-rose-200'     },
  medium:         { label: 'Medium',          dot: 'bg-amber-400',   bg: 'bg-amber-50',    text: 'text-amber-700',    border: 'border-amber-200'    },
  low:            { label: 'Low',             dot: 'bg-sky-400',     bg: 'bg-sky-50',      text: 'text-sky-700',      border: 'border-sky-200'      },
  collected:      { label: 'Collected',       dot: 'bg-emerald-500', bg: 'bg-emerald-50',  text: 'text-emerald-700',  border: 'border-emerald-200'  },
  published:      { label: 'Published',       dot: 'bg-emerald-500', bg: 'bg-emerald-50',  text: 'text-emerald-700',  border: 'border-emerald-200'  },
  draft:          { label: 'Draft',           dot: 'bg-slate-400',   bg: 'bg-slate-100',   text: 'text-slate-600',    border: 'border-slate-200'    },
  available:      { label: 'Available',       dot: 'bg-emerald-500', bg: 'bg-emerald-50',  text: 'text-emerald-700',  border: 'border-emerald-200'  },
  busy:           { label: 'Busy',            dot: 'bg-amber-400',   bg: 'bg-amber-50',    text: 'text-amber-700',    border: 'border-amber-200'    },
  'not-available':{ label: 'Not Available',   dot: 'bg-rose-500',    bg: 'bg-rose-50',     text: 'text-rose-700',     border: 'border-rose-200'     },
  shortlisted:    { label: 'Shortlisted',     dot: 'bg-sky-400',     bg: 'bg-sky-50',      text: 'text-sky-700',      border: 'border-sky-200'      },
  hired:          { label: 'Hired',           dot: 'bg-emerald-500', bg: 'bg-emerald-50',  text: 'text-emerald-700',  border: 'border-emerald-200'  },
  'on-track':     { label: 'On Track',        dot: 'bg-emerald-500', bg: 'bg-emerald-50',  text: 'text-emerald-700',  border: 'border-emerald-200'  },
  'at-risk':      { label: 'At Risk',         dot: 'bg-amber-400',   bg: 'bg-amber-50',    text: 'text-amber-700',    border: 'border-amber-200'    },
  overdue:        { label: 'Overdue',         dot: 'bg-rose-500',    bg: 'bg-rose-50',     text: 'text-rose-700',     border: 'border-rose-200'     },
};

export default function StatusBadge({ status }) {
  const s = STATUS_MAP[status] ?? {
    label: (status || '').replace(/_/g, ' '),
    dot: 'bg-slate-400', bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${s.bg} ${s.text} ${s.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${s.dot}`} />
      {s.label}
    </span>
  );
}
