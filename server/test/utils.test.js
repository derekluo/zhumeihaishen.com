import { describe, expect, it } from 'vitest';
import { markdownToSafeHtml } from '../src/utils/markdown.js';
import { toSlug } from '../src/utils/slug.js';

describe('utils', () => {
  it('generates slug from title', () => {
    expect(toSlug('Hello World')).toBe('hello-world');
  });

  it('sanitizes markdown html', () => {
    const html = markdownToSafeHtml('# Title\n\n<script>alert(1)</script>ok');
    expect(html.includes('<h1>Title</h1>')).toBe(true);
    expect(html.includes('<script>')).toBe(false);
  });
});
