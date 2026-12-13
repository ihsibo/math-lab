# Math Lab

Math Lab is a collection of three interactive math experiments by **Ihsib Osmonaj**. Change a probability, switch the clues in a puzzle, or rearrange a multiplication table. Each experiment recalculates the result in your browser.

[Open Math Lab on GitHub Pages](https://ihsibo.github.io/math-lab/) · [Run it offline](#run-it-offline)

## Experiments

### [Ten bits, all ones](https://ihsibo.github.io/math-lab/#bits)

Suppose each of ten bits has a 50% chance of being 1. If all ten are independent, the chance of getting ten ones is **1 in 1,024**. If we only require independence within every group of four, that chance can be as high as **1 in 56**.

Try **49%**, **50%**, then **51%**. Watch which counts of ones appear in the distribution that maximizes the chance of ten ones. Select a count to see its exact probability.

### [Prime parity](https://ihsibo.github.io/math-lab/#parity)

Can you identify a rule from clues about its outputs? At each point `(x, y)`, the experiment counts how many of the primes 3, 5 and 7 divide the output. It then checks which of 192 possible rules match the clues.

Start with `x + 16y` and eight points. **Any or none** leaves five matching rules. **Odd or even** narrows the field to one. Now switch to `36x + y` and see whether the same kind of clue still works best.

### [Distinct products](https://ihsibo.github.io/math-lab/#products)

Pick rows and columns from 2 through 9. Each different product scores one point, so `2 × 6` and `3 × 4` together earn just one point.

Try to get **16 different products** with four rows and four columns. Then choose **Show best selection** to compare your picks with an optimal one. The calculator checks all 4,900 selections for this size.

## Run it offline

Download and extract the ZIP, or clone the repository. Open `index.html` in a browser with JavaScript enabled. Keep the files and the `assets/` folder together. Everything runs locally without a build step, server or internet connection.

## Explore the code

- [math.js](math.js) contains the probability solver, the divisibility rules and the exhaustive search over multiplication tables.
- [app.js](app.js) connects the controls to the calculations and displays the results.
- [art.js](art.js) draws the illustrations with SVG.
- [index.html](index.html), [styles.css](styles.css) and [assets/](assets/) provide the page, layout, fonts and font licenses.

The results apply to the finite problems and settings shown. The experiments can help you spot patterns worth investigating further.

Created with AI assistance for programming and mathematical checks.
