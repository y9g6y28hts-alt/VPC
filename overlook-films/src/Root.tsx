import React from 'react';
import {Composition} from 'remotion';
import './lib/fonts';
import {CreativeUniverse} from './films/cu/Film';
import CU from './films/cu/timeline.json';
import {Plates} from './plates/Plates';
import {BeyondDigital} from './films/bd/Film';
import BD from './films/bd/timeline.json';
import {WeElevateBrands} from './films/web/Film';
import WEB from './films/web/timeline.json';

const V = {fps: 30, width: 1080, height: 1920};

export const Root: React.FC = () => (
  <>
    <Composition id="CreativeUniverse" component={CreativeUniverse} durationInFrames={CU.duration} {...V} defaultProps={{safe: false}} />
    <Composition id="CreativeUniverseReels" component={CreativeUniverse} durationInFrames={CU.duration} {...V} defaultProps={{safe: true}} />
    <Composition id="BeyondDigital" component={BeyondDigital} durationInFrames={BD.duration} {...V} defaultProps={{safe: false}} />
    <Composition id="BeyondDigitalReels" component={BeyondDigital} durationInFrames={BD.duration} {...V} defaultProps={{safe: true}} />
    <Composition id="WeElevateBrands" component={WeElevateBrands} durationInFrames={WEB.duration} {...V} defaultProps={{safe: false}} />
    <Composition id="WeElevateBrandsReels" component={WeElevateBrands} durationInFrames={WEB.duration} {...V} defaultProps={{safe: true}} />
    <Composition id="Plates" component={Plates} durationInFrames={5} fps={30} width={1600} height={1200} />
  </>
);
