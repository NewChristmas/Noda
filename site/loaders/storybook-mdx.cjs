// Turbopack loader for the component docs pages in src/components/*/*.mdx (written for Storybook):
// the Storybook doc blocks are swapped for the site's own, then the MDX is compiled with GitHub tables.
module.exports = async function storybookMdx(source) {
  const callback = this.async();
  try {
    const { compile } = await import('@mdx-js/mdx');
    const { default: remarkGfm } = await import('remark-gfm');
    const text = require('./url-import.cjs').rewriteUrlImports(source).replace(/(['"])(?:\.\.\/)+\.storybook\/blocks\1/g, "'@noda-site/blocks'");
    const out = await compile(text, { remarkPlugins: [remarkGfm], jsxImportSource: 'react', development: false });
    callback(null, String(out));
  } catch (e) {
    callback(e);
  }
};
