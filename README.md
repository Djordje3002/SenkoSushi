<h1 align="center">Senko Sushi</h1>

<p align="center">Spin six dishes past a pair of lacquered chopsticks. Each plate brings its own colours, garnishes and tasting notes.</p>

<p align="center"><a href="https://djordje3002.github.io/SenkoSushi/"><strong>Visit the counter ↗</strong></a> &nbsp; · &nbsp; Three.js · WebGL 2 · Spring animation</p>

[![Senko Sushi · Animated preview of six signature plates. Open the live menu.](preview.svg)](https://djordje3002.github.io/SenkoSushi/)

[Jump to the collection](https://djordje3002.github.io/SenkoSushi/#collection) · [Browse the menu data](menu.js)

## Interrupt the carousel

Drag toward **Jade Dragon** and change direction before the plate settles. The spring keeps its velocity as the target changes. Watch the same movement lift the chopsticks and scatter the garnish.

## Try it

| Gesture or control | What happens |
| --- | --- |
| Drag, swipe, scroll horizontally or press ← / → | Rotate between the six signatures |
| Select **Play all** | Let each dish take a turn, with a progress ring and pause control |
| Select the featured plate | Read its description, ingredients and allergen notes |
| Scroll down or choose a numbered stop | Explore the collection one course at a time |
| Visit **Our story** | Open the sliding screens and reveal the counter |
| Open the bag | Edit the tasting tray and see the subtotal |
| Select **Book a table** | Create a 90-minute calendar plan with optional dish selections |

The restaurant, prices and menu are fictional. The planner creates an `.ics` file on the visitor’s device. There is no reservation service, order submission, checkout or personal information collection.

## Six signatures

| | | |
| :---: | :---: | :---: |
| ![Salmon nigiri](salmon.webp) | ![Avocado-topped uramaki](dragon.webp) | ![Prawn tempura rolls](golden.webp) |
| **01 · Salmon Nigiri** | **02 · Jade Dragon** | **03 · Golden Tempura** |
| ![Black rice rolls](obsidian.webp) | ![Chef’s selection](omakase.webp) | ![Tuna nigiri](maguro.webp) |
| **04 · Midnight Maki** | **05 · Chef’s Selection** | **06 · Maguro Nigiri** |

## How the motion works

- **Inertia and depth.** A critically damped spring tracks the next plate. A new gesture can interrupt a transition without resetting its velocity. The position drives perspective, blur, rotation and the color blend.
- **Lacquered chopsticks.** Three.js builds a pair of tapered rods with brass bands and separate pivots. Their angle responds to motion and pointer position. A CSS version appears if WebGL 2 is unavailable.
- **Food and garnish.** Transparent WebP plates move on independent layers. Scallion rings, shiso, ginger and sesame drift at different rates. The plate images are flat cutouts placed in perspective.
- **Scroll scenes.** Native scrolling drives the course changes, shoji screens and final orbit. Reduced-motion settings disable the continuous movement and simplify transitions.
- **Local state.** The tray uses `localStorage` when available. The menu still works in memory when storage is blocked.

![The lantern-lit counter behind the sliding screens](counter.jpg)

## Run locally

Clone or download this repository, then open `index.html` in a modern browser. The fonts, images and Three.js bundle ship with the site. There is no build step.

```sh
git clone https://github.com/Djordje3002/SenkoSushi.git
cd SenkoSushi
python3 -m http.server 8000
```

Open [localhost on port 8000](http://localhost:8000). GitHub Pages serves the same files from the root of the `main` branch.

## Project guide

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Page sections, dialog shell and vector icons |
| [style.css](style.css) | Responsive composition, transitions and motion preferences |
| [menu.js](menu.js) | Dish names, prices, palettes, copy and ingredients |
| [app.js](app.js) | Gesture handling, animation, navigation, tray and calendar export |
| [lacquer.js](lacquer.js) | WebGL geometry, material and lighting setup |
| [preview.svg](preview.svg) | Self-contained animated repository cover |

## Artwork and credits

Food and interior artwork was generated for this concept. The wave mark, repeating pattern and presentation are original to Senko. The site includes [Three.js r188](THREE-LICENSE.txt) under the MIT license and [Manrope](MANROPE-LICENSE.txt) and [Inter](INTER-LICENSE.txt) under the SIL Open Font License.

Created by [Djordje3002](https://github.com/Djordje3002).

[Visit the counter ↗](https://djordje3002.github.io/SenkoSushi/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)
