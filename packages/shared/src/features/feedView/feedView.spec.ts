import { fitBoardGrid } from './boardGrid';
import { defaultFeedView, parseFeedView } from './feedViewStore';

describe('parseFeedView', () => {
  it.each([null, 'not json', 'null', '[]'])(
    'falls back to the defaults for %s',
    (stored) => {
      expect(parseFeedView(stored)).toEqual(defaultFeedView);
    },
  );

  it('keeps valid values and repairs the rest', () => {
    expect(
      parseFeedView(
        JSON.stringify({
          isBoard: true,
          columns: 99,
          rows: 'two',
          postLimit: 7,
          hiddenCategoryIds: 'popular',
        }),
      ),
    ).toEqual({
      ...defaultFeedView,
      isBoard: true,
      columns: 10,
      hiddenCategoryIds: [],
    });
  });
});

describe('fitBoardGrid', () => {
  const requested = { columns: 4, rows: 2, cardsCount: 8 };

  it('gives the requested size when it fits', () => {
    expect(fitBoardGrid({ ...requested, width: 2100, height: 900 })).toEqual({
      columns: 4,
      rows: 2,
    });
  });

  it('drops columns and rows that would be too small to read', () => {
    expect(fitBoardGrid({ ...requested, width: 600, height: 300 })).toEqual({
      columns: 2,
      rows: 1,
    });
  });

  it('does not leave empty columns when there are few cards', () => {
    expect(
      fitBoardGrid({ ...requested, cardsCount: 3, width: 2100, height: 900 }),
    ).toEqual({ columns: 2, rows: 2 });
  });
});
