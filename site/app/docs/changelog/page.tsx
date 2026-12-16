import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Toc } from '@/components/Toc';

export const metadata = { title: 'Changelog', description: 'What changed in each release of noda-ui.' };

const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The package's CHANGELOG.md (written by changesets), one section per release. */
export default function Changelog() {
  const text = readFileSync(['CHANGELOG.md', '../CHANGELOG.md'].map((f) => join(process.cwd(), f)).find(existsSync)!, 'utf8').replace(/^# .*\n/, '');
  const versions = [...text.matchAll(/^## (.+)$/gm)].map((m) => ({ id: anchor(m[1]), title: m[1], depth: 2 }));
  return (
    <div className="flex gap-48">
      <article className="min-w-0 max-w-880 flex-1">
        <h1 className="mb-12 font-heading text-[40px] leading-48 text-primary">Changelog</h1>
        <p className="mb-40 max-w-720 text-p1 text-secondary">What changed in each release of <code className="font-code text-[14px]">noda-ui</code>.</p>
        <div className="doc-prose doc-changelog">
          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              h2: ({ children }) => <h2 id={anchor(String(children))}>{children}</h2>,
              // Commit hashes from changesets ("71cd5eb: …") are noise on the site.
              p: ({ children }) => <p>{typeof children === 'string' ? children.replace(/^[0-9a-f]{7}: /, '') : Array.isArray(children) && typeof children[0] === 'string' ? [children[0].replace(/^[0-9a-f]{7}: /, ''), ...children.slice(1)] : children}</p>,
              li: ({ children }) => <li>{Array.isArray(children) ? children.map((c) => (typeof c === 'string' ? c.replace(/^[0-9a-f]{7}: /, '') : c)) : typeof children === 'string' ? children.replace(/^[0-9a-f]{7}: /, '') : children}</li>,
            }}
          >
            {text}
          </Markdown>
        </div>
      </article>
      <aside className="sticky top-104 hidden h-fit w-200 shrink-0 xl:block"><Toc items={versions} /></aside>
    </div>
  );
}
