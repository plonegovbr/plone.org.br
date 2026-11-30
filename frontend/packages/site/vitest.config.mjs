import { defineConfig } from 'vitest/config';
import voltoVitestConfig from '@plone/volto/vitest.config.mjs';
import path from 'path';

// Volto resolves an add-on name to its `src`; tests importing an add-on's
// components need the same alias. Volto runs the tests inside the projects of
// its `test.projects`, and each project carries its own `resolve.alias`, so
// the alias goes into every project as well as the top level.
const addonAliases = {
  '@plone-collective/volto-casestudy': path.resolve(
    __dirname,
    'node_modules/@plone-collective/volto-casestudy/src',
  ),
  '@plone-collective/volto-identity': path.resolve(
    __dirname,
    'node_modules/@plone-collective/volto-identity/src',
  ),
  '@plonegovbr/volto-social-media': path.resolve(
    __dirname,
    'node_modules/@plonegovbr/volto-social-media/src',
  ),
};

export default defineConfig({
  ...voltoVitestConfig,
  resolve: {
    alias: {
      '@plone/volto': path.resolve(__dirname, '../../core/packages/volto/src'), // Add paths accordingly
      ...addonAliases,
    },
  },
  test: {
    ...voltoVitestConfig.test,
    projects: voltoVitestConfig.test.projects.map((project) => ({
      ...project,
      resolve: {
        ...project.resolve,
        alias: { ...project.resolve?.alias, ...addonAliases },
      },
    })),
  },
});
