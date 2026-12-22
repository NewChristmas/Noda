const FENCE = /^\s{0,3}(`{3,}|~{3,})/;

const count = (s: string, re: RegExp) => s.match(re)?.length ?? 0;
const cells = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|').length;

/**
 * Closes the markdown constructs a streaming answer has opened but not finished yet, so partial text
 * renders as it will look when complete: unclosed ``` fences, `code`, **bold**, *italic*, [links](url)
 * and tables whose delimiter row is not complete. Only the last block is repaired.
 * shortcut: no `_`/`__`/`~~` emphasis, no nested fences; add them when a model streams that style.
 */
export function repairMarkdown(src: string): string {
  const lines = src.split('\n');
  let fence: string | undefined;
  let blockStart = 0;
  lines.forEach((line, i) => {
    const m = FENCE.exec(line);
    if (fence) {
      if (m && m[1][0] === fence[0] && m[1].length >= fence.length && line.trim() === m[1]) {
        fence = undefined;
        blockStart = i + 1;
      }
    } else if (m) {
      fence = m[1];
    } else if (!line.trim()) blockStart = i + 1;
  });
  // Inside an open fence only the fence itself needs closing.
  if (fence) return `${src}${src.endsWith('\n') ? '' : '\n'}${fence}`;

  // Text ending in a blank line has no open block: nothing to repair (rejoining would add a newline).
  if (blockStart >= lines.length) return src;
  const head = lines.slice(0, blockStart);
  const block = lines.slice(blockStart);

  // Table: a lone header row is hidden, a partial delimiter row is completed.
  if (block[0]?.trimStart().startsWith('|')) {
    if (block.length === 1) return head.join('\n');
    if (/^\s*\|?[\s:|-]*$/.test(block[1]) && cells(block[1]) < cells(block[0]) && block.length === 2) {
      block[1] = `|${' --- |'.repeat(cells(block[0]))}`;
    }
    return [...head, ...block].join('\n');
  }

  let text = block.join('\n');
  // Link: `[text](url` gets its `)`, `[text](` and `[text` drop the unfinished syntax.
  text = text.replace(/\[([^\]\n]*)\]\(([^)\n]*)$/, (_, label, url) => (url ? `[${label}](${url})` : label));
  text = text.replace(/\[([^\]\n]*)$/, '$1');
  if (count(text, /(?<!\\)`/g) % 2) text += '`';
  else {
    // Emphasis markers inside inline code are text, so only check when no code span is open.
    const bare = text.replace(/`[^`]*`/g, '').replace(/^\s*[*-]\s/gm, '');
    if (count(bare, /(?<!\\)\*\*/g) % 2) text += '**';
    if (count(bare.replace(/\*\*/g, ''), /(?<!\\)\*/g) % 2) text += '*';
  }
  return [...head, text].join('\n');
}
