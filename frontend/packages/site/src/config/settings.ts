import type { ConfigType } from '@plone/registry';
import type { CaseStudySettings } from '@plone-collective/volto-casestudy/types/settings';

/**
 * Settings of the CaseStudyMetadata block of `volto-casestudy`.
 *
 * Every option is written out, the defaults included, so the site's choice is
 * read here rather than inferred from the add-on's defaults.
 */
export const CASESTUDY_SETTINGS: CaseStudySettings = {
  metadata: {
    // Every section but `country`, in the add-on's order. A section left out
    // of the list is never shown, even when the case study has a value for it.
    order: [
      'organizations',
      'providers',
      'industry',
      'start',
      'usages',
      'versions',
      'website',
      'subjects',
    ],
    // "Desde": the year alone.
    startFormat: 'year',
    // Organizations and providers by name, not by logo.
    organizationsDisplay: 'name',
    providersDisplay: 'name',
  },
};

export default function install(config: ConfigType) {
  // Language settings
  config.settings.defaultLanguage = 'pt-br';
  config.settings.supportedLanguages = ['pt-br'];

  // collective.casestudy. This package loads after the add-on, so these
  // values replace its defaults.
  config.settings.casestudy = {
    ...(config.settings.casestudy as CaseStudySettings | undefined),
    metadata: {
      ...CASESTUDY_SETTINGS.metadata,
      order: [...CASESTUDY_SETTINGS.metadata.order],
    },
  };

  return config;
}
