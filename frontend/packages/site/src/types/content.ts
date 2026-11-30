import type { Content, Image } from '@plone/types';
import type { OrganizationSummary } from '@plone-collective/volto-casestudy/types/content';
import type { SocialLink } from '@plonegovbr/volto-social-media/types/networks';

/** A UserProfile as summarized by the REST API, inside a list or relation. */
export interface UserProfileSummary {
  '@id': string;
  '@type': 'UserProfile';
  UID?: string;
  title: string;
  description?: string;
  review_state?: string;
  /**
   * Field holding the photo. A catalog brain sends `image`; a summary built
   * from the object, as `affiliated_profiles` is, sends `null`.
   */
  image_field?: string | null;
  /** Scales of the photo, keyed by field. Empty when there is no photo. */
  image_scales?: Record<string, Image[]> | null;
}

/**
 * A UserProfile, with the organizations of the `plonegovbr.site.affiliations`
 * behavior and the links of the social media behavior.
 */
export interface UserProfile extends Content {
  affiliations?: OrganizationSummary[];
  social_links?: SocialLink[];
}

/**
 * An Organization, with the profiles that point at it through
 * `affiliations`. The backend adds `affiliated_profiles` to the add-on's
 * serialization.
 */
export interface AffiliatedOrganization extends Content {
  affiliated_profiles?: UserProfileSummary[];
}
