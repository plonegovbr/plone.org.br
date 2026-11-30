import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import Wrapper from '@plone/volto/storybook';
import UserProfileList from './UserProfileList';
import type { UserProfileSummary } from '../../types/content';

const ANA = {
  '@id': 'http://localhost:8080/Plone/profiles/ana',
  '@type': 'UserProfile',
  title: 'Ana Lima',
  description: 'Desenvolvedora',
} as UserProfileSummary;

const BRUNO = {
  '@id': 'http://localhost:8080/Plone/profiles/bruno',
  '@type': 'UserProfile',
  title: 'Bruno Souza',
  description: '',
} as UserProfileSummary;

function renderList(items: UserProfileSummary[], className?: string) {
  return render(
    <Wrapper anonymous>
      <UserProfileList items={items} className={className} />
    </Wrapper>,
  );
}

describe('UserProfileList', () => {
  it('renders one entry per profile, in the given order', () => {
    const { container } = renderList([ANA, BRUNO]);
    const names = [...container.querySelectorAll('.user-profile-name')].map(
      (node) => node.textContent,
    );
    expect(names).toEqual(['Ana Lima', 'Bruno Souza']);
  });

  it('links each name to the profile', () => {
    const { getByText } = renderList([ANA]);
    expect(getByText('Ana Lima').closest('a')?.getAttribute('href')).toBe(
      '/profiles/ana',
    );
  });

  it('shows the description only when there is one', () => {
    const { container } = renderList([ANA, BRUNO]);
    const descriptions = container.querySelectorAll(
      '.user-profile-description',
    );
    expect(descriptions).toHaveLength(1);
    expect(descriptions[0].textContent).toBe('Desenvolvedora');
  });

  it('adds extra classes to the wrapper', () => {
    const { container } = renderList([ANA], 'extra');
    expect(container.querySelector('.user-profile-list.extra')).not.toBeNull();
  });

  it('renders nothing for an empty list', () => {
    const { container } = renderList([]);
    expect(container.querySelector('.user-profile-list')).toBeNull();
  });
});
