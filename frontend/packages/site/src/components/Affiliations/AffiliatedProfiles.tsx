import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import UserProfileList from '../UserProfileList/UserProfileList';
import type { AffiliatedOrganization } from '../../types/content';
import './affiliations.scss';

const messages = defineMessages({
  title: {
    id: 'affiliated_profiles_title',
    defaultMessage: 'People',
  },
});

export interface AffiliatedProfilesProps {
  /** The organization, as the backend serializes it. */
  content: AffiliatedOrganization;
}

/**
 * The people affiliated with an organization, at the foot of its page.
 *
 * Registered in the `organizationFooter` slot of `volto-casestudy`, which
 * both organization views render. Whether it renders at all is decided by the
 * `hasAffiliatedProfiles` predicate; the guard here only keeps it safe to use
 * outside the slot.
 */
export const AffiliatedProfiles = ({ content }: AffiliatedProfilesProps) => {
  const intl = useIntl();
  const items = content?.affiliated_profiles ?? [];
  if (!items.length) return null;

  return (
    <div className="affiliations affiliated-profiles">
      <section className="affiliations-group">
        <h2 className="affiliations-title">
          {intl.formatMessage(messages.title)}
        </h2>
        <UserProfileList items={items} />
      </section>
    </div>
  );
};

export default AffiliatedProfiles;
