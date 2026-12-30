import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import post from '../../../../__tests__/fixture/post';
import { TestBootProvider } from '../../../../__tests__/helpers/boot';
import { setFeedView } from '../../../features/feedView/feedViewStore';
import { CardCover } from './CardCover';
import { CardCoverList } from './list/CardCover';

const imageProps = { alt: 'Post Cover image', src: post.image };
const summary = 'What the post says';

afterEach(() => act(() => setFeedView({ hidesPictures: false })));

describe('card covers without pictures', () => {
  it('swaps the picture of a grid card for its summary', () => {
    render(
      <TestBootProvider client={new QueryClient()}>
        <CardCover post={{ ...post, summary }} imageProps={imageProps} />
      </TestBootProvider>,
    );
    expect(screen.getByAltText('Post Cover image')).toBeInTheDocument();

    act(() => setFeedView({ hidesPictures: true }));

    expect(screen.queryByAltText('Post Cover image')).not.toBeInTheDocument();
    expect(screen.getByText(summary)).toBeInTheDocument();
  });

  it('drops the picture of a list card, which has its summary already', () => {
    act(() => setFeedView({ hidesPictures: true }));
    render(
      <TestBootProvider client={new QueryClient()}>
        <CardCoverList post={{ ...post, summary }} imageProps={imageProps} />
      </TestBootProvider>,
    );

    expect(screen.queryByAltText('Post Cover image')).not.toBeInTheDocument();
    expect(screen.queryByText(summary)).not.toBeInTheDocument();
  });
});
