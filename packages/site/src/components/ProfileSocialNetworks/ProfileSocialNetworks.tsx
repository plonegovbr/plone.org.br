import React from 'react';
import SocialNetworks from '@plonegovbr/volto-social-media/components/SocialNetworks/SocialNetworks';
import type { UserProfile } from '../../types/content';

export interface ProfileSocialNetworksProps {
  /** The profile, as the backend serializes it. */
  content: UserProfile;
}

/**
 * The social networks of a person, below the content of their profile.
 *
 * A slot component is handed the whole `content`, while `SocialNetworks`
 * takes the links on their own: this unwraps `social_links` for it.
 * Registered in the `belowContent` slot for UserProfile, ahead of the
 * organization list; the guard here only keeps it safe outside the slot.
 */
export const ProfileSocialNetworks = ({
  content,
}: ProfileSocialNetworksProps) => {
  const networks = content?.social_links ?? [];
  if (!networks.length) return null;

  return (
    <div className="profile-social-networks">
      <SocialNetworks networks={networks} />
    </div>
  );
};

export default ProfileSocialNetworks;
