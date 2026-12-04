import { describe, expect, it } from 'vitest';
import { repairMarkdown as r } from './repairMarkdown';

describe('repairMarkdown', () => {
  it('leaves complete markdown alone', () => {
    const s = '# Title\n\nSome **bold**, *it* and `code` with [a link](https://x.dev).\n\n```ts\nconst a = 1;\n```\n';
    expect(r(s)).toBe(s);
  });
  it('closes an open fence', () => {
    expect(r('Text\n\n```ts\nconst a = 1;')).toBe('Text\n\n```ts\nconst a = 1;\n```');
    expect(r('```\n')).toBe('```\n```');
  });
  it('ignores markers inside fences', () => {
    expect(r('```\na **b\n```\n')).toBe('```\na **b\n```\n');
  });
  it('closes inline code, bold and italic', () => {
    expect(r('Use `useChat')).toBe('Use `useChat`');
    expect(r('This is **bold')).toBe('This is **bold**');
    expect(r('This is *it')).toBe('This is *it*');
    expect(r('**a** and *b')).toBe('**a** and *b*');
  });
  it('does not treat list bullets as emphasis', () => {
    expect(r('* one\n* two')).toBe('* one\n* two');
  });
  it('repairs unfinished links', () => {
    expect(r('See [docs](https://x.dev/a')).toBe('See [docs](https://x.dev/a)');
    expect(r('See [docs](')).toBe('See docs');
    expect(r('See [docs')).toBe('See docs');
  });
  it('hides a lone table header and completes a partial delimiter', () => {
    expect(r('Intro\n\n| a | b |')).toBe('Intro\n');
    expect(r('| a | b | c |\n|---|')).toBe('| a | b | c |\n| --- | --- | --- |');
    expect(r('| a | b |\n|---|---|\n| 1 | 2')).toBe('| a | b |\n|---|---|\n| 1 | 2');
  });
  it('only repairs the last block', () => {
    expect(r('A **x\n\nB')).toBe('A **x\n\nB');
  });
});
