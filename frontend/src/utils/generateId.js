let counter = 1;
export const generateId = (prefix = 'id') => `${prefix}_${Date.now()}_${counter++}`;
export const uuid = () => Math.random().toString(36).substring(2, 11);
