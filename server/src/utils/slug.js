import slugify from 'slugify';

export function toSlug(input) {
  const base = slugify(input || '', { lower: true, strict: true, trim: true });
  if (base) {
    return base;
  }
  return `item-${Date.now()}`;
}
