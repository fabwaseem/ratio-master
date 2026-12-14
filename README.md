# RatioMaster

An aspect ratio calculator for designers, developers and photographers. Enter a reference size and one side of the new size, and RatioMaster solves the other side instantly.

**Live:** https://ratio-master.vercel.app

## Features

- Four linked fields: reference width and height, target width and height. Fill three and the fourth is calculated as you type
- One-tap presets for 16:9, 4:3, 1:1, 3:2, 9:16 and 21:9
- Quick scale buttons (0.5x, 1.5x, 2x, 3x, 4x, 8x) that resize both dimension pairs at once
- Swap axes to flip width and height
- Copy any result to the clipboard
- Light and dark themes
- Bauhaus-inspired interface with bold primary colours and hard shadows
- Runs entirely in the browser, with no backend and no tracking

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS 4, Motion, Lucide icons.

## Quick start

```bash
git clone https://github.com/fabwaseem/ratio-master.git
cd ratio-master
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build`, `npm run preview`, `npm run lint` (type check). No environment variables are needed.

## Deploy

It is a static Vite build, so any static host works (`npm run build`, output in `dist/`). The live site runs on Vercel.

## License

[MIT](LICENSE)

Built by [Waseem Anjum](https://fabwaseem.com).
