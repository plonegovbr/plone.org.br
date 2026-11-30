import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import Wrapper from '@plone/volto/storybook';
import AffiliatedOrganizations from './AffiliatedOrganizations';
import AffiliatedProfiles from './AffiliatedProfiles';
import type {
  AffiliatedOrganization,
  UserProfile,
  UserProfileSummary,
} from '../../types/content';

vi.mock('react-intl', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-intl')>();
  return {
    ...actual,
    useIntl: () => ({
      formatMessage: ({ defaultMessage }: { defaultMessage: string }) =>
        defaultMessage,
    }),
  };
});

const PROFILE = {
  '@id': 'http://localhost:8080/Plone/profiles/ana',
  '@type': 'UserProfile',
  title: 'Ana Lima',
} as UserProfileSummary;

const ORGANIZATION = {
  '@id': 'http://localhost:8080/Plone/organizations/acme',
  '@type': 'Organization',
  UID: 'acme-uid',
  title: 'Acme',
  description: '',
  review_state: 'published',
  image_field: '',
  image_scales: null,
};

describe('AffiliatedProfiles', () => {
  function renderSection(content: Partial<AffiliatedOrganization>) {
    return render(
      <Wrapper anonymous>
        <AffiliatedProfiles content={content as AffiliatedOrganization} />
      </Wrapper>,
    );
  }

  it('renders the people under a heading', () => {
    const { getByText, container } = renderSection({
      affiliated_profiles: [PROFILE],
    });
    expect(container.querySelector('h2')?.textContent).toBe('People');
    expect(getByText('Ana Lima')).toBeTruthy();
  });

  it('renders nothing without affiliated profiles', () => {
    const { container } = renderSection({ affiliated_profiles: [] });
    expect(container.querySelector('.affiliated-profiles')).toBeNull();
  });

  it('survives content with no affiliated_profiles key at all', () => {
    const { container } = renderSection({});
    expect(container.querySelector('.affiliated-profiles')).toBeNull();
  });
});

describe('AffiliatedOrganizations', () => {
  function renderSection(content: Partial<UserProfile>) {
    return render(
      <Wrapper anonymous>
        <AffiliatedOrganizations content={content as UserProfile} />
      </Wrapper>,
    );
  }

  it('renders the organizations under a heading', () => {
    const { getByText, container } = renderSection({
      affiliations: [ORGANIZATION],
    } as unknown as Partial<UserProfile>);
    expect(container.querySelector('h2')?.textContent).toBe('Organizations');
    expect(getByText('Acme')).toBeTruthy();
  });

  it('renders nothing without affiliations', () => {
    const { container } = renderSection({ affiliations: [] });
    expect(container.querySelector('.affiliated-organizations')).toBeNull();
  });

  it('survives content with no affiliations key at all', () => {
    const { container } = renderSection({});
    expect(container.querySelector('.affiliated-organizations')).toBeNull();
  });
});
