// Turbopack loader: the Vite-style `import x from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'` in the
// Map stories becomes the URL of the copy that gen-stories puts in public/vendor.
module.exports = function urlImport(source) {
  return rewriteUrlImports(source);
};
function rewriteUrlImports(source) {
  return source.replace(
    /import\s+(\w+)\s+from\s+(['"])maplibre-gl\/dist\/maplibre-gl-worker\.mjs\?url\2;?/g,
    "const $1 = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/vendor/maplibre-gl-worker.mjs`;",
  );
}
module.exports.rewriteUrlImports = rewriteUrlImports;
