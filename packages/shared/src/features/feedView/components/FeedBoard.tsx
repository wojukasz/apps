import type { ReactElement } from 'react';
import React, { useState } from 'react';
import classNames from 'classnames';
import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  ButtonSize,
  ButtonVariant,
} from '../../../components/buttons/Button';
import { IconSize } from '../../../components/Icon';
import { RefreshIcon } from '../../../components/icons';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Tooltip } from '../../../components/tooltip/Tooltip';
import { useAuthContext } from '../../../contexts/AuthContext';
import { generateQueryKey, RequestKey } from '../../../lib/query';
import { useBoardCategories } from '../boardCategories';
import { BOARD_GAP, useBoardGrid } from '../boardGrid';
import { useFeedView } from '../feedViewStore';
import { FeedBoardCard } from './FeedBoardCard';
import { FeedViewMenu } from './FeedViewMenu';

/** Every category as a card of plain rows, sized to fill the window. */
export const FeedBoard = (): ReactElement => {
  const { user } = useAuthContext();
  const queryClient = useQueryClient();
  const { columns, rows, hiddenCategoryIds } = useFeedView();
  const categories = useBoardCategories().filter(
    ({ id }) => !hiddenCategoryIds.includes(id),
  );
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const grid = useBoardGrid(container, {
    columns,
    rows,
    cardsCount: categories.length,
  });
  const queryKey = generateQueryKey(RequestKey.FeedBoard, user);
  const isRefreshing = useIsFetching({ queryKey }) > 0;

  return (
    <>
      <PageHeader title="Board">
        <Tooltip content="Refresh">
          <Button
            type="button"
            size={ButtonSize.Small}
            variant={ButtonVariant.Tertiary}
            className="!size-8 !rounded-10 !p-0"
            icon={
              <RefreshIcon
                size={IconSize.XSmall}
                className={classNames(isRefreshing && 'animate-spin')}
              />
            }
            aria-label="Refresh"
            disabled={isRefreshing}
            onClick={() => queryClient.invalidateQueries({ queryKey })}
          />
        </Tooltip>
        <FeedViewMenu />
      </PageHeader>
      {/* Out of the flow, so the cards fill the frame instead of growing it. */}
      <div className="relative min-h-80 flex-1">
        <div className="absolute inset-3" ref={setContainer}>
          {!categories.length && (
            <p className="p-3 text-text-tertiary typo-callout">
              Every category is hidden. Pick some in the View menu.
            </p>
          )}
          {!!grid && !!categories.length && (
            <div
              className="grid size-full grid-flow-col overflow-x-auto"
              style={{
                gap: BOARD_GAP,
                gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))`,
                gridAutoColumns: `calc((100% - ${
                  (grid.columns - 1) * BOARD_GAP
                }px) / ${grid.columns})`,
              }}
            >
              {categories.map((category, index) => (
                <FeedBoardCard
                  key={category.id}
                  category={category}
                  column={Math.floor(index / grid.rows)}
                  columns={grid.columns}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
