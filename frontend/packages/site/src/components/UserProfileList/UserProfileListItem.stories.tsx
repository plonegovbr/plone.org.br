import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';

import UserProfileListItem from './UserProfileListItem';
import { profile } from './fixtures';
import './user-profile-list.scss';

// The item outside its list, in the page context it renders in: the card
// styles hang off `.user-profile-list`, and the theme's off `public-ui` and
// `content-area`. A fixed width stands in for one column of the grid.
const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div className="public-ui">
      <div className="content-area" style={{ padding: 24 }}>
        <ul className="user-profile-list" style={{ maxWidth: '16rem' }}>
          <Story />
        </ul>
      </div>
    </div>
  </Wrapper>
);

const meta = {
  title: 'Public/UserProfileListItem',
  component: UserProfileListItem,
  decorators: [withWrapper],
  tags: ['autodocs'],
  argTypes: {
    item: { control: 'object' },
  },
} satisfies Meta<typeof UserProfileListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A person with a photo and a description. */
export const WithPhoto: Story = {
  args: { item: profile('ana', 'Ana Lima', 'Desenvolvedora Plone', 64) },
};

/** A person without a photo: their initials stand in for it. */
export const WithoutPhoto: Story = {
  args: { item: profile('carla', 'Carla Mendes', 'Gestora de conteúdo') },
};

/** A person with neither photo nor description. */
export const NameOnly: Story = {
  args: { item: profile('eduarda', 'Eduarda Costa') },
};
