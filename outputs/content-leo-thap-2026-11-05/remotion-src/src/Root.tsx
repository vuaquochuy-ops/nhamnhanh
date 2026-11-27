import React from 'react';
import {Composition} from 'remotion';
import {Promo, TOTAL} from './Promo';
import {Landing} from './Landing';
export const Root: React.FC = () => (
  <>
    <Composition id="Promo" component={Promo} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Landing" component={Landing} durationInFrames={1} fps={30} width={1080} height={1350} defaultProps={{withText: true}} />
    <Composition id="LandingClean" component={Landing} durationInFrames={1} fps={30} width={1080} height={1350} defaultProps={{withText: false}} />
  </>
);
