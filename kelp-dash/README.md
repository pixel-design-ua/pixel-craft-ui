# Kelp Dash

A sea-farm dashboard: drag the tide and the harvest lines flip to ready, start a harvest and the work order runs live.

## Install

```bash
npm i react react-dom framer-motion
```

## Use

Copy `KelpDash.jsx` into your project, then:

```jsx
import KelpDash from "./KelpDash";

<KelpDash onTide={(hour) => log(hour)} onStart={(line) => dispatch(line)} />
```

Styles are inline, so it works without any CSS setup. Change the `s` object at the bottom of the file to restyle it.
