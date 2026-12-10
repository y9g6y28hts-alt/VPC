import {Composition} from 'remotion';
import {S07Estrategia} from './escenas/S07Estrategia';
import {S10Marca} from './escenas/S10Marca';
import {cargarFuentes} from './lib/fuentes';

cargarFuentes();

export const Root = () => (
  <>
    <Composition id="S07-Estrategia" component={S07Estrategia} durationInFrames={66} fps={30} width={1920} height={1080} />
    <Composition id="S10-Marca" component={S10Marca} durationInFrames={135} fps={30} width={1920} height={1080} />
  </>
);
