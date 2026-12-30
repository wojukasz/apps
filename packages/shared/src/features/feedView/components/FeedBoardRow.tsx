import type { ReactElement, ReactNode } from 'react';
import React from 'react';
import classNames from 'classnames';
import type { IconProps } from '../../../components/Icon';
import { IconSize } from '../../../components/Icon';
import {
  AnalyticsIcon,
  DiscussIcon,
  UpvoteIcon,
} from '../../../components/icons';
import { Image } from '../../../components/image/Image';
import { DateFormat } from '../../../components/utilities/DateFormat';
import { formatReadTime } from '../../../components/utilities/common';
import { useSettingsContext } from '../../../contexts/SettingsContext';
import type { Post } from '../../../graphql/posts';
import {
  isInternalReadType,
  isPostRead,
  isVideoPost,
} from '../../../graphql/posts';
import { TimeFormatType } from '../../../lib/dateFormat';
import { getResizedImageUrl } from '../../../lib/image';
import { combinedClicks } from '../../../lib/click';
import { getPostPath } from '../../../lib/links';
import { largeNumberFormat } from '../../../lib/numberFormat';
import { anchorDefaultRel } from '../../../lib/strings';

interface StatProps {
  icon: React.ComponentType<IconProps>;
  value?: number;
  label: string;
}

const Stat = ({ icon: Icon, value, label }: StatProps): ReactNode =>
  value ? (
    <span
      className="flex shrink-0 items-center gap-0.5"
      title={`${value.toLocaleString('en-US')} ${label}`}
    >
      <Icon size={IconSize.XXSmall} aria-hidden />
      {largeNumberFormat(value)}
      <span className="sr-only">{label}</span>
    </span>
  ) : null;

interface FeedBoardRowProps {
  post: Post;
  showsThumbnail?: boolean;
  onRead: () => void;
}

export const FeedBoardRow = ({
  post,
  showsThumbnail,
  onRead,
}: FeedBoardRowProps): ReactElement => {
  const { openNewTab } = useSettingsContext();
  // A share without a comment of its own is about the post it shares.
  const content = post.sharedPost ?? post;
  const title = post.title || content.title;
  const summary = post.summary || content.summary;
  const discussionLink = getPostPath(post);
  const articleLink = isInternalReadType(content)
    ? discussionLink
    : (content.permalink ?? discussionLink);
  const linkProps = {
    target: openNewTab ? '_blank' : '_self',
    rel: anchorDefaultRel,
  };
  const image = post.image || content.image;
  const source = [content.source, post.source].find(
    (candidate) => candidate?.name && candidate.id !== 'unknown',
  );
  const readTime = post.readTime ?? content.readTime;

  return (
    <article className="flex gap-3 px-3 py-2 hover:bg-surface-hover">
      {showsThumbnail && (
        <Image
          src={image ? getResizedImageUrl(image, 192) : undefined}
          alt=""
          loading="lazy"
          className="mt-0.5 h-12 w-16 rounded-8 object-cover"
        />
      )}
      <div className="min-w-0 flex-1">
        <a
          {...linkProps}
          {...combinedClicks(onRead)}
          href={articleLink}
          title={title}
          className={classNames(
            'line-clamp-2 break-words font-bold typo-footnote hover:underline',
            isPostRead(post) ? 'text-text-tertiary' : 'text-text-primary',
          )}
        >
          {title}
        </a>
        {!!summary && (
          <p
            className="mt-0.5 line-clamp-2 break-words text-text-tertiary typo-caption1"
            title={summary}
          >
            {summary}
          </p>
        )}
        <div className="mt-1 flex items-center gap-3 overflow-hidden whitespace-nowrap text-text-secondary typo-caption1">
          <Stat icon={UpvoteIcon} value={post.numUpvotes} label="upvotes" />
          {!!post.numComments && (
            <a
              {...linkProps}
              href={discussionLink}
              className="shrink-0 hover:text-text-primary"
            >
              <Stat
                icon={DiscussIcon}
                value={post.numComments}
                label="comments"
              />
            </a>
          )}
          <Stat
            icon={AnalyticsIcon}
            value={post.analytics?.impressions}
            label="impressions"
          />
          {!!readTime && (
            <span className="shrink-0">
              {formatReadTime(readTime)} {isVideoPost(post) ? 'watch' : 'read'}
            </span>
          )}
          <DateFormat date={post.createdAt} type={TimeFormatType.Post} />
          {!!source && (
            <span className="min-w-0 shrink truncate">{source.name}</span>
          )}
        </div>
      </div>
    </article>
  );
};
