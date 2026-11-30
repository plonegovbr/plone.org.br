import { describe, it, expect } from 'vitest';
import type { ConfigType } from '@plone/registry';
import install, { CASESTUDY_SETTINGS } from './settings';

/** A config as `volto-casestudy` leaves it: its own defaults in place. */
function makeConfig() {
  return {
    settings: {
      casestudy: {
        metadata: {
          order: ['organizations', 'providers'],
          startFormat: 'date',
          organizationsDisplay: 'logo',
          providersDisplay: 'logo',
        },
      },
    },
  } as unknown as ConfigType;
}

/** The casestudy metadata settings of a config. */
function metadataOf(config: ConfigType) {
  return (
    config.settings.casestudy as {
      metadata: typeof CASESTUDY_SETTINGS.metadata;
    }
  ).metadata;
}

describe('install', () => {
  it('sets the language to Brazilian Portuguese', () => {
    const config = install(makeConfig());
    expect(config.settings.defaultLanguage).toBe('pt-br');
    expect(config.settings.supportedLanguages).toEqual(['pt-br']);
  });

  it('replaces the casestudy defaults with the site settings', () => {
    const metadata = metadataOf(install(makeConfig()));
    expect(metadata).toEqual(CASESTUDY_SETTINGS.metadata);
  });

  it('shows organizations and providers by name', () => {
    const metadata = metadataOf(install(makeConfig()));
    expect(metadata.organizationsDisplay).toBe('name');
    expect(metadata.providersDisplay).toBe('name');
  });

  it('shows the start as a year', () => {
    expect(metadataOf(install(makeConfig())).startFormat).toBe('year');
  });

  it('copies the order, so changing the config leaves the constant alone', () => {
    const before = [...CASESTUDY_SETTINGS.metadata.order];
    const metadata = metadataOf(install(makeConfig()));
    metadata.order.pop();
    expect(CASESTUDY_SETTINGS.metadata.order).toEqual(before);
  });
});
