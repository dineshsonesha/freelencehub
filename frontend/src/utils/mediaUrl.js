const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

export const normalizeMediaUrl = (rawValue) => {
  if (!rawValue) return '';
  const value = String(rawValue).trim().replace(/^['"]|['"]$/g, '').replace(/\\/g, '/');
  if (!value) return '';
  if (/^(data:|blob:|https?:\/\/)/i.test(value)) return value;
  if (value.startsWith('//')) return `https:${value}`;
  if (value.startsWith('/')) return `${API_ORIGIN}${value}`;
  return `${API_ORIGIN}/${value.replace(/^\/+/, '')}`;
};

export const buildMediaCandidates = (rawValue) => {
  const value = String(rawValue || '').trim().replace(/^['"]|['"]$/g, '').replace(/\\/g, '/');
  if (!value) return [];
  if (/^(data:|blob:|https?:\/\/)/i.test(value)) return [value];
  if (value.startsWith('//')) return [`https:${value}`];

  const cleaned = value.replace(/^\/+/, '');
  const candidates = [
    normalizeMediaUrl(value),
    `${API_ORIGIN}/${cleaned}`,
    `${API_BASE}/${cleaned}`,
    `${API_ORIGIN}/api/${cleaned}`,
  ];

  if (cleaned.startsWith('uploads/')) {
    candidates.push(`${API_ORIGIN}/${cleaned}`);
    candidates.push(`${API_ORIGIN}/public/${cleaned}`);
    candidates.push(`${API_BASE}/${cleaned}`);
  }

  return Array.from(new Set(candidates.filter(Boolean)));
};
