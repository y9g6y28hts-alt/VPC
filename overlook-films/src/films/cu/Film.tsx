import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Finish} from '../../lib/Finish';
import {Hud} from '../../lib/Hud';
import {SlitReveal} from '../../lib/masks';
import {prog} from '../../lib/ease';
import {M, TIMELINE} from './timeline';
import {Opening} from './scenes/Opening';
import {Create} from './scenes/Create';
import {Design} from './scenes/Design';
import {Build} from './scenes/Build';
import {Elevate} from './scenes/Elevate';
import {Lens} from './scenes/Lens';
import {Universe} from './scenes/Universe';
import {Montage} from './scenes/Montage';
import {Logo} from './scenes/Logo';

export type FilmProps = {safe?: boolean};

const LensSlit: React.FC = () => {
  const f = useCurrentFrame() + M.stripes;
  return (
    <SlitReveal p={prog(f, M.stripes, 18)} n={12}>
      <Lens />
    </SlitReveal>
  );
};

export const CreativeUniverse: React.FC<FilmProps> = ({safe = false}) => (
  <AbsoluteFill style={{background: '#0A0A0B'}}>
    <Sequence durationInFrames={M.create + 2} name="S01-S04 Opening">
      <Opening />
    </Sequence>
    <Sequence from={M.create} durationInFrames={M.design + 4 - M.create} name="S05 Create">
      <Create />
    </Sequence>
    <Sequence from={M.design} durationInFrames={M.build + 6 - M.design} name="S06 Design">
      <Design />
    </Sequence>
    <Sequence from={M.build} durationInFrames={M.elevate + 6 - M.build} name="S07 Build">
      <Build />
    </Sequence>
    <Sequence from={M.elevate} durationInFrames={M.lens + 4 - M.elevate} name="S08 Elevate">
      <Elevate />
    </Sequence>
    <Sequence from={M.lensFill} durationInFrames={M.logo + 4 - M.lensFill} name="S11-S13 Universe">
      <Universe />
    </Sequence>
    <Sequence from={M.stripes} durationInFrames={M.lensFill + 16 - M.stripes} name="S09-S10 Slit + Lens">
      <LensSlit />
    </Sequence>
    <Sequence from={M.montage} durationInFrames={M.converge - M.montage} name="S12 Velocity">
      <Montage />
    </Sequence>
    <Sequence from={M.logo} durationInFrames={M.end - M.logo} name="S14-S15 Overlook">
      <Logo safe={safe} />
    </Sequence>
    <Hud film="THE CREATIVE UNIVERSE" scenes={TIMELINE.scenes as [string, string, number][]} start={M.hud} end={M.logo} safe={safe} />
    <Finish />
    <Audio src={staticFile('audio/cu.wav')} />
  </AbsoluteFill>
);
