# NOIRÉ — The Art of Coffee

A cinematic 3D website for a fictional luxury coffee house.

**Live:** https://patiakshay0-hue.github.io/noire-coffee/

## Stack

React 19, TypeScript, Vite, Three.js with React Three Fiber, Drei and postprocessing, GSAP with ScrollTrigger, Motion, Lenis, Tailwind CSS and Lucide icons.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check and production build into dist/
npm run deploy   # build and publish dist/ to the gh-pages branch
```

## Layout

```
assets/          photographs and their credits
src/sections/    one file per page section
src/three/       3D scenes, geometry and shaders
src/components/  navigation, bag, loader, cursor, footer
src/animations/  GSAP setup, scroll effects, navigation
src/audio/       sound synthesised in the browser
```

## Notes

- The cups, beans, liquid and steam are built in code, so there are no model files to download.
- Background music is "Barista's Silent Work" by RAW AND ROAST, played through YouTube's embedded player. It is on by default and starts on the first tap, click or key press. The player stays visible because YouTube requires it.
- Café sounds are generated with the Web Audio API and are off until a visitor turns them on.
- The bag, checkout, newsletter and contact details are placeholders. Nothing is sent or charged.
- Phones and low-power devices get fewer particles and no post-processing. Without WebGL 2 the site shows photographs instead of 3D.
- Photo licences are listed in [assets/CREDITS.md](assets/CREDITS.md).
