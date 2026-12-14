import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import Wrapper from '@plone/volto/storybook';
import UserProfileListItem, { photoFieldOf } from './UserProfileListItem';
import { profile } from './fixtures';
import type { UserProfileSummary } from '../../types/content';

function renderItem(item: UserProfileSummary) {
  return render(
    <Wrapper anonymous>
      <ul>
        <UserProfileListItem item={item} />
      </ul>
    </Wrapper>,
  );
}

describe('UserProfileListItem', () => {
  it('shows the photo when the profile has one', () => {
    const { container } = renderItem(profile('ana', 'Ana Lima', '', 64));
    const img = container.querySelector('.user-profile-photo img');
    expect(img?.getAttribute('src')).toBe(
      'https://picsum.photos/id/64/240/240',
    );
    expect(container.querySelector('.user-profile-initials')).toBeNull();
  });

  it('shows the initials when the profile has no photo', () => {
    const { container } = renderItem(profile('carla', 'Carla Mendes'));
    expect(container.querySelector('.user-profile-photo img')).toBeNull();
    expect(container.querySelector('.user-profile-initials')?.textContent).toBe(
      'CM',
    );
  });

  it('gives the same person the same colour', () => {
    const first = renderItem(profile('carla', 'Carla Mendes'));
    const second = renderItem(profile('carla', 'Carla M.'));
    const colour = (result: ReturnType<typeof renderItem>) =>
      (result.container.querySelector('.user-profile-initials') as HTMLElement)
        .style.backgroundColor;
    expect(colour(first)).toBe(colour(second));
  });

  it('links the name to the profile', () => {
    const { getByText } = renderItem(profile('ana', 'Ana Lima'));
    expect(getByText('Ana Lima').closest('a')?.getAttribute('href')).toBe(
      'https://plone.org.br/membros/ana',
    );
  });

  it('has a single link, the card link', () => {
    // The name link stretches over the card: one stop per person.
    const { container } = renderItem(profile('ana', 'Ana Lima', '', 64));
    const links = container.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0].classList.contains('card-primary-link')).toBe(true);
  });

  it('shows the description only when there is one', () => {
    const withText = renderItem(profile('ana', 'Ana Lima', 'Desenvolvedora'));
    expect(
      withText.container.querySelector('.user-profile-description')
        ?.textContent,
    ).toBe('Desenvolvedora');
    const without = renderItem(profile('eduarda', 'Eduarda Costa'));
    expect(
      without.container.querySelector('.user-profile-description'),
    ).toBeNull();
  });
});

describe('photoFieldOf', () => {
  it('reads the photo from image_scales when image_field is null', () => {
    // A summary built from the object, as in `affiliated_profiles`.
    expect(photoFieldOf(profile('ana', 'Ana Lima', '', 64))).toBe('image');
  });

  it('uses image_field when the summary carries it', () => {
    const item = {
      ...profile('ana', 'Ana Lima', '', 64),
      image_field: 'image',
    };
    expect(photoFieldOf(item)).toBe('image');
  });

  it('is undefined without scales for the field', () => {
    expect(photoFieldOf(profile('carla', 'Carla Mendes'))).toBeUndefined();
  });

  it('is undefined when image_scales is missing altogether', () => {
    const { image_scales: _unused, ...item } = profile('carla', 'Carla');
    expect(photoFieldOf(item as UserProfileSummary)).toBeUndefined();
  });
});
