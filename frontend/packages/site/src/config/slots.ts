import type { ConfigType } from '@plone/registry';
import { ContentTypeCondition } from '@plone/volto/helpers/Slots';
import AffiliatedOrganizations from '../components/Affiliations/AffiliatedOrganizations';
import AffiliatedProfiles from '../components/Affiliations/AffiliatedProfiles';
import ProfileSocialNetworks from '../components/ProfileSocialNetworks/ProfileSocialNetworks';
import type { AffiliatedOrganization, UserProfile } from '../types/content';

/** Slot at the foot of both organization views of `volto-casestudy`. */
export const ORGANIZATION_FOOTER_SLOT = 'organizationFooter';

/** Slot Volto renders below the content of every view. */
export const BELOW_CONTENT_SLOT = 'belowContent';

/** Name of the people list, inside the organization footer slot. */
export const AFFILIATED_PROFILES_COMPONENT = 'affiliatedProfiles';

/** Name of the organization list, inside the below content slot. */
export const AFFILIATED_ORGANIZATIONS_COMPONENT = 'affiliatedOrganizations';

/** Name of the social networks, inside the below content slot. */
export const PROFILE_SOCIAL_NETWORKS_COMPONENT = 'profileSocialNetworks';

/** Content type whose view gets the social networks and organization list. */
export const USER_PROFILE_TYPE = 'UserProfile';

/**
 * True when at least one profile is affiliated with the organization.
 *
 * Called with the arguments `SlotRenderer` collects; on an `Add` route there
 * is no content yet, which reads as false.
 */
export function hasAffiliatedProfiles({
  content,
}: {
  content?: AffiliatedOrganization;
}) {
  return (content?.affiliated_profiles?.length ?? 0) > 0;
}

/**
 * True when the profile is affiliated with at least one organization.
 *
 * Also what keeps the list off the `Add` form of a UserProfile:
 * `ContentTypeCondition` matches `?type=UserProfile` in the address, while
 * `content` is still the parent folder, with no `affiliations`.
 */
export function hasAffiliations({ content }: { content?: UserProfile }) {
  return (content?.affiliations?.length ?? 0) > 0;
}

/**
 * True when the profile has at least one social link with a target.
 *
 * `SocialNetworks` leaves out a link without a target, so a profile whose
 * links all lack one would render an empty list.
 */
export function hasSocialLinks({ content }: { content?: UserProfile }) {
  return (content?.social_links ?? []).some((link) =>
    Boolean(link?.href?.[0]?.['@id']),
  );
}

/**
 * Register the slot components of the site.
 *
 * :param config: the Volto configuration registry.
 * :returns: the same registry, so the installers can be chained.
 */
export default function installSlots(config: ConfigType) {
  config.registerSlotComponent({
    slot: ORGANIZATION_FOOTER_SLOT,
    name: AFFILIATED_PROFILES_COMPONENT,
    component: AffiliatedProfiles,
    predicates: [hasAffiliatedProfiles],
  });

  // A slot renders its components in the order they were registered: the
  // social networks go first, so they sit above the organizations.
  config.registerSlotComponent({
    slot: BELOW_CONTENT_SLOT,
    name: PROFILE_SOCIAL_NETWORKS_COMPONENT,
    component: ProfileSocialNetworks,
    predicates: [ContentTypeCondition([USER_PROFILE_TYPE]), hasSocialLinks],
  });

  config.registerSlotComponent({
    slot: BELOW_CONTENT_SLOT,
    name: AFFILIATED_ORGANIZATIONS_COMPONENT,
    component: AffiliatedOrganizations,
    predicates: [ContentTypeCondition([USER_PROFILE_TYPE]), hasAffiliations],
  });

  return config;
}
