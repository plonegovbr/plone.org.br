import { defineConfig } from 'vitest/config';
// The add-on sits outside frontend/, so Node does not find @plone/volto from
// here: the Volto config comes from the frontend's installation.
import voltoVitestConfig from '../../frontend/node_modules/@plone/volto/vitest.config.mjs';
import { createRequire } from 'module';
import path from 'path';
import packageJson from './package.json' with { type: 'json' };

const require = createRequire(import.meta.url);

const frontendDir = path.resolve(__dirname, '../../frontend');
const voltoDir = path.join(frontendDir, 'core/packages/volto');

// Volto resolves add-on imports (`<add-on>/components/...`) to the add-on
// `src` folder through webpack aliases. Vitest needs the same mapping.
const addonSrc = (name) =>
  path.join(path.dirname(require.resolve(`${name}/package.json`)), 'src');

const aliases = {
  ...voltoVitestConfig.resolve.alias,
  ...Object.fromEntries(
    packageJson.addons.map((name) => [name, addonSrc(name)]),
  ),
  '@plone/volto': path.join(voltoDir, 'src'),
  '@plonegovbr/site': path.resolve(__dirname, './src'),
};

// Volto's webpack also looks up bare imports (`lodash`, `semantic-ui-react`,
// `react-redux`, ...) in Volto's own node_modules. pnpm does not expose them
// to this package, so fall back to resolving them from Volto, as webpack does.
const resolveFromVolto = {
  name: 'resolve-from-volto',
  enforce: 'pre',
  async resolveId(source, importer, options) {
    if (
      !importer ||
      source.startsWith('.') ||
      source.startsWith('\0') ||
      path.isAbsolute(source) ||
      importer.startsWith(voltoDir)
    ) {
      return null;
    }
    const resolved = await this.resolve(source, importer, {
      ...options,
      skipSelf: true,
    });
    if (resolved) {
      return resolved;
    }
    return this.resolve(source, path.join(voltoDir, 'package.json'), {
      ...options,
      skipSelf: true,
    });
  },
};

// Volto 19.7 declares its tests as `projects` rooted at its own folder, so the
// add-on tests run outside them. Reuse the settings of the `volto` project
// (jsdom, setup files) for this package instead.
const voltoProject = voltoVitestConfig.test.projects.find(
  (project) => project.test.name === 'volto',
);
const { name, root, ...voltoTest } = voltoProject.test;

export default defineConfig({
  plugins: [resolveFromVolto, ...voltoVitestConfig.plugins],
  resolve: {
    alias: aliases,
  },
  // The setup files of the Volto configuration live in the frontend's core,
  // outside this package, and Vite serves files only from folders it may read.
  server: {
    fs: {
      allow: [frontendDir, __dirname],
    },
  },
  test: {
    ...voltoTest,
    include: ['src/**/*.test.{js,jsx,ts,tsx}'],
    snapshotFormat: voltoVitestConfig.test.snapshotFormat,
    css: voltoVitestConfig.test.css,
  },
});
