import { defineDocs } from 'fumadocs-mdx/macro';
import { loader } from 'fumadocs-core/source';

// Hand-written pages (Getting started, guides) in content/docs. Component pages are built from the stories instead.
const docs = defineDocs({ dir: 'content/docs' });

export const source = loader(docs.toFumadocsSource(), { baseUrl: '/docs' });
