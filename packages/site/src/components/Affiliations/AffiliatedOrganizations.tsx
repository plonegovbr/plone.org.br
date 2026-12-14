import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import OrganizationList from '@plone-collective/volto-casestudy/components/OrganizationList/OrganizationList';
import type { UserProfile } from '../../types/content';
import './affiliations.scss';

const messages = defineMessages({
  title: {
    id: 'affiliated_organizations_title',
    defaultMessage: 'Organizations',
  },
});

export interface AffiliatedOrganizationsProps {
  /** The profile, as the backend serializes it. */
  content: UserProfile;
}

/**
 * The organizations a person is affiliated with, at the foot of the profile.
 *
 * The list itself is the `OrganizationList` of `volto-casestudy`, so an
 * organization looks the same here as on a case study: its logo, or its
 * title when it has none. Registered in the `belowContent` slot for
 * UserProfile; the guard here only keeps it safe to use outside the slot.
 */
export const AffiliatedOrganizations = ({
  content,
}: AffiliatedOrganizationsProps) => {
  const intl = useIntl();
  const items = content?.affiliations ?? [];
  if (!items.length) return null;

  return (
    <div className="affiliations affiliated-organizations">
      <section className="affiliations-group">
        <h2 className="affiliations-title">
          {intl.formatMessage(messages.title)}
        </h2>
        <OrganizationList items={items} />
      </section>
    </div>
  );
};

export default AffiliatedOrganizations;
