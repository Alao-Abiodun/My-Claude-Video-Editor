import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {Main, DURATION} from './Main';
import {FPS} from './kit';
import {Order, ORDER_DURATION} from './order/Order';
import {Reel, REEL_DURATION} from './reel/Reel';
import {Full, FULL_DURATION} from './full/Full';
import {MReel, MREEL_DURATION} from './mreel/MReel';
import {Inv, invDuration} from './inv/Inv';
import {SA, saDuration} from './sa/SA';
import {PS, psDuration} from './ps/PS';

const handle = delayRender('fonts');
Promise.all(
  [400, 600, 800].map((w) => {
    const f = new FontFace('Poppins', `url(${staticFile(`fonts/poppins-latin-${w}-normal.woff2`)}) format('woff2')`, {weight: String(w)});
    document.fonts.add(f);
    return f.load();
  }),
).then(() => continueRender(handle));

export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="OrderPlaced" component={Order} durationInFrames={Math.round(ORDER_DURATION * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Reel" component={Reel} durationInFrames={Math.round(REEL_DURATION * FPS)} fps={FPS} width={1080} height={1920} />
 <Composition id="MainReel" component={MReel} defaultProps={{fmt: 'reel' as const}} durationInFrames={Math.round(MREEL_DURATION * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="MainFeed" component={MReel} defaultProps={{fmt: 'feed' as const}} durationInFrames={Math.round(MREEL_DURATION * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="InvAdReel" component={Inv} defaultProps={{cut: 'ad' as const, fmt: 'reel' as const, capsAll: true}} durationInFrames={Math.round(invDuration('ad') * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="InvAdFeed" component={Inv} defaultProps={{cut: 'ad' as const, fmt: 'feed' as const, capsAll: true}} durationInFrames={Math.round(invDuration('ad') * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="InvShortReel" component={Inv} defaultProps={{cut: 'short' as const, fmt: 'reel' as const, capsAll: false}} durationInFrames={Math.round(invDuration('short') * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="InvMidFeed" component={Inv} defaultProps={{cut: 'mid' as const, fmt: 'feed' as const, capsAll: false}} durationInFrames={Math.round(invDuration('mid') * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="InvMidFeedCaps" component={Inv} defaultProps={{cut: 'mid' as const, fmt: 'feed' as const, capsAll: true}} durationInFrames={Math.round(invDuration('mid') * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="InvFullFeed" component={Inv} defaultProps={{cut: 'full' as const, fmt: 'feed' as const, capsAll: true}} durationInFrames={Math.round(invDuration('full') * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="SaFullFeed" component={SA} defaultProps={{cut: 'full' as const, fmt: 'feed' as const, capsAll: false}} durationInFrames={Math.round(saDuration('full') * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="SaFullFeedCaps" component={SA} defaultProps={{cut: 'full' as const, fmt: 'feed' as const, capsAll: true}} durationInFrames={Math.round(saDuration('full') * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="SaFullReel" component={SA} defaultProps={{cut: 'full' as const, fmt: 'reel' as const, capsAll: false}} durationInFrames={Math.round(saDuration('full') * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="SaShortReel" component={SA} defaultProps={{cut: 'short' as const, fmt: 'reel' as const, capsAll: false}} durationInFrames={Math.round(saDuration('short') * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="SaShortFeed" component={SA} defaultProps={{cut: 'short' as const, fmt: 'feed' as const, capsAll: false}} durationInFrames={Math.round(saDuration('short') * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="PsLongReel" component={PS} defaultProps={{cut: 'long' as const, fmt: 'reel' as const, capsAll: false}} durationInFrames={Math.round(psDuration('long') * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="PsLongFeed" component={PS} defaultProps={{cut: 'long' as const, fmt: 'feed' as const, capsAll: false}} durationInFrames={Math.round(psDuration('long') * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="PsLongFeedCaps" component={PS} defaultProps={{cut: 'long' as const, fmt: 'feed' as const, capsAll: true}} durationInFrames={Math.round(psDuration('long') * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="PsAdReel" component={PS} defaultProps={{cut: 'ad' as const, fmt: 'reel' as const, capsAll: true}} durationInFrames={Math.round(psDuration('ad') * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="PsAdFeed" component={PS} defaultProps={{cut: 'ad' as const, fmt: 'feed' as const, capsAll: true}} durationInFrames={Math.round(psDuration('ad') * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="PsReel" component={PS} defaultProps={{cut: 'full' as const, fmt: 'reel' as const, capsAll: false}} durationInFrames={Math.round(psDuration('full') * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="PsFeed" component={PS} defaultProps={{cut: 'full' as const, fmt: 'feed' as const, capsAll: false}} durationInFrames={Math.round(psDuration('full') * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="PsFeedCaps" component={PS} defaultProps={{cut: 'full' as const, fmt: 'feed' as const, capsAll: true}} durationInFrames={Math.round(psDuration('full') * FPS)} fps={FPS} width={1080} height={1350} />
    <Composition id="ReelFull" component={Full} durationInFrames={Math.round(FULL_DURATION * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
