# Scorpion Crawl

A boxed-segment scorpion crawls through an article: words it touches fly off as chips, a click makes the tail sting a word, and a UV switch makes it glow and light its trail.

## Install

```bash
npm i react react-dom framer-motion
```

## Use

Copy `ScorpionCrawl.jsx` into your project, then:

```jsx
import ScorpionCrawl from "./ScorpionCrawl";

<ScorpionCrawl text={article} onChange={({ eaten, stings, uv }) => log(eaten, stings, uv)} onSting={(word) => mark(word)} />
```

Styles are inline, so it works without any CSS setup. Change the `s` object at the bottom of the file to restyle it.
