import type { MDXComponents } from 'mdx/types';
import { Demo } from './Demo';
import { highlight } from '@/lib/highlight';
import { findStory } from '@/lib/components';

/** `<StoryDemo id="buttons-button--playground" />` in MDX: a sandbox for any story. */
async function StoryDemo({ id }: { id: string }) {
  const hit = findStory(id);
  if (!hit) return <p>Unknown demo {id}</p>;
  return <Demo id={id} sourceHtml={await highlight(hit.story.source)} />;
}

async function Pre(props: { children?: { props?: { className?: string; children?: string } } }) {
  const code = props.children?.props?.children ?? '';
  const lang = props.children?.props?.className?.replace('language-', '') || 'tsx';
  return <div className="mb-16 overflow-auto rounded-14 bg-secondary px-16 py-14 font-code text-[13px] leading-20" dangerouslySetInnerHTML={{ __html: await highlight(String(code).trimEnd(), lang) }} />;
}

export const mdxComponents: MDXComponents = { StoryDemo, pre: Pre as never };
