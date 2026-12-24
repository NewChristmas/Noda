// Builds an app with each of the two stylesheets and looks for the classes in the result.
import { writeFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import { build } from 'vite';

const styles = {
  'styles.css': '@import "noda-ui/styles.css";',
  'tailwind.css': '@import "tailwindcss";\n@import "noda-ui/tailwind.css";\n@source inline("gap-13");',
};
for (const [name, css] of Object.entries(styles)) {
  writeFileSync('app.css', css);
  writeFileSync('app.js', "import './app.css';\nimport { Button } from 'noda-ui';\nglobalThis.app = Button;\n");
  const { output } = await build({
    configFile: false,
    logLevel: 'error',
    plugins: name === 'tailwind.css' ? [tailwindcss()] : [],
    build: { write: false, rolldownOptions: { input: 'app.js' } },
  });
  const built = output.find((file) => file.fileName.endsWith('.css'))?.source ?? '';
  // A token, a class of the components and, with Tailwind, a class only the app uses.
  for (const part of ['--background-color-accent', '.press-scale', ...(name === 'tailwind.css' ? ['.gap-13'] : [])])
    if (!built.includes(part)) throw new Error(`${name}: ${part} is not in the built CSS`);
}
