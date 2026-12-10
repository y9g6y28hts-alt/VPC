import {Config} from '@remotion/cli/config';

// Render with the Chromium headless shell that ships with this environment and
// software WebGL (SwiftShader through ANGLE): no GPU is needed and every frame
// is deterministic.
Config.setBrowserExecutable(
  process.env.REMOTION_BROWSER ??
    '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
);
Config.setChromiumOpenGlRenderer('swangle');
Config.setEntryPoint('src/index.ts');
Config.setVideoImageFormat('png');
Config.setCodec('h264');
Config.setCrf(12);
Config.setX264Preset('slow');
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setConcurrency(Number(process.env.REMOTION_CONCURRENCY ?? 4));
Config.setTimeoutInMilliseconds(240000);
