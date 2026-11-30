import React from 'react';
import Image from '@plone/volto/components/theme/Image/Image';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import {
  colorFor,
  initialsFor,
} from '@plone-collective/volto-identity/helpers/avatar';
import type { UserProfileSummary } from '../../types/content';

/** Field the photo of a UserProfile lives in. */
export const PHOTO_FIELD = 'image';

export interface UserProfileListItemProps {
  /** The profile, as the REST API summarizes it. */
  item: UserProfileSummary;
}

/**
 * Return the field holding the profile's photo, or `undefined` without one.
 *
 * A summary built from the object, as `affiliated_profiles` is, carries the
 * scales but no `image_field`, so the field is read from `image_scales`.
 *
 * @param item The profile summary.
 * @returns The field name, or `undefined` when there is no photo.
 */
export function photoFieldOf(item: UserProfileSummary): string | undefined {
  const field = item.image_field || PHOTO_FIELD;
  return item.image_scales?.[field]?.length ? field : undefined;
}

/**
 * One person, as a card: photo, name linked to the profile, and description.
 *
 * The name is the only link; it stretches over the whole card, so the card is
 * one click target and one stop on the keyboard. A person without a photo
 * gets their initials, on the colour `volto-identity` derives from the
 * profile id, the same stand-in the toolbar avatar uses.
 */
export const UserProfileListItem = ({ item }: UserProfileListItemProps) => {
  const photoField = photoFieldOf(item);
  const profileId = item['@id'].split('/').pop();

  return (
    <li className="user-profile-list-item user-profile-card">
      <div className="user-profile-photo">
        {photoField ? (
          <Image
            item={item}
            imageField={photoField}
            alt=""
            loading="lazy"
            sizes="128px"
          />
        ) : (
          <span
            className="user-profile-initials"
            style={{ backgroundColor: colorFor(profileId) }}
            aria-hidden="true"
          >
            {initialsFor(item.title)}
          </span>
        )}
      </div>
      <div className="user-profile-info">
        {/* `card-primary-link`: the theme's own name for the link that
            stretches over a card, which its content link styles leave alone. */}
        <UniversalLink
          item={item}
          className="user-profile-name card-primary-link"
        >
          {item.title}
        </UniversalLink>
        {item.description ? (
          <p className="user-profile-description">{item.description}</p>
        ) : null}
      </div>
    </li>
  );
};

export default UserProfileListItem;
