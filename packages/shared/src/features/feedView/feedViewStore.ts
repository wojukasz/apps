import { useSyncExternalStore } from 'react';
import { isExtension } from '../../lib/func';
import { storageWrapper } from '../../lib/storageWrapper';

export const FEED_VIEW_STORAGE_KEY = 'feed-view';
export const MAX_BOARD_COLUMNS = 10;
export const MAX_BOARD_ROWS = 4;
export const BOARD_POST_LIMITS = [3, 5, 10, 20, 30];

export interface FeedView {
  /** Every category side by side on one page, instead of one feed. */
  isBoard: boolean;
  /** Feed cards show the summary where the cover picture would be. */
  hidesPictures: boolean;
  columns: number;
  rows: number;
  /** How many posts each category lists. */
  postLimit: number;
  /** Small pictures next to the titles on the board. */
  showsThumbnails: boolean;
  /** Hidden rather than shown, so a feed created later appears by itself. */
  hiddenCategoryIds: string[];
}

export const defaultFeedView: FeedView = {
  isBoard: isExtension,
  hidesPictures: isExtension,
  columns: 4,
  rows: 2,
  postLimit: 10,
  showsThumbnails: true,
  hiddenCategoryIds: [],
};

const clampCount = (value: unknown, max: number, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Math.max(Math.round(value), 1), max)
    : fallback;

export const parseFeedView = (stored: string | null): FeedView => {
  try {
    const value = { ...defaultFeedView, ...JSON.parse(stored ?? '{}') };

    return {
      isBoard: !!value.isBoard,
      hidesPictures: !!value.hidesPictures,
      columns: clampCount(
        value.columns,
        MAX_BOARD_COLUMNS,
        defaultFeedView.columns,
      ),
      rows: clampCount(value.rows, MAX_BOARD_ROWS, defaultFeedView.rows),
      postLimit: BOARD_POST_LIMITS.includes(value.postLimit)
        ? value.postLimit
        : defaultFeedView.postLimit,
      showsThumbnails: !!value.showsThumbnails,
      hiddenCategoryIds: Array.isArray(value.hiddenCategoryIds)
        ? value.hiddenCategoryIds
        : [],
    };
  } catch {
    return defaultFeedView;
  }
};

let current: FeedView | undefined;
const listeners = new Set<() => void>();

// Read synchronously, so the first paint is already the chosen view.
const getFeedView = (): FeedView => {
  current ??= parseFeedView(storageWrapper.getItem(FEED_VIEW_STORAGE_KEY));

  return current;
};

const onStorage = ({ key }: StorageEvent): void => {
  if (key !== null && key !== FEED_VIEW_STORAGE_KEY) {
    return;
  }
  current = undefined;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void): (() => void) => {
  if (!listeners.size) {
    window.addEventListener('storage', onStorage);
  }
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.removeEventListener('storage', onStorage);
    }
  };
};

/**
 * Kept on the device and out of the synced settings: the API rejects a
 * settings write that carries a flag it does not know.
 */
export const setFeedView = (changes: Partial<FeedView>): void => {
  current = { ...getFeedView(), ...changes };
  storageWrapper.setItem(FEED_VIEW_STORAGE_KEY, JSON.stringify(current));
  listeners.forEach((listener) => listener());
};

export const useFeedView = (): FeedView =>
  useSyncExternalStore(subscribe, getFeedView, () => defaultFeedView);
