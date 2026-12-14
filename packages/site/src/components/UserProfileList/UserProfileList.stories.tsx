import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';

import UserProfileList from './UserProfileList';
import { TEN_PROFILES } from './fixtures';

// `public-ui` and `content-area` are where the list renders on a page: the
// theme's link and typography rules hang off them, so the story gets them too.
const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div className="public-ui">
      <div className="content-area" style={{ padding: 24 }}>
        <Story />
      </div>
    </div>
  </Wrapper>
);

const meta = {
  title: 'Public/UserProfileList',
  component: UserProfileList,
  decorators: [withWrapper],
  tags: ['autodocs'],
  argTypes: {
    items: { control: 'object' },
    className: { control: 'text' },
  },
} satisfies Meta<typeof UserProfileList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Ten people: photos and initials, long and missing descriptions. */
export const TenPeople: Story = {
  args: { items: TEN_PROFILES },
};

/** Three people. */
export const Few: Story = {
  args: { items: TEN_PROFILES.slice(0, 3) },
};

/** One person. */
export const Single: Story = {
  args: { items: TEN_PROFILES.slice(0, 1) },
};
