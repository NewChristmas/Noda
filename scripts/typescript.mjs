/**
 * The TypeScript API for the scripts here. nodaui.com runs `ai-docs.mjs` with its own TypeScript, which can be older:
 * until 7.1 the same API had other names. When the site is on 7.1, the old names can go.
 */
const load = (path) => import(`typescript/${path}`).catch(() => import(`typescript/unstable/${path}`));
const { API, ...sync } = await load('sync');

export const { NodeBuilderFlags, SignatureKind, SymbolFlags } = sync;
export const { SyntaxKind } = await load('ast');

/** Opens the project of a tsconfig.json. */
export function openProject(dir, configFile) {
  const api = new API({ cwd: dir });
  const project = api.createSnapshot
    ? api.createSnapshot({ openProjects: [configFile] }).getConfiguredProject(configFile)
    : api.updateSnapshot({ openProjects: [configFile] }).getProject(configFile);
  if (!project) throw new Error(`TypeScript could not open ${configFile}`);
  return { project, close: () => api.close() };
}
