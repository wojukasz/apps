import { useMemo } from 'react';
import { queryOptions } from '@tanstack/react-query';
import { useAuthContext } from '../../contexts/AuthContext';
import type { ExploreCategory } from '../../components/feeds/exploreCategories';
import { buildPersonalizedCategories } from '../../components/feeds/exploreCategories';
import { SharedFeedPage } from '../../components/utilities/common';
import { gqlClient } from '../../graphql/common';
import type { FeedData, FeedV2Data } from '../../graphql/feed';
import {
  ANONYMOUS_FEED_QUERY,
  CUSTOM_FEED_QUERY,
  FEED_V2_QUERY,
  FOLLOWING_FEED_QUERY,
  getFeedApiItemPost,
  MOST_DISCUSSED_FEED_QUERY,
  MOST_UPVOTED_FEED_QUERY,
  normalizeFeedPage,
  RankingAlgorithm,
} from '../../graphql/feed';
import type { Post } from '../../graphql/posts';
import { useFeeds } from '../../hooks/feed/useFeeds';
import { useConditionalFeature } from '../../hooks/useConditionalFeature';
import {
  customFeedVersion,
  feature,
  popularFeedVersion,
} from '../../lib/featureManagement';
import { webappUrl } from '../../lib/constants';
import {
  generateQueryKey,
  OtherFeedPage,
  RequestKey,
  StaleTime,
} from '../../lib/query';
import type { AllFeedPages } from '../../lib/query';
import type { LoggedUser } from '../../lib/user';

const POSTS_PER_CATEGORY = 30;
const LAST_WEEK = 7;

export interface BoardCategory extends Pick<
  ExploreCategory,
  'id' | 'label' | 'path'
> {
  feedName: AllFeedPages;
  query: string;
  variables?: Record<string, unknown>;
}

export const useBoardCategories = (): BoardCategory[] => {
  const { user } = useAuthContext();
  const { feeds } = useFeeds();
  const shouldEvaluate = !!user;
  const { value: forYouVersion } = useConditionalFeature({
    feature: feature.feedVersion,
    shouldEvaluate,
  });
  const { value: customVersion } = useConditionalFeature({
    feature: customFeedVersion,
    shouldEvaluate,
  });
  const { value: popularVersion } = useConditionalFeature({
    feature: popularFeedVersion,
    shouldEvaluate,
  });

  return useMemo(
    () => [
      {
        id: 'for-you',
        label: 'For you',
        path: `${webappUrl}my-feed`,
        feedName: SharedFeedPage.MyFeed,
        query: FEED_V2_QUERY,
        variables: {
          version: forYouVersion,
          ranking: RankingAlgorithm.Popularity,
        },
      },
      ...buildPersonalizedCategories(feeds?.edges ?? []).map(
        ({ id, label, path }) => ({
          id,
          label,
          path,
          feedName: SharedFeedPage.Custom,
          query: CUSTOM_FEED_QUERY,
          variables: { feedId: id, version: customVersion },
        }),
      ),
      {
        id: 'following',
        label: 'Following',
        path: `${webappUrl}following`,
        feedName: OtherFeedPage.Following,
        query: FOLLOWING_FEED_QUERY,
      },
      {
        id: 'popular',
        label: 'Popular',
        path: `${webappUrl}posts`,
        feedName: SharedFeedPage.Popular,
        query: ANONYMOUS_FEED_QUERY,
        variables: {
          version: popularVersion,
          ranking: RankingAlgorithm.Popularity,
        },
      },
      {
        id: 'upvoted',
        label: 'Most upvoted',
        path: `${webappUrl}posts/upvoted`,
        feedName: SharedFeedPage.Upvoted,
        query: MOST_UPVOTED_FEED_QUERY,
        variables: { period: LAST_WEEK },
      },
      {
        id: 'discussed',
        label: 'Best discussed',
        path: `${webappUrl}posts/discussed`,
        feedName: OtherFeedPage.ExploreDiscussed,
        query: MOST_DISCUSSED_FEED_QUERY,
        variables: { period: LAST_WEEK },
      },
    ],
    [feeds?.edges, forYouVersion, customVersion, popularVersion],
  );
};

export const boardCategoryQueryOptions = (
  { id, query, variables }: BoardCategory,
  user: Pick<LoggedUser, 'id'> | undefined,
) =>
  queryOptions({
    queryKey: generateQueryKey(RequestKey.FeedBoard, user, id, variables),
    queryFn: async (): Promise<Post[]> => {
      const { page } = normalizeFeedPage(
        await gqlClient.request<FeedData | FeedV2Data>(query, {
          ...variables,
          first: POSTS_PER_CATEGORY,
          loggedIn: !!user,
        }),
      );

      return page.edges
        .map(({ node }) => getFeedApiItemPost(node))
        .filter((post): post is Post => !!post);
    },
    staleTime: StaleTime.Default,
  });
