# Night Drive

A night bus crawling through an ASCII forest: hold for high beams that scatter the fireflies, click to honk.

## Install

```bash
npm i react react-dom framer-motion
```

## Use

Copy `NightDrive.jsx` into your project, then:

```jsx
import NightDrive from "./NightDrive";

<NightDrive onBeam={(on) => log(on)} onHonk={(n) => log(n)} />
```

Styles are inline, so it works without any CSS setup. Change the `s` object at the bottom of the file to restyle it.
