# Jigsaw Crank

Pixel-art cutaway of a jigsaw: slow-mo speed control, orbit selector and a live blade-stroke scope driven by a crank.

## Install

```bash
npm i react react-dom framer-motion
```

## Use

Copy `JigsawCrank.jsx` into your project, then:

```jsx
import JigsawCrank from "./JigsawCrank";

<JigsawCrank onChange={({ rate, orbit }) => log(rate, orbit)} />
```

Styles are inline, so it works without any CSS setup. Change the `s` object at the bottom of the file to restyle it.
