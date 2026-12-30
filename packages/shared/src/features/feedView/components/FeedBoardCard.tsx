import type { ReactElement } from 'react';
import React, { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  ButtonSize,
  ButtonVariant,
} from '../../../components/buttons/Button';
import { ElementPlaceholder } from '../../../components/ElementPlaceholder';
import { FeedItemType } from '../../../components/cards/common/common';
import { useAuthContext } from '../../../contexts/AuthContext';
import type { Post } from '../../../graphql/posts';
import useLogImpression from '../../../hooks/feed/useLogImpression';
import type { PostItem } from '../../../hooks/useFeed';
import useOnPostClick from '../../../hooks/useOnPostClick';
import { Origin } from '../../../lib/log';
import type { BoardCategory } from '../boardCategories';
import { boardCategoryQueryOptions } from '../boardCategories';
import { useFeedView } from '../feedViewStore';
import { FeedBoardRow } from './FeedBoardRow';

const PLACEHOLDER_ROWS = Array.from({ length: 8 }, (_, index) => index);

interface FeedBoardCardProps {
  category: BoardCategory;
  /** Where the card sits, for the log. */
  column: number;
  columns: number;
}

interface LoggedRowProps extends Omit<FeedBoardCardProps, 'category'> {
  post: Post;
  index: number;
  feedName: string;
  showsThumbnail: boolean;
  onRead: (post: Post, index: number) => void;
}

// Logged like any feed card, since For you ranks on what the reader was shown.
const LoggedRow = ({
  post,
  index,
  showsThumbnail,
  onRead,
  ...position
}: LoggedRowProps): ReactElement => {
  const item = useMemo<PostItem>(
    () => ({ type: FeedItemType.Post, post, page: 0, index, dataUpdatedAt: 0 }),
    [post, index],
  );
  const ref = useLogImpression({
    ...position,
    item,
    index,
    row: index,
    origin: Origin.Feed,
  });

  return (
    <div
      ref={ref}
      className="border-b border-border-subtlest-tertiary last:border-b-0"
    >
      <FeedBoardRow
        post={post}
        showsThumbnail={showsThumbnail}
        onRead={() => onRead(post, index)}
      />
    </div>
  );
};

export const FeedBoardCard = ({
  category,
  column,
  columns,
}: FeedBoardCardProps): ReactElement => {
  const { user, isTokenValid } = useAuthContext();
  const { postLimit, showsThumbnails } = useFeedView();
  const queryClient = useQueryClient();
  const options = boardCategoryQueryOptions(category, user);
  const { queryKey } = options;
  const {
    data: posts,
    isError,
    refetch,
  } = useQuery({ ...options, enabled: !!isTokenValid });
  const { feedName, label, path } = category;
  const onPostClick = useOnPostClick({
    feedName,
    columns,
    origin: Origin.Feed,
  });

  const onRead = useCallback(
    (post: Post, index: number) => {
      onPostClick({ post, index, row: index, column });
      queryClient.setQueryData<Post[]>(queryKey, (current) =>
        current?.map((item) =>
          item.id === post.id ? { ...item, read: true } : item,
        ),
      );
    },
    [onPostClick, column, queryClient, queryKey],
  );

  const renderContent = () => {
    if (posts?.length) {
      return posts
        .slice(0, postLimit)
        .map((post, index) => (
          <LoggedRow
            key={post.id}
            post={post}
            index={index}
            column={column}
            columns={columns}
            feedName={feedName}
            showsThumbnail={showsThumbnails}
            onRead={onRead}
          />
        ));
    }

    if (posts) {
      return (
        <p className="p-3 text-text-tertiary typo-footnote">
          No posts here yet.
        </p>
      );
    }

    if (isError) {
      return (
        <div className="flex flex-col items-start gap-2 p-3 text-text-tertiary typo-footnote">
          This feed did not load.
          <Button
            size={ButtonSize.XSmall}
            variant={ButtonVariant.Float}
            onClick={() => refetch()}
          >
            Try again
          </Button>
        </div>
      );
    }

    return PLACEHOLDER_ROWS.map((row) => (
      <div key={row} aria-hidden className="flex flex-col gap-2 px-3 py-2">
        <ElementPlaceholder className="h-4 w-4/5 rounded-8" />
        <ElementPlaceholder className="h-3 w-full rounded-8" />
      </div>
    ));
  };

  return (
    <section
      aria-label={label}
      aria-busy={!posts && !isError}
      className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-16 border border-border-subtlest-tertiary bg-background-subtle"
    >
      <h2 className="flex shrink-0 border-b border-border-subtlest-tertiary px-3 py-2 font-bold typo-callout">
        <a href={path} className="min-w-0 shrink truncate hover:underline">
          {label}
        </a>
      </h2>
      {/* Focusable, so the arrow keys scroll it. */}
      <div
        role="group"
        aria-label={`${label} posts`}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {renderContent()}
      </div>
    </section>
  );
};
