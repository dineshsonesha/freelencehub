const TECH_TAGS = [
  'React',
  'Next.js',
  'Vue.js',
  'Angular',
  'Node.js',
  'Express',
  'MongoDB',
  'PostgreSQL',
  'MySQL',
  'Redis',
  'TypeScript',
  'JavaScript',
  'Python',
  'Django',
  'Flask',
  'Java',
  'Spring Boot',
  'C#',
  '.NET',
  'PHP',
  'Laravel',
  'React Native',
  'Flutter',
  'Tailwind CSS',
  'Docker',
  'AWS',
  'Azure',
  'Firebase',
  'GraphQL',
  'REST API',
];

const TAG_LOOKUP = TECH_TAGS.reduce((acc, tag) => {
  acc[tag.toLowerCase()] = tag;
  return acc;
}, {});

function normalizeTags(input = []) {
  if (!Array.isArray(input)) return [];

  const normalized = input
    .map((item) => (item ?? '').toString().trim())
    .filter(Boolean)
    .map((item) => TAG_LOOKUP[item.toLowerCase()])
    .filter(Boolean);

  return [...new Set(normalized)];
}

function validateTags(input = [], fieldName = 'tech tags') {
  if (!Array.isArray(input)) return [];

  const cleaned = input
    .map((item) => (item ?? '').toString().trim())
    .filter(Boolean);

  const invalid = cleaned.filter((item) => !TAG_LOOKUP[item.toLowerCase()]);
  if (invalid.length > 0) {
    const err = new Error(`Invalid ${fieldName}: ${invalid.join(', ')}. Use predefined tags only.`);
    err.statusCode = 400;
    throw err;
  }

  return normalizeTags(cleaned);
}

module.exports = {
  TECH_TAGS,
  normalizeTags,
  validateTags,
};
