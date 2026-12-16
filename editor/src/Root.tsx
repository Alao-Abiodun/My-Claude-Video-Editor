import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {Main, DURATION} from './Main';
import {FPS} from './kit';

const handle = delayRender('fonts');
Promise.all(
  [400, 600, 800].map((w) => {
    const f = new FontFace('Poppins', `url(${staticFile(`fonts/poppins-latin-${w}-normal.woff2`)}) format('woff2')`, {weight: String(w)});
    document.fonts.add(f);
    return f.load();
  }),
).then(() => continueRender(handle));

export const Root: React.FC = () => (
  <Composition id="Main" component={Main} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1920} height={1080} />
);
