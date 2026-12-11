# Dialog Evolution

A confirm dialog travelling through eight design eras, 1993 to 2025, with an odometer year, a timeline and a next-era key.

## Install

```bash
npm i react react-dom framer-motion
```

## Use

Copy `DialogEvolution.jsx` into your project, then:

```jsx
import DialogEvolution from "./DialogEvolution";

<DialogEvolution onEra={(e) => log(e.year)} onDelete={(year) => log(year)} />
```

Styles are inline, so it works without any CSS setup. Change the `s` object at the bottom of the file to restyle it.
