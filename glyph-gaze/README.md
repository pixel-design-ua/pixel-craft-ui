# Glyph Gaze

A goat eye drawn in ASCII glyphs that follows your cursor: click to make it blink, hold to let it swallow the pointer.

## Install

```bash
npm i react react-dom framer-motion
```

## Use

Copy `GlyphGaze.jsx` into your project, then:

```jsx
import GlyphGaze from "./GlyphGaze";

<GlyphEye onBlink={(n) => log(n)} onSwallow={() => log('swallowed')} />
```

Styles are inline, so it works without any CSS setup. Change the `s` object at the bottom of the file to restyle it.
