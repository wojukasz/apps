import type { ReactElement, ReactNode } from 'react';
import React from 'react';
import { Popover, PopoverTrigger } from '@radix-ui/react-popover';
import {
  Button,
  ButtonSize,
  ButtonVariant,
} from '../../../components/buttons/Button';
import { Checkbox } from '../../../components/fields/Checkbox';
import { Radio } from '../../../components/fields/Radio';
import { Switch } from '../../../components/fields/Switch';
import { IconSize } from '../../../components/Icon';
import { LayoutIcon } from '../../../components/icons';
import { PopoverContent } from '../../../components/popover/Popover';
import { Tooltip } from '../../../components/tooltip/Tooltip';
import { webappUrl } from '../../../lib/constants';
import { useBoardCategories } from '../boardCategories';
import { BOARD_POST_LIMITS, setFeedView, useFeedView } from '../feedViewStore';
import { BoardSizePicker } from './BoardSizePicker';

const postLimitOptions = BOARD_POST_LIMITS.map((limit) => ({
  label: `${limit}`,
  value: `${limit}`,
}));

const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}): ReactElement => (
  <div className="flex flex-col gap-1">
    <h3 className="font-bold text-text-tertiary typo-caption1">{title}</h3>
    {children}
  </div>
);

const BoardCategoryPicker = (): ReactElement => {
  const categories = useBoardCategories();
  const { hiddenCategoryIds } = useFeedView();

  return (
    <>
      {categories.map(({ id, label }) => (
        <Checkbox
          key={id}
          name={`board-category-${id}`}
          checked={!hiddenCategoryIds.includes(id)}
          onToggleCallback={(isShown) =>
            setFeedView({
              hiddenCategoryIds: isShown
                ? hiddenCategoryIds.filter((hidden) => hidden !== id)
                : [...hiddenCategoryIds, id],
            })
          }
        >
          {label}
        </Checkbox>
      ))}
      <a
        href={`${webappUrl}feeds/new`}
        className="text-text-link typo-footnote hover:underline"
      >
        Create a custom feed
      </a>
    </>
  );
};

/** How the new tab shows posts: board or single feed, its size and pictures. */
export const FeedViewMenu = (): ReactElement => {
  const { isBoard, hidesPictures, postLimit, showsThumbnails } = useFeedView();

  return (
    <Popover>
      <Tooltip content="View">
        <PopoverTrigger asChild>
          <Button
            type="button"
            size={ButtonSize.Small}
            variant={ButtonVariant.Tertiary}
            className="!size-8 !rounded-10 !p-0"
            icon={<LayoutIcon size={IconSize.XSmall} />}
            aria-label="View"
          />
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent
        align="end"
        sideOffset={6}
        collisionPadding={16}
        aria-label="View"
        className="z-popup flex max-h-[calc(var(--radix-popover-content-available-height)-1rem)] w-80 flex-col gap-4 overflow-y-auto rounded-16 border border-border-subtlest-tertiary bg-background-popover p-4 shadow-3"
      >
        <Switch
          inputId="feed-view-board-switch"
          name="feed-view-board"
          checked={isBoard}
          onToggle={() => setFeedView({ isBoard: !isBoard })}
        >
          All categories on one page
        </Switch>
        {isBoard ? (
          <>
            <Section title="Size">
              <BoardSizePicker />
            </Section>
            <Section title="Posts per category">
              <Radio
                name="board-post-limit"
                options={postLimitOptions}
                value={`${postLimit}`}
                onChange={(limit) => setFeedView({ postLimit: Number(limit) })}
                className={{
                  container: '!flex-row !gap-0',
                  content: '!pr-2.5',
                  label: '-ml-1.5',
                }}
              />
            </Section>
            <Switch
              inputId="feed-view-thumbnails-switch"
              name="feed-view-thumbnails"
              checked={showsThumbnails}
              onToggle={() =>
                setFeedView({ showsThumbnails: !showsThumbnails })
              }
            >
              Small pictures
            </Switch>
            <Section title="Categories">
              <BoardCategoryPicker />
            </Section>
          </>
        ) : (
          <Switch
            inputId="feed-view-pictures-switch"
            name="feed-view-pictures"
            checked={!hidesPictures}
            onToggle={() => setFeedView({ hidesPictures: !hidesPictures })}
          >
            Show pictures
          </Switch>
        )}
      </PopoverContent>
    </Popover>
  );
};
