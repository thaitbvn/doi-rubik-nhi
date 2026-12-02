/// <reference types="node" />
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('./global.css', import.meta.url), 'utf8');

it('reduced motion stops looping animations instead of strobing them', () => {
  const block = css.slice(css.indexOf('prefers-reduced-motion'));
  expect(block).toMatch(/animation-iteration-count:\s*1\s*!important/);
});
