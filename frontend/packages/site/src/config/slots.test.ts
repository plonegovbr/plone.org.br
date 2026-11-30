import { describe, it, expect } from 'vitest';
import type { ConfigType } from '@plone/registry';
import installSlots, {
  AFFILIATED_ORGANIZATIONS_COMPONENT,
  AFFILIATED_PROFILES_COMPONENT,
  BELOW_CONTENT_SLOT,
  ORGANIZATION_FOOTER_SLOT,
  PROFILE_SOCIAL_NETWORKS_COMPONENT,
  hasAffiliatedProfiles,
  hasAffiliations,
  hasSocialLinks,
} from './slots';
import AffiliatedOrganizations from '../components/Affiliations/AffiliatedOrganizations';
import AffiliatedProfiles from '../components/Affiliations/AffiliatedProfiles';
import ProfileSocialNetworks from '../components/ProfileSocialNetworks/ProfileSocialNetworks';

/** One `registerSlotComponent` call, as the stub below records it. */
interface RecordedSlot {
  slot: string;
  name: string;
  component: unknown;
  predicates?: ((args: unknown) => boolean)[];
}

/** A registry stub holding just what `installSlots` touches. */
function makeConfig() {
  const registeredSlots: RecordedSlot[] = [];
  return {
    registeredSlots,
    registerSlotComponent: (options: RecordedSlot) => {
      registeredSlots.push(options);
    },
  } as unknown as ConfigType;
}

/** The registration a stub config recorded under one component name. */
function entryOf(config: ConfigType, name: string): RecordedSlot {
  const entries = (config as unknown as { registeredSlots: RecordedSlot[] })
    .registeredSlots;
  const entry = entries.find((item) => item.name === name);
  if (!entry) throw new Error(`no slot component named ${name}`);
  return entry;
}

/** What `SlotRenderer` hands a predicate on a content page. */
function args(content: unknown, search = '') {
  return { content, location: { search } } as never;
}

describe('installSlots', () => {
  it('puts the people list in the organization footer', () => {
    const entry = entryOf(
      installSlots(makeConfig()),
      AFFILIATED_PROFILES_COMPONENT,
    );
    expect(entry.slot).toBe(ORGANIZATION_FOOTER_SLOT);
    expect(entry.component).toBe(AffiliatedProfiles);
    expect(entry.predicates).toEqual([hasAffiliatedProfiles]);
  });

  it('puts the organization list below the content', () => {
    const entry = entryOf(
      installSlots(makeConfig()),
      AFFILIATED_ORGANIZATIONS_COMPONENT,
    );
    expect(entry.slot).toBe(BELOW_CONTENT_SLOT);
    expect(entry.component).toBe(AffiliatedOrganizations);
  });

  it('puts the social networks below the content', () => {
    const entry = entryOf(
      installSlots(makeConfig()),
      PROFILE_SOCIAL_NETWORKS_COMPONENT,
    );
    expect(entry.slot).toBe(BELOW_CONTENT_SLOT);
    expect(entry.component).toBe(ProfileSocialNetworks);
  });

  it('registers the social networks before the organizations', () => {
    // A slot renders its components in registration order.
    const config = installSlots(makeConfig());
    const names = (
      config as unknown as { registeredSlots: RecordedSlot[] }
    ).registeredSlots
      .filter((item) => item.slot === BELOW_CONTENT_SLOT)
      .map((item) => item.name);
    expect(names).toEqual([
      PROFILE_SOCIAL_NETWORKS_COMPONENT,
      AFFILIATED_ORGANIZATIONS_COMPONENT,
    ]);
  });

  it('returns the config it was given', () => {
    const config = makeConfig();
    expect(installSlots(config)).toBe(config);
  });
});

describe('social networks predicates', () => {
  /** A social link, with or without a target. */
  const link = (href?: string) => ({
    id: 'github',
    href: href ? [{ '@id': href }] : [],
  });

  /** True when every predicate of the registration passes. */
  function renders(content: unknown, search = '') {
    const entry = entryOf(
      installSlots(makeConfig()),
      PROFILE_SOCIAL_NETWORKS_COMPONENT,
    );
    return (entry.predicates ?? []).every((predicate) =>
      predicate(args(content, search)),
    );
  }

  it('renders on a profile with a link', () => {
    expect(
      renders({
        '@type': 'UserProfile',
        social_links: [link('https://github.com/ericof')],
      }),
    ).toBe(true);
  });

  it('skips a profile whose links all lack a target', () => {
    expect(renders({ '@type': 'UserProfile', social_links: [link()] })).toBe(
      false,
    );
  });

  it('skips any other content type', () => {
    // Organizations carry `social_links` too.
    expect(
      renders({
        '@type': 'Organization',
        social_links: [link('https://github.com/plone')],
      }),
    ).toBe(false);
  });

  it('is false when there is no content at all', () => {
    expect(hasSocialLinks({})).toBe(false);
  });
});

describe('organization list predicates', () => {
  /** True when every predicate of the registration passes. */
  function renders(content: unknown, search = '') {
    const entry = entryOf(
      installSlots(makeConfig()),
      AFFILIATED_ORGANIZATIONS_COMPONENT,
    );
    return (entry.predicates ?? []).every((predicate) =>
      predicate(args(content, search)),
    );
  }

  it('renders on a profile with affiliations', () => {
    expect(renders({ '@type': 'UserProfile', affiliations: [{}] })).toBe(true);
  });

  it('skips a profile without affiliations', () => {
    expect(renders({ '@type': 'UserProfile', affiliations: [] })).toBe(false);
  });

  it('skips any other content type', () => {
    // `belowContent` is rendered on every view, so the type check is what
    // keeps the list on profiles only.
    expect(renders({ '@type': 'Document', affiliations: [{}] })).toBe(false);
  });

  it('skips the add form of a profile', () => {
    // On `?type=UserProfile` the content is still the parent folder.
    expect(renders({ '@type': 'Folder' }, '?type=UserProfile')).toBe(false);
  });
});

describe('hasAffiliatedProfiles', () => {
  it('is true when someone is affiliated', () => {
    expect(hasAffiliatedProfiles(args({ affiliated_profiles: [{}] }))).toBe(
      true,
    );
  });

  it('is false for an empty list', () => {
    expect(hasAffiliatedProfiles(args({ affiliated_profiles: [] }))).toBe(
      false,
    );
  });

  it('is false when the key is missing', () => {
    // A backend without the site's serializer does not send it.
    expect(hasAffiliatedProfiles(args({}))).toBe(false);
  });

  it('is false when there is no content at all', () => {
    expect(hasAffiliatedProfiles({})).toBe(false);
  });
});

describe('hasAffiliations', () => {
  it('is false when there is no content at all', () => {
    expect(hasAffiliations({})).toBe(false);
  });
});
