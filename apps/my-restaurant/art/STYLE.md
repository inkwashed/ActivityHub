# My Restaurant food illustrations

Use a finished PNG from this folder as a visual reference for future dishes. Start with `soup.png` for bowls, `burger.png` for stacked foods, `juice.png` for drinks, or `cake.png` for desserts. These are classroom menu drawings. The silhouette and a few details should identify the dish at the size of a food button.

## Reusable prompt

The current set used built-in image generation with transparent output enabled. Reuse this prompt with a specific subject and attach the closest finished food image as a style reference.

> Create one square bitmap food illustration for the My Restaurant elementary classroom menu. Style: simple polished monoline and flat color, consistent rounded dark ink outlines (#30444B), soft warm food colors with two or three flat fills, gently rounded outlines, minimal interior detail. A friendly clear silhouette that stays readable at 36–76 px. Center one complete isolated serving, filling roughly 78% of the square with generous equal breathing room. Use a natural slightly elevated front view, or overhead if it makes the dish more recognizable. True transparent alpha around the object and through open spaces. No props beyond the vessel required for the serving, no decorative effects, shadow, texture, gradients, white sticker border, writing, logo, or scenery.
>
> Subject: [one food item].

## Food references

| File | Subject |
| --- | --- |
| `salad.png` | A shallow pale ceramic bowl of green leaf salad with cherry tomatoes and cucumber |
| `soup.png` | A ceramic bowl of tomato soup with a few herb flecks. The original dish ID is retained for saved menus and sharing. |
| `fries.png` | Straight golden French fries in a small red carton |
| `bread.png` | One thick slice of white sandwich bread with a golden crust |
| `corn-soup.png` | Pale yellow corn soup with visible kernels in a ceramic bowl |
| `onion-rings.png` | Golden battered onion rings on an opaque ivory plate visible through the ring holes |
| `garlic-bread.png` | Two buttery baguette slices with parsley |
| `potato-salad.png` | A bowl of creamy potato chunks with carrot and cucumber |
| `pizza.png` | One whole round pepperoni pizza with a golden crust and visible slice cuts |
| `burger.png` | A hamburger with sesame bun, patty, lettuce and tomato |
| `sandwich.png` | One triangular sandwich with white bread and visible lettuce and tomato |
| `curry.png` | Japanese curry on an oval white plate beside a distinct mound of white rice |
| `spaghetti.png` | A plate of spaghetti with tomato sauce |
| `fried-rice.png` | Fried rice with carrots, peas, and egg |
| `omelet.png` | A folded yellow omelet with ketchup |
| `fried-chicken.png` | Two pieces of fried chicken on a plate |
| `juice.png` | Orange juice in a transparent glass with a short straw |
| `tea.png` | Amber tea in a ceramic cup with a loop handle |
| `milk.png` | A small folded milk carton with pastel blue bands |
| `water.png` | A clear tumbler of water with a visible water line |
| `iced-coffee.png` | A clear tumbler of dark coffee with visible ice cubes |
| `apple-juice.png` | A glass of golden apple juice with an apple slice, retained for older menus |
| `lemonade.png` | A glass of pale lemonade with a lemon wheel |
| `melon-soda.png` | A tall glass of green melon soda |
| `hot-chocolate.png` | A mug of hot chocolate with marshmallows |
| `ice-cream.png` | One pink ice cream scoop in a waffle cone |
| `cake.png` | One slice of strawberry shortcake with cream layers and a strawberry on top |
| `pudding.png` | One custard flan with a caramel top on a small plate |
| `fruit.png` | A small bowl of fruit with an orange, apple and grapes |
| `doughnut.png` | A pink-frosted doughnut with sprinkles |
| `cookies.png` | Two chocolate-chip cookies |
| `cream-puff.png` | A golden cream puff with visible filling |
| `sundae.png` | A layered ice cream sundae topped with a cherry |

## Preparing a new asset

Center the cutout on a transparent 192 × 192 PNG canvas, with the largest dimension of the illustration about 154 px. Use a losslessly compressed PNG or a compact palette PNG with alpha. Inspect it at 36 px against light and dark backgrounds. Use the dish ID from `catalog.js` as the file name.

Run `node apps/my-restaurant/build-food-art.cjs` from the project root to regenerate `food-art.js`. Refresh both app entrypoints with `node scripts/version-builder-assets.cjs apps/my-restaurant apps/my-restaurant/basic.html`. The bundle embeds the same PNGs in COOK, SERVE, menu previews and exports, including when opened directly from local files.
