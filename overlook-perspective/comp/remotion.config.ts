import {Config} from '@remotion/cli/config';

// Chromium headless del entorno; las escenas 2D no usan WebGL.
Config.setBrowserExecutable(
  process.env.REMOTION_BROWSER ??
    '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
);
Config.setEntryPoint('src/index.ts');
Config.setVideoImageFormat('png');
Config.setConcurrency(Number(process.env.REMOTION_CONCURRENCY ?? 2));
