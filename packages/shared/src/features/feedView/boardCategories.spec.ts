import { QueryClient } from '@tanstack/react-query';
import post from '../../../__tests__/fixture/post';
import { gqlClient } from '../../graphql/common';
import { FEED_V2_QUERY } from '../../graphql/feed';
import { SharedFeedPage } from '../../components/utilities/common';
import { boardCategoryQueryOptions } from './boardCategories';

it('keeps the posts and skips the other items a feed can hold', async () => {
  jest.spyOn(gqlClient, 'request').mockResolvedValue({
    page: {
      pageInfo: { hasNextPage: false, endCursor: null },
      edges: [
        { node: { __typename: 'FeedHighlightsItem', highlights: [] } },
        { node: { __typename: 'FeedPostItem', feedMeta: null, post } },
        { node: { __typename: 'FeedSurveyItem', survey: { id: 's1' } } },
      ],
    },
  });

  const posts = await new QueryClient().fetchQuery(
    boardCategoryQueryOptions(
      {
        id: 'for-you',
        label: 'For you',
        path: '/my-feed',
        feedName: SharedFeedPage.MyFeed,
        query: FEED_V2_QUERY,
      },
      { id: 'u1' },
    ),
  );

  expect(posts.map(({ id }) => id)).toEqual([post.id]);
});
