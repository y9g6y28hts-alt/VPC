import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Finish} from '../../lib/Finish';
import {Hud} from '../../lib/Hud';
import {M, TIMELINE} from './timeline';
import {Beginning} from './scenes/Beginning';
import {Identity} from './scenes/Identity';
import {Perception} from './scenes/Perception';
import {Presence} from './scenes/Presence';
import {Evolution} from './scenes/Evolution';
import {Effect} from './scenes/Effect';

export type FilmProps = {safe?: boolean};

export const WeElevateBrands: React.FC<FilmProps> = ({safe = false}) => (
  <AbsoluteFill style={{background: '#0A0A0B'}}>
    <Sequence durationInFrames={M.identity + 2} name="S01 The beginning">
      <Beginning />
    </Sequence>
    <Sequence from={M.tiltUp} durationInFrames={M.perception + 6 - M.tiltUp} name="S02 Identity">
      <Identity />
    </Sequence>
    <Sequence from={M.perception - 4} durationInFrames={M.presence + 8 - (M.perception - 4)} name="S03 Perception">
      <Perception />
    </Sequence>
    <Sequence from={M.presence - 6} durationInFrames={M.evolution + 4 - (M.presence - 6)} name="S04 Digital presence">
      <Presence />
    </Sequence>
    <Sequence from={M.evolution - 2} durationInFrames={M.effect + 4 - (M.evolution - 2)} name="S05 Evolution">
      <Evolution />
    </Sequence>
    <Sequence from={M.effect - 4} durationInFrames={M.end - (M.effect - 4)} name="S06–S07 The Overlook effect · Reveal">
      <Effect />
    </Sequence>
    <Hud film="WE ELEVATE BRANDS" scenes={TIMELINE.scenes as [string, string, number][]} start={M.word + 6} end={M.reveal} safe={safe} />
    <Finish />
    <Audio src={staticFile('audio/web.wav')} />
  </AbsoluteFill>
);
