// print scene list per cut by evaluating durations through remotion's compositions
const {getCompositions, renderStill} = require('@remotion/renderer');
(async () => {
  const [bundle, comp, out, ...times] = process.argv.slice(2);
  const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
  const comps = await getCompositions(bundle, {browserExecutable});
  const c = comps.find((x) => x.id === comp);
  console.log(comp, c.durationInFrames / 30);
  for (const t of times) {
    await renderStill({composition: c, serveUrl: bundle, output: `${out}/${comp}_${t}.png`, frame: Math.min(c.durationInFrames - 1, Math.round(+t * 30)), browserExecutable, scale: 0.5});
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
