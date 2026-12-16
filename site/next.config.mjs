import { createMDX } from 'fumadocs-mdx/next';
import { fileURLToPath } from 'node:url';

// The site lives in site/ and renders the components straight from ../src, so Turbopack's root is the repository.
const root = fileURLToPath(new URL('..', import.meta.url));
// GitHub Pages serves the repository under /Noda; locally the site is at the root.
const basePath = process.env.SITE_BASE_PATH ?? '';

/** @type {import('next').NextConfig} */
const config = {
  output: 'export',
  basePath,
  trailingSlash: true,
  reactStrictMode: true,
  agentRules: false,
  devIndicators: false,
  experimental: { agentUpgrade: false },
  images: { unoptimized: true },
  // Stories import media as URLs (Vite style). Next would turn images into objects, so emit them as plain assets.
  turbopack: {
    root,
    rules: Object.fromEntries(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'svg', 'mp4', 'webm', 'mp3', 'wav'].map((ext) => [`*.${ext}`, { type: 'asset' }])),
  },
  // src is type-checked by the root `tsc -p .`; here Next's image typings would disagree with those URL imports.
  typescript: { ignoreBuildErrors: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

const withMdx = createMDX()(config);
// Component docs pages (src/components/*/*.mdx) are Storybook MDX: compile them with our own loader, the rest with Fumadocs.
const fumadocsMdx = withMdx.turbopack.rules['*.{md,mdx}'];
withMdx.turbopack.rules['*.{md,mdx}'] = [
  { condition: { path: /src[\\/]components[\\/]/ }, loaders: [fileURLToPath(new URL('./loaders/storybook-mdx.cjs', import.meta.url))], as: '*.js' },
  { condition: { not: { path: /src[\\/]components[\\/]/ } }, ...fumadocsMdx },
];
// Map stories import MapLibre's worker Vite-style (`?url`).
withMdx.turbopack.rules['*.stories.tsx'] = {
  condition: { path: /Map[\\/]Map\.stories\.tsx$/ },
  loaders: [fileURLToPath(new URL('./loaders/url-import.cjs', import.meta.url))],
};
withMdx.turbopack.resolveAlias = {
  ...withMdx.turbopack.resolveAlias,
  '@noda-site/blocks': './.generated/blocks.tsx',
  '@storybook/addon-docs/blocks': './shims/sb.tsx',
};

export default withMdx;
