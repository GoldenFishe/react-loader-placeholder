export const articles = [
  {
    "slug": "react-skeleton-without-duplicate-jsx",
    "title": "Stop writing skeleton components twice in React",
    "description": "Use one album card for the first load and later refreshes. Mark the artwork and title independently, then test the two loading states.",
    "example": "card",
    "tip": "Try loading the artwork while the album details are visible. Toggle Loading to change just the text."
  },
  {
    "slug": "react-skeleton-layout-shifts",
    "title": "How to reduce layout shifts with React skeletons",
    "description": "Reserve space for an image and a two-line title. Measure what moves when the response arrives, including cases where the text wraps.",
    "example": "image",
    "tip": "Turn off Loading, simulate a broken image, then retry. Watch the space reserved for the artwork."
  },
  {
    "slug": "preserve-react-state-while-loading",
    "title": "How to preserve React state while loading",
    "description": "Save a track, refresh its details and check what survives. Learn which changes preserve a component and when a key should reset it.",
    "example": "loader",
    "tip": "Save this track, turn Loading off and on, and check the heart. It belongs to the same mounted player."
  },
  {
    "slug": "react-skeleton-loader-comparison",
    "title": "React skeleton loaders compared",
    "description": "Compare three ways to show a loading state in React, with reproducible bundle sizes, implementation trade-offs and a sortable table demo.",
    "example": "table",
    "tip": "Sort the chart while it is loading. Reveal the rows and check that the selected order survived."
  },
  {
    "slug": "react-loading-skeleton-alternative",
    "title": "react-loading-skeleton vs react-loader-placeholder",
    "description": "Compare inline placeholders with CSS overlays in a playlist. See where each approach fits and what happens to local component state.",
    "example": "list",
    "tip": "Add a track, then turn off Loading. Only the last row switches from a bar to a title."
  },
  {
    "slug": "react-content-loader-alternative",
    "title": "react-content-loader vs react-loader-placeholder",
    "description": "Choose between an SVG skeleton and a DOM overlay. Build a cover preview and compare how each option responds to resizing.",
    "example": "card",
    "tip": "Toggle the artwork separately. Resize the page and watch the shape of the cover follow its container."
  }
]
