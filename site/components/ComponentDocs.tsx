'use client';
import { useEffect, useState, type ComponentType } from 'react';
import { docs } from '../.generated/docs';
import { TooltipProvider } from '../../src/components/Tooltip/Tooltip';

/**
 * The component's documentation page (Specs, Guidelines, Accessibility), from the same MDX as Storybook.
 * The `sbdocs` classes let the documentation kit styles (.storybook/docs.css) apply unchanged.
 */
export function ComponentDocs({ folder }: { folder: string }) {
  const [Doc, setDoc] = useState<ComponentType | null>(null);
  useEffect(() => {
    let live = true;
    docs[folder]?.().then((m) => live && setDoc(() => m.default));
    return () => { live = false; };
  }, [folder]);
  if (!docs[folder]) return null;
  return (
    <TooltipProvider>
      <div className="sbdocs sbdocs-wrapper doc-site-docs">
        <div className="sbdocs sbdocs-content">{Doc ? <Doc /> : <p className="text-p2 text-tertiary">Loading the documentation…</p>}</div>
      </div>
    </TooltipProvider>
  );
}
