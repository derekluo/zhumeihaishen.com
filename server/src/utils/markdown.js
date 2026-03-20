import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

const allowedTags = sanitizeHtml.defaults.allowedTags.concat([
  'img',
  'video',
  'source',
  'h1',
  'h2',
  'h3',
  'span',
  'div',
  'figure',
  'figcaption'
]);

const allowedAttributes = {
  ...sanitizeHtml.defaults.allowedAttributes,
  img: ['src', 'alt', 'title', 'width', 'height'],
  video: ['src', 'poster', 'controls', 'preload', 'width', 'height'],
  source: ['src', 'type'],
  a: ['href', 'name', 'target', 'rel'],
  '*': ['class', 'style']
};

export function sanitizeRichHtml(inputHtml) {
  return sanitizeHtml(inputHtml || '', {
    allowedTags,
    allowedAttributes,
    allowedSchemes: ['http', 'https', 'data', 'mailto']
  });
}

export function markdownToSafeHtml(markdown) {
  const dirty = marked.parse(markdown || '');
  return sanitizeRichHtml(dirty);
}
