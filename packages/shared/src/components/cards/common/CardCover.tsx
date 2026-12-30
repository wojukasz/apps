import type { ReactElement } from 'react';
import React from 'react';
import type { ReusedCardCoverProps } from './SharedCardCover';
import { SharedCardCover } from './SharedCardCover';
import { CardImage } from './Card';
import { PicturelessCover } from './PicturelessCover';
import { useFeedView } from '../../../features/feedView/feedViewStore';

export function CardCover(props: ReusedCardCoverProps): ReactElement {
  const { hidesPictures } = useFeedView();
  const { post, onShare } = props;

  if (hidesPictures && post) {
    return <PicturelessCover post={post} onShare={onShare} />;
  }

  return (
    <SharedCardCover
      {...props}
      CardImageComponent={CardImage}
      renderOverlay={({ overlay, image }) => (
        <div className="pointer-events-none relative flex flex-1">
          {overlay}
          {image}
        </div>
      )}
    />
  );
}
