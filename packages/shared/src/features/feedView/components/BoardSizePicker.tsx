import type { KeyboardEvent, ReactElement } from 'react';
import React, { useRef, useState } from 'react';
import classNames from 'classnames';
import { pluralize } from '../../../lib/strings';
import {
  MAX_BOARD_COLUMNS,
  MAX_BOARD_ROWS,
  setFeedView,
  useFeedView,
} from '../feedViewStore';

const range = (length: number): number[] =>
  Array.from({ length }, (_, index) => index + 1);
const clamp = (value: number, max: number): number =>
  Math.min(Math.max(value, 1), max);
const describe = (columns: number, rows: number): string =>
  `${columns} ${pluralize('column', columns)} × ${rows} ${pluralize(
    'row',
    rows,
  )}`;

const arrowSteps: Partial<Record<string, [columns: number, rows: number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Picks columns and rows in one click, the way word processors insert a table. */
export const BoardSizePicker = (): ReactElement => {
  const { columns, rows } = useFeedView();
  const gridRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<{ columns: number; rows: number }>();
  const shown = preview ?? { columns, rows };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = arrowSteps[event.key];
    if (!step) {
      return;
    }
    event.preventDefault();
    const next = {
      columns: clamp(columns + step[0], MAX_BOARD_COLUMNS),
      rows: clamp(rows + step[1], MAX_BOARD_ROWS),
    };
    setPreview(undefined);
    setFeedView(next);
    gridRef.current
      ?.querySelector<HTMLElement>(`[data-cell="${next.columns}x${next.rows}"]`)
      ?.focus();
  };

  return (
    <div>
      <div
        ref={gridRef}
        role="radiogroup"
        aria-label="Board size"
        tabIndex={-1}
        className="inline-grid"
        style={{ gridTemplateColumns: `repeat(${MAX_BOARD_COLUMNS}, auto)` }}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setPreview(undefined)}
      >
        {range(MAX_BOARD_ROWS).flatMap((row) =>
          range(MAX_BOARD_COLUMNS).map((column) => {
            const isSelected = column === columns && row === rows;

            return (
              <button
                key={`${column}x${row}`}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={describe(column, row)}
                data-cell={`${column}x${row}`}
                tabIndex={isSelected ? 0 : -1}
                className="focus-outline rounded-6 p-0.5"
                onPointerEnter={() =>
                  setPreview({ columns: column, rows: row })
                }
                onClick={() => setFeedView({ columns: column, rows: row })}
              >
                <span
                  className={classNames(
                    'block size-5 rounded-4 border',
                    column <= shown.columns && row <= shown.rows
                      ? 'border-accent-cabbage-default bg-accent-cabbage-default'
                      : 'border-border-subtlest-secondary',
                  )}
                />
              </button>
            );
          }),
        )}
      </div>
      <p className="mt-1 text-text-tertiary typo-caption1">
        {describe(shown.columns, shown.rows)}
      </p>
    </div>
  );
};
