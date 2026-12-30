import { useLayoutEffect, useState } from 'react';

export const BOARD_GAP = 12;
const MIN_CARD_WIDTH = 280;
const MIN_CARD_HEIGHT = 200;

interface BoardGrid {
  columns: number;
  rows: number;
}

interface FitBoardGridProps extends BoardGrid {
  width: number;
  height: number;
  cardsCount: number;
}

const countThatFits = (available: number, minSize: number): number =>
  Math.max(1, Math.floor((available + BOARD_GAP) / (minSize + BOARD_GAP)));

/**
 * Reduces the requested grid to what the board can show at a readable card
 * size and to what the cards can fill. The rest is reached by scrolling
 * sideways.
 */
export const fitBoardGrid = ({
  columns,
  rows,
  width,
  height,
  cardsCount,
}: FitBoardGridProps): BoardGrid => {
  const cards = Math.max(1, cardsCount);
  const fittedRows = Math.min(
    rows,
    cards,
    countThatFits(height, MIN_CARD_HEIGHT),
  );

  return {
    rows: fittedRows,
    columns: Math.min(
      columns,
      Math.ceil(cards / fittedRows),
      countThatFits(width, MIN_CARD_WIDTH),
    ),
  };
};

/** Null until the board has been measured, which happens before it paints. */
export const useBoardGrid = (
  container: HTMLElement | null,
  { columns, rows, cardsCount }: BoardGrid & { cardsCount: number },
): BoardGrid | null => {
  const [size, setSize] = useState<{ width: number; height: number }>();

  useLayoutEffect(() => {
    if (!container) {
      return undefined;
    }

    const measure = () => {
      const { clientWidth: width, clientHeight: height } = container;
      setSize((previous) =>
        previous?.width === width && previous.height === height
          ? previous
          : { width, height },
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);

    return () => observer.disconnect();
  }, [container]);

  return size ? fitBoardGrid({ ...size, columns, rows, cardsCount }) : null;
};
