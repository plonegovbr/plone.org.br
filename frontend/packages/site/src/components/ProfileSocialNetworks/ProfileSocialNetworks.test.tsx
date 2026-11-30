import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import Wrapper from '@plone/volto/storybook';
import ProfileSocialNetworks from './ProfileSocialNetworks';
import type { UserProfile } from '../../types/content';

function renderSection(content: Partial<UserProfile>) {
  return render(
    <Wrapper anonymous>
      <ProfileSocialNetworks content={content as UserProfile} />
    </Wrapper>,
  );
}

describe('ProfileSocialNetworks', () => {
  it('renders one entry per link with a target', () => {
    const { container } = renderSection({
      social_links: [
        { id: 'github', href: [{ '@id': 'https://github.com/ericof' }] },
        { id: 'mastodon', href: [] },
      ],
    } as Partial<UserProfile>);
    // `li` rather than `.item`: the link inside carries `item` too.
    expect(
      container.querySelectorAll(
        '.profile-social-networks .social-networks > li',
      ),
    ).toHaveLength(1);
  });

  it('renders nothing without links', () => {
    const { container } = renderSection({ social_links: [] });
    expect(container.querySelector('.profile-social-networks')).toBeNull();
  });

  it('survives content with no social_links key at all', () => {
    const { container } = renderSection({});
    expect(container.querySelector('.profile-social-networks')).toBeNull();
  });
});
