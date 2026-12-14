import React from 'react';
import UserProfileListItem from './UserProfileListItem';
import type { UserProfileSummary } from '../../types/content';
import './user-profile-list.scss';

export interface UserProfileListProps {
  /** The profiles, as the REST API summarizes them. */
  items: UserProfileSummary[];
  /** Extra classes for the wrapper. */
  className?: string;
}

/**
 * A list of people, each rendered by `UserProfileListItem`.
 *
 * Takes profile *summaries*, so it renders whatever list the caller already
 * holds without another request.
 */
export const UserProfileList = ({ items, className }: UserProfileListProps) => {
  if (!items?.length) return null;

  return (
    <ul
      className={
        className ? `user-profile-list ${className}` : 'user-profile-list'
      }
    >
      {items.map((item) => (
        <UserProfileListItem key={item['@id']} item={item} />
      ))}
    </ul>
  );
};

export default UserProfileList;
