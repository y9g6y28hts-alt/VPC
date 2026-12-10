import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Finish} from '../../lib/Finish';
import {Hud} from '../../lib/Hud';
import {M, TIMELINE} from './timeline';
import {Awakening} from './scenes/Awakening';
import {Websites} from './scenes/Websites';
import {Systems} from './scenes/Systems';
import {Branding} from './scenes/Branding';
import {Technology} from './scenes/Technology';
import {Experience} from './scenes/Experience';
import {Logo} from './scenes/Logo';

export type FilmProps = {safe?: boolean};

export const BeyondDigital: React.FC<FilmProps> = ({safe = false}) => (
  <AbsoluteFill style={{background: '#0A0A0B'}}>
    <Sequence durationInFrames={M.site + 6} name="S01 Digital awakening">
      <Awakening />
    </Sequence>
    <Sequence from={M.site} durationInFrames={M.sys + 4 - M.site} name="S02 Websites">
      <Websites />
    </Sequence>
    <Sequence from={M.sys} durationInFrames={M.brand + 2 - M.sys} name="S03 Systems">
      <Systems />
    </Sequence>
    <Sequence from={M.brand - 8} durationInFrames={M.tech + 4 - (M.brand - 8)} name="S04 Branding">
      <Branding />
    </Sequence>
    <Sequence from={M.tech - 4} durationInFrames={M.exp + 4 - (M.tech - 4)} name="S05 Technology">
      <Technology />
    </Sequence>
    <Sequence from={M.exp - 6} durationInFrames={M.logo + 6 - (M.exp - 6)} name="S06 The experience">
      <Experience />
    </Sequence>
    <Sequence from={M.logo} durationInFrames={M.end - M.logo} name="S07 Overlook">
      <Logo />
    </Sequence>
    <Hud film="BEYOND DIGITAL" scenes={TIMELINE.scenes as [string, string, number][]} start={M.grid} end={M.logo} safe={safe} />
    <Finish />
    <Audio src={staticFile('audio/bd.wav')} />
  </AbsoluteFill>
);
