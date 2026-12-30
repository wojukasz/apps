import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import post, { sharePost } from '../../../../__tests__/fixture/post';
import { TestBootProvider } from '../../../../__tests__/helpers/boot';
import type { Post } from '../../../graphql/posts';
import { PostType } from '../../../graphql/posts';
import { FeedBoardRow } from './FeedBoardRow';

const renderRow = (row: Post, showsThumbnail = false) =>
  render(
    <TestBootProvider client={new QueryClient()}>
      <FeedBoardRow
        post={row}
        showsThumbnail={showsThumbnail}
        onRead={jest.fn()}
      />
    </TestBootProvider>,
  );

describe('FeedBoardRow', () => {
  it('links the title to the article and the comments to the discussion', () => {
    renderRow({
      ...post,
      summary: 'What it says',
      numComments: 3,
      analytics: { impressions: 1500 },
    });

    expect(screen.getByRole('link', { name: post.title })).toHaveAttribute(
      'href',
      post.permalink,
    );
    expect(screen.getByRole('link', { name: /comments/ })).toHaveAttribute(
      'href',
      expect.stringContaining('/posts/'),
    );
    expect(screen.getByText('What it says')).toBeInTheDocument();
    expect(screen.getByTitle('1,500 impressions')).toBeInTheDocument();
  });

  it('leaves out what a post does not have', () => {
    renderRow({
      ...post,
      summary: undefined,
      analytics: undefined,
      numUpvotes: 0,
      numComments: 0,
      readTime: undefined,
    });

    expect(screen.getByRole('link', { name: post.title })).toBeInTheDocument();
    expect(
      screen.queryByText(/upvotes|comments|impressions/),
    ).not.toBeInTheDocument();
  });

  it('shows a small picture only when asked to', () => {
    const { unmount } = renderRow(post);
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
    unmount();

    renderRow(post, true);
    expect(screen.getByRole('presentation')).toBeInTheDocument();
  });

  it('names the squad when the source of the shared post is unknown', () => {
    const unknown = { ...post.source, id: 'unknown', name: 'unknown' };
    renderRow({
      ...sharePost,
      source: { ...post.source, id: 'squad', name: 'My squad' },
      sharedPost: { ...sharePost.sharedPost, source: unknown },
    } as Post);

    expect(screen.getByText('My squad')).toBeInTheDocument();
    expect(screen.queryByText('unknown')).not.toBeInTheDocument();
  });

  it('opens a post with no article of its own on daily.dev', () => {
    renderRow({ ...post, type: PostType.Freeform });

    expect(screen.getByRole('link', { name: post.title })).toHaveAttribute(
      'href',
      expect.stringContaining('/posts/'),
    );
  });

  it('describes the shared post when the share adds nothing', () => {
    const sharedPost = {
      ...sharePost.sharedPost,
      title: 'The original',
      summary: 'Its summary',
    } as Post['sharedPost'];
    renderRow({ ...sharePost, title: '', summary: '', sharedPost });

    expect(
      screen.getByRole('link', { name: 'The original' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Its summary')).toBeInTheDocument();
  });
});
