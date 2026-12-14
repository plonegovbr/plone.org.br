import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';

import AffiliatedOrganizations from './AffiliatedOrganizations';
import AffiliatedProfiles from './AffiliatedProfiles';
import type {
  AffiliatedOrganization,
  UserProfile,
  UserProfileSummary,
} from '../../types/content';

const PROFILES = [
  {
    '@id': 'https://plone.org.br/perfis/ana',
    '@type': 'UserProfile',
    title: 'Ana Lima',
    description: 'Desenvolvedora Plone',
  },
  {
    '@id': 'https://plone.org.br/perfis/bruno',
    '@type': 'UserProfile',
    title: 'Bruno Souza',
    description: '',
  },
] as UserProfileSummary[];

const ORGANIZATIONS = [
  {
    '@id': 'https://plone.org.br/organizacoes/acme',
    '@type': 'Organization',
    UID: 'acme-uid',
    title: 'Acme',
    description: '',
    review_state: 'published',
    image_field: '',
    image_scales: null,
  },
  {
    '@id': 'https://plone.org.br/organizacoes/globex',
    '@type': 'Organization',
    UID: 'globex-uid',
    title: 'Globex',
    description: '',
    review_state: 'published',
    image_field: '',
    image_scales: null,
  },
];

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <Story />
  </Wrapper>
);

const meta = {
  title: 'Public/Affiliations',
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The people list, as it renders at the foot of an organization. */
export const People: Story = {
  render: () => (
    <AffiliatedProfiles
      content={
        { affiliated_profiles: PROFILES } as unknown as AffiliatedOrganization
      }
    />
  ),
};

/** The organization list, as it renders at the foot of a profile. */
export const Organizations: Story = {
  render: () => (
    <AffiliatedOrganizations
      content={{ affiliations: ORGANIZATIONS } as unknown as UserProfile}
    />
  ),
};
