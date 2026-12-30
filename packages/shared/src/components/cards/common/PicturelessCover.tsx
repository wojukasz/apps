import type { ReactElement } from 'react';
import React from 'react';
import type { Post } from '../../../graphql/posts';
import { useCardCover } from '../../../hooks/feed/useCardCover';

interface PicturelessCoverProps {
  post: Post;
  onShare?: (post: Post) => void;
  /** List cards already show the summary next to the picture. */
  isList?: boolean;
}

/**
 * Takes the cover picture's place, at its height so the cards of a row still
 * line up, and keeps the prompts that cover a picture after an action.
 */
export const PicturelessCover = ({
  post,
  onShare,
  isList = false,
}: PicturelessCoverProps): ReactElement | null => {
  const { overlay } = useCardCover({ post, onShare, hasImage: false });

  if (overlay) {
    return (
      <div className="relative mx-1 mb-1 mt-2 h-40 min-w-60">{overlay}</div>
    );
  }

  if (isList) {
    return null;
  }

  return (
    <p className="mx-4 mb-1 mt-2 line-clamp-8 h-40 break-words text-text-tertiary typo-callout">
      {post.summary || post.sharedPost?.summary}
    </p>
  );
};
