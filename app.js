"use strict";
const $ = id => document.getElementById(id);
const app = $("app");
const icons = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3"/>',
  reset: '<path d="M4 10a8.3 8.3 0 1 1 1 7M4 4v6h6"/>',
  shuffle: '<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-4m4-6q1-2 4-2h3m-3-3 3 3-3 3"/>'
};
const icon = (id, size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg>`;
const experiments = [
  {id: "bits", topic: "Probability", title: "Ten bits, all ones",
    question: "How likely are ten ones if every group of four bits is independent?",
    intro: "Each bit has the same chance of being 1. Within any group of four, the bits are independent. How much more often can all ten be 1 than under full independence?",
    render: showBits},
  {id: "parity", topic: "Number theory", title: "Prime parity",
    question: "Can odd or even clues tell you as much as counting prime divisors?",
    intro: "Each rule takes two integers and returns a number. Count how many of 3, 5 and 7 divide it. Can you identify the original rule using only the odd or even pattern of those counts?",
    render: showParity},
  {id: "products", topic: "Combinatorics", title: "Distinct products",
    question: "Which rows and columns give you the most distinct products?",
    intro: "Choose rows and columns of a multiplication table. Score one point for each different product at their intersections. How close can you get to the best possible score?",
    render: showProducts}
];
const topic = exp => `<span class="topic">${exp.topic}</span>`;
const pressed = (element, value) => element.setAttribute("aria-pressed", String(value));
let layout = "grid";

function gallery() {
  app.innerHTML = `
    <section class="hero">
      <div>
        <h1>Math in <em>motion</em></h1>
        <p>Interactive experiments in probability, number theory, and combinatorics by <strong>Ihsib Osmonaj.</strong></p>
      </div>
      <div class="surface" aria-hidden="true">${Art.surface()}</div>
    </section>
    <section id="experiments" aria-labelledby="gallery-title">
      <div class="section-title">
        <h2 id="gallery-title">Experiments <span>03</span></h2>
        <div class="views" role="group" aria-label="Experiment layout">
          ${["grid","list"].map(id => `<button id="${id}" title="${id==="grid"?"Grid":"List"} view" aria-label="${id==="grid"?"Grid":"List"} view">${icon(id,18)}</button>`).join("")}
        </div>
      </div>
      <div class="gallery">
        ${experiments.map(exp => `<a class="card ${exp.id}" href="#${exp.id}">
          <div class="cover">${Art[exp.id]()}</div>
          <div class="card-copy">
            ${topic(exp)}
            <h3>${exp.title}</h3>
            <p>${exp.question}</p>
            <span class="go">Open experiment ${icon("arrow",19)}</span>
          </div>
        </a>`).join("")}
      </div>
    </section>`;
  function setLayout(next) {
    layout = next;
    document.querySelector(".gallery").classList.toggle("list", next==="list");
    for (const id of ["grid","list"]) pressed($(id), id === next);
  }
  for (const id of ["grid","list"]) $(id).onclick = () => setLayout(id);
  setLayout(layout);
}

function route() {
  const hash = location.hash.slice(1);
  const exp = experiments.find(e => e.id === hash);
  $("gallery-link").setAttribute("aria-current", exp ? "false" : "page");
  document.title = (exp ? exp.title + " · Math Lab" : "Math Lab — Interactive experiments");
  if (exp) {
    const next = experiments[(experiments.indexOf(exp) + 1) % experiments.length];
    app.innerHTML = `<article class="lab ${exp.id}">
      <div class="directions">
        <a href="#experiments">${icon("back",18)} All experiments</a>
        <a href="#${next.id}">Next experiment ${icon("arrow",18)}</a>
      </div>
      <div class="intro">${topic(exp)}<h1>${exp.title}</h1><p>${exp.intro}</p></div>
      <section id="bench" aria-label="${exp.title} experiment"></section>
    </article>`;
    exp.render();
  } else gallery();
  const heading = document.querySelector(hash === "experiments" ? "#gallery-title" : "h1");
  heading.tabIndex = -1;
  heading.focus({preventScroll: true});
  if (hash === "experiments") $("experiments").scrollIntoView();
  else window.scrollTo(0,0);
}

function slider(id, label, min, max, initial) {
  return `<div class="slider"><label for="${id}">${label}<output id="${id}-value" for="${id}"></output></label>
    <input id="${id}" type="range" min="${min}" max="${max}" value="${initial}" step="1"></div>`;
}
function updateSlider(id, label) {
  const s = $(id);
  s.setAttribute("aria-valuetext", label);
  s.style.setProperty("--fill", (s.value-s.min)/(s.max-s.min)*100 + "%");
  $(id+"-value").textContent = label;
}
function resetButton() {
  return `<button id="reset" class="reset">${icon("reset",16)} Reset</button>`;
}
function explanation(question, idea, method) {
  return `<details>
    <summary>How it works · ${question}</summary>
    <p>${idea}</p>
    <div class="inspection"><strong>With your settings</strong><span id="worked-example"></span></div>
    <p>${method}</p>
  </details>`;
}
const fmt = value => value.toLocaleString("en-US", {maximumFractionDigits: 3});
const percent = v => (v > 0 && v < .0001 ? Number((100*v).toPrecision(4)) : fmt(100*v)) + "%";
const ratio = value => value >= 1e5 ? value.toExponential(2) : fmt(value);
const fraction = ([n,d]) => d === 1 ? String(n) : n + "/" + d;

function showBits() {
  let selected = 10;
  $("bench").innerHTML = `
    <aside class="panel controls">
      <div class="panel-title"><h2>Bit settings</h2>${resetButton()}</div>
      ${slider("chance", "Chance of a 1", 1, 99, 50)}
      <div class="choices" id="biases" role="group" aria-label="Compare nearby probabilities">
        ${[49,50,51].map(t=>`<button data-t="${t}">${t}%</button>`).join("")}
      </div>
      <div class="stat" aria-live="polite">
        <span>Maximum chance of ten ones</span>
        <strong id="maximum"></strong>
        <span id="exact" class="fraction"></span>
      </div>
      <div class="metrics">
        <div>Fully independent <b id="baseline"></b></div>
        <div>Times as likely <b id="ratio"></b></div>
      </div>
    </aside>
    <div class="panel data">
      <div class="panel-title"><h2>Number of ones</h2></div>
      <div class="key"><span>At the maximum</span><span class="base">Fully independent</span></div>
      <div class="chart">
        <div class="ticks" id="ticks" aria-hidden="true"></div>
        <div class="bars" id="bars" role="group" aria-label="Choose a count to inspect">
          ${Array.from({length:11}, (_,i) => `<button data-i="${i}"><i></i><i></i><span>${i}</span></button>`).join("")}
        </div>
      </div>
      <p class="hint">Select a count to compare probabilities.</p>
      <div class="inspection" id="inspect" aria-live="polite"></div>
    </div>
    ${explanation("Why can ten ones be more likely?",
      "There are 210 ways to pick four of the ten bits. With independence within each group, the chance of four ones is <i>p</i>⁴, where <i>p</i> is the chance of a single 1. This fixes the average number of groups with four ones but leaves room to change how often all ten bits are 1.",
      "The same averages for group sizes 1 through 4 fix the mean of any degree-four polynomial in the count of ones. The calculator picks one that equals 1 at ten and is nonnegative at all other possible counts. Its mean bounds the chance of ten ones from above. The blue distribution reaches that bound. Try 49%, 50% and 51% to see which counts change.")}`;
  const buttons = [...$("bars").children];
  let result;
  function inspect(i) {
    selected = i;
    buttons.forEach((b,j) => pressed(b, j===i));
    $("inspect").innerHTML = `<strong>${i} ${i===1?"one":"ones"}</strong>
      <span>At the maximum <b>${percent(result.optimal[i])}</b> <small>(${fraction(result.law[i])})</small></span>
      <span>Fully independent <b>${percent(result.independent[i])}</b></span>`;
  }
  function draw() {
    const t = Number($("chance").value);
    result = Models.bits(t);
    const {optimal, independent, law} = result;
    updateSlider("chance", t + "%");
    for (const b of $("biases").children) pressed(b, Number(b.dataset.t) === t);
    $("maximum").textContent = percent(optimal[10]);
    $("exact").textContent = fraction(law[10]) + " exactly";
    $("baseline").textContent = percent(independent[10]);
    $("ratio").textContent = ratio(optimal[10]/independent[10]) + "×";
    const counts = law.flatMap(([n], i) => n > 0 ? [i] : []);
    const average = 210 * t ** 4 / 100 ** 4;
    $("worked-example").textContent = `At ${t}%, both distributions average 210 × ${t/100}⁴ = ${average} all-one groups of four per draw. The blue distribution gives ${counts.slice(0,-1).join(", ")} or 10 ones. The chance of ten ones is ${fraction(law[10])}.`;
    const scale = Math.ceil(5*Math.max(...optimal, ...independent))/5;
    $("ticks").innerHTML = [4,3,2,1,0].map(i=>`<span>${percent(i*scale/4)}</span>`).join("");
    buttons.forEach((b,i) => {
      b.children[0].style.height = optimal[i]/scale*100 + "%";
      b.children[1].style.height = independent[i]/scale*100 + "%";
      b.setAttribute("aria-label", `${i} ones. At the maximum ${percent(optimal[i])}. Fully independent ${percent(independent[i])}`);
    });
    inspect(selected);
  }
  buttons.forEach((b,i) => b.onclick = () => inspect(i));
  for (const b of $("biases").children) b.onclick = () => { $("chance").value=b.dataset.t; draw(); };
  $("reset").onclick = () => { selected = 10; $("chance").value = 50; draw(); };
  $("chance").oninput = draw;
  draw();
}


const formula = ([a,b]) => [a===1?"x":a?a+"x":"", b===1?"y":b?b+"y":""].filter(Boolean).join(" + ");
const modeNames = {flag:"Any or none", parity:"Odd or even", count:"Full count"};
const clueText = (mode,n) => ({
  flag: ["None", "Any"], parity: ["Even", "Odd"], count: ["0","1","2","3"]
})[mode][Models.encode[mode](n)];
function showParity() {
  let index = 0, mode = "flag", selected = [-1,1], model;
  $("bench").innerHTML = `
    <aside class="panel controls">
      <div class="panel-title"><h2>Clue settings</h2>${resetButton()}</div>
      <label for="target">Original rule</label>
      <select id="target">${Models.targets.map((rule,i) => `<option value="${i}">${formula(rule)}</option>`).join("")}</select>
      ${slider("level", "Test points", 0, Models.radii.length-1, 2)}
      <div class="label-row"><b>Clue type</b><span>Matching rules</span></div>
      <div id="modes" role="group" aria-label="Clue type">
        ${Object.entries(modeNames).map(([m,title]) => `<button data-mode="${m}">${title}<b></b></button>`).join("")}
      </div>
      <p class="feedback" aria-live="polite" id="matches"></p>
    </aside>
    <div class="panel data">
      <div class="panel-title"><h2>Clues on the lattice</h2><span id="radius"></span></div>
      <div class="key" id="clue-key"></div>
      <div id="lattice" class="lattice" role="group" aria-label="Select a lattice point"></div>
      <p class="hint">Select a point to check which primes divide the result.</p>
      <div class="inspection" id="point-info" aria-live="polite"></div>
      <div class="compare">
        <label for="alternative">Inspect a matching rule</label>
        <select id="alternative"></select>
        <p id="other-info"></p>
      </div>
    </div>
    ${explanation("What does each clue hide?",
      "Count how many of 3, 5 and 7 divide the output of a rule. All three divide zero. <b>Any or none</b> groups counts 1, 2 and 3 together. <b>Odd or even</b> separates 1 from 2 but treats 0 and 2 alike. Either clue can distinguish rules that the other misses.",
      "For each prime <i>q</i>, the points satisfying a nontrivial rule <i>ax + by</i> ≡ 0 modulo <i>q</i> form one of <i>q</i> + 1 lines through the origin. Combining one line per prime gives 4 × 6 × 8 = 192 possibilities. The calculator tests each one at every marked point. It uses coprime coordinates with x² + y² ≤ R² and keeps one point from each opposite pair. A unique match identifies a divisibility pattern within this set.")}`;

  function describe(rule) {
    const [x,y] = selected;
    const value = rule[0]*x + rule[1]*y;
    const hits = Models.hits(rule, selected);
    return `<span>${formula(rule)} = <b>${value}</b></span>
      <span>Divisors <b>${hits.join(", ") || "none"}</b></span>
      <span>Clue <b>${clueText(mode, hits.length)}</b></span>`;
  }
  function inspect(point) {
    selected = point;
    for (const b of $("lattice").querySelectorAll("button")) pressed(b, model.points[b.dataset.i] === point);
    $("point-info").innerHTML = `<strong>(${point.join(", ")})</strong>${describe(model.target)}`;
    const candidates = model.matches[mode];
    const other = candidates[Number($("alternative").value)];
    $("other-info").innerHTML = describe(other);
    const example = $("worked-example");
    const clue = modeNames[mode];
    if (candidates.length === 1) {
      example.textContent = `With ${model.points.length} points, “${clue}” rules out all 191 alternatives to ${formula(model.target)}. Try fewer points or a different clue type.`;
    } else if (other.every((v,i) => v === model.target[i])) {
      example.textContent = `${candidates.length} rules agree on all ${model.points.length} clues. Pick another matching rule above to compare its counts with the original.`;
    } else {
      const counts = model.points.map(p => Models.hits(other, p).length);
      const current = model.points.indexOf(point);
      const i = counts[current] !== model.actual[current] ? current
        : counts.findIndex((n,j) => n !== model.actual[j]);
      const pair = `${formula(model.target)} and ${formula(other)}`;
      example.textContent = i < 0
        ? `${pair} give identical counts at all ${model.points.length} points. None of the three clue types separates them on this grid.`
        : `At (${model.points[i].join(", ")}), the counts for ${pair} are ${model.actual[i]} and ${counts[i]}. “${clue}” reports “${clueText(mode, counts[i]).toLowerCase()}” for both. Full counts separate them here.`;
    }
  }
  function plot() {
    const {R, points, actual} = model;
    const xmax = Math.max(2, Math.floor(Math.sqrt(R)));
    const columns = xmax*2+1;
    const rows = xmax+1;
    $("lattice").style.setProperty("--cols", columns);
    $("lattice").style.setProperty("--rows", rows);
    const parts = [];
    for (let x = -xmax; x <= xmax; x++) parts.push(`<span style="grid-area:${rows+1}/${x+xmax+1}">${x}</span>`);
    for (let y = 0; y <= xmax; y++) parts.push(`<span class="y-tick" style="grid-area:${rows-y}/1">${y}</span>`);
    parts.push(`<div class="axes" style="grid-area:1/1/${rows+1}/${columns+1}"></div>`);
    points.forEach(([x,y], i) => {
      const reading = Models.encode[mode](actual[i]);
      const text = clueText(mode,actual[i]);
      parts.push(`<button data-i="${i}" class="read-${reading}" style="grid-area:${rows-y}/${x+xmax+1}" aria-label="(${x}, ${y}) · ${text}">${reading}</button>`);
    });
    $("lattice").innerHTML = parts.join("");
    for (const b of $("lattice").querySelectorAll("button")) b.onclick = () => inspect(points[b.dataset.i]);
    $("radius").textContent = "R² = " + R;
    $("clue-key").innerHTML = (mode === "count" ? [0,1,2,3] : [0,1]).map(n =>
      `<span class="read-${n}">${n}${mode === "count" ? (n === 1 ? " prime" : " primes") : " · " + clueText(mode,n)}</span>`).join("");
  }
  function draw() {
    model = Models.parity(index, Number($("level").value));
    const {matches, points, target} = model;
    updateSlider("level", points.length + " points");
    for (const b of $("modes").children) {
      pressed(b, b.dataset.mode === mode);
      b.lastElementChild.textContent = matches[b.dataset.mode].length;
    }
    const count = matches[mode].length;
    const difference = count - matches.count.length;
    $("matches").textContent = count === 1 ? "Only the original rule matches all the clues."
      : `${count} of 192 rules fit. ${difference ? "Full counts would eliminate " + difference + " more." : "Try adding more points."}`;
    const isOriginal = rule => rule.every((v,i)=>v===target[i]);
    $("alternative").innerHTML = matches[mode].map((r,i) =>
      `<option value="${i}">${formula(r)}${isOriginal(r)?" (original)":""}</option>`).join("");
    $("alternative").value = Math.max(0, matches[mode].findIndex(r=>!isOriginal(r)));
    $("alternative").disabled = count === 1;
    plot();
    inspect(points.find(p=>p[0]===selected[0] && p[1]===selected[1]) || points[0]);
  }
  function preset(i) {
    index = i;
    $("target").value = i;
    $("level").value = [2,3,2][i];
    selected = [-1,1];
    draw();
  }
  $("target").onchange = e => preset(Number(e.target.value));
  $("alternative").onchange = () => inspect(selected);
  $("reset").onclick = () => { mode="flag"; preset(0); };
  $("level").oninput = draw;
  for (const b of $("modes").children) b.onclick = () => { mode = b.dataset.mode; draw(); };
  draw();
}

function showProducts() {
  const values = Models.factors;
  const axes = ["rows", "columns"];
  let picks;
  const header = (axis,v) => `<button data-axis="${axis}" data-value="${v}" aria-label="${axis==="rows"?"Row":"Column"} ${v}">${v}</button>`;
  $("bench").innerHTML = `
    <aside class="panel controls">
      <div class="panel-title"><h2>Table settings</h2>${resetButton()}</div>
      ${slider("rows", "Rows", 2, 6, 4)}
      ${slider("columns", "Columns", 2, 6, 4)}
      <div class="stat" aria-live="polite">
        <span>Distinct products</span>
        <strong id="score"></strong>
        <span id="record"></span>
      </div>
      <div class="actions">
        <button id="best" class="primary">Show best selection</button>
        <button id="shuffle">${icon("shuffle",17)} Shuffle</button>
      </div>
      <p class="hint" id="ways"></p>
    </aside>
    <div class="panel data">
      <div class="panel-title"><h2>Multiplication table</h2></div>
      <div class="key"><span class="unique">Unique</span><span class="repeat">Repeated</span><b id="table-score"></b></div>
      <div class="table" id="table" role="group" aria-label="Choose row and column headers">
        <span aria-hidden="true">×</span>${values.map(v => header("columns",v)).join("")}
        ${values.map(x=>header("rows",x)+values.map(y=>`<span id="p-${x}-${y}">${x*y}</span>`).join("")).join("")}
      </div>
      <p class="hint">A white dot marks the row or column that will be replaced. Tap a colored header to move the dot, then tap a white header to swap.</p>
      <div class="inspection" id="duplicates" aria-live="polite"></div>
    </div>
    ${explanation("When do products repeat?",
      "Two different cells give the same product when the ratio of their rows equals the reverse ratio of their columns. For example, 2/3 = 4/6, so 2 × 6 = 3 × 4. Both cells together earn one point for 12. Each extra occurrence counts as a repeat. Try swapping a row or column to break a matching pair of ratios.",
      "The calculator checks every choice of rows and columns of the selected sizes from 2 through 9. For instance, four rows can be chosen in 70 ways and four columns in 70 ways, giving 70 × 70 = 4,900 selections. It counts each product once per selection and keeps the highest score. Compare the 4 × 4 and 5 × 5 tables. Can you avoid repeats in both?")}`;
  const buttons = [...$("table").querySelectorAll("button")];
  function draw() {
    const {rows,columns} = picks;
    const freq = Models.products(rows, columns);
    const best = Models.bestProducts(rows.length, columns.length);
    for (const axis of axes) updateSlider(axis, String(picks[axis].length));
    $("table-score").textContent = freq.size + " of " + best.score + " possible";
    $("score").innerHTML = `${freq.size}<small> / ${rows.length*columns.length} cells</small>`;
    $("record").textContent = freq.size === best.score ? "You reached the best score!" : "Best possible score is " + best.score;
    $("ways").textContent = `${fmt(best.ways)} of ${fmt(best.total)} selections reach ${best.score} distinct products.`;
    const cells = rows.length * columns.length;
    const lost = cells - freq.size;
    const unavoidable = cells - best.score;
    const repeats = n => n === 1 ? "1 repeat" : n + " repeats";
    $("worked-example").textContent = `Your ${cells} cells give ${freq.size} distinct products and ${repeats(lost)}. ` +
      (unavoidable === 0
        ? `All ${cells} products can be different at this size.`
        : `Even the best selection has ${repeats(unavoidable)}.`);
    for (const b of buttons) {
      const group = picks[b.dataset.axis];
      const i = group.indexOf(Number(b.dataset.value));
      pressed(b, i !== -1);
      b.classList.toggle("next-out", i === 0);
      b.title = i === 0 ? "Next to be replaced" : i > 0 ? "Replace this header next" : "Replace " + group[0];
      b.setAttribute("aria-label", (b.dataset.axis==="rows"?"Row ":"Column ") + b.dataset.value + ". " + b.title);
    }
    const repeated = new Map();
    for (const x of values) for (const y of values) {
      const cell = $("p-"+x+"-"+y);
      const on = rows.includes(x) && columns.includes(y);
      const repeat = freq.get(x*y) > 1;
      cell.className = on ? (repeat ? "repeat" : "unique") : "";
      if (on && repeat) {
        if (!repeated.has(x*y)) repeated.set(x*y, []);
        repeated.get(x*y).push(x+" × "+y);
      }
    }
    $("duplicates").innerHTML = repeated.size ? "<strong>Repeated products</strong>" +
      [...repeated.entries()].map(([v, terms])=>`<span><b>${v}</b> = ${terms.join(" = ")}</span>`).join("")
      : "<strong>No repeats</strong> Every selected cell gives a different product.";
  }
  for (const b of buttons) b.onclick = () => {
    const group = picks[b.dataset.axis];
    const value = Number(b.dataset.value);
    const index = group.indexOf(value);
    if (index < 0) { group.shift(); group.push(value); }
    else { group.splice(index,1); group.unshift(value); }
    draw();
  };
  for (const axis of axes) $(axis).oninput = e => {
    const group = picks[axis], size = Number(e.target.value);
    while (group.length > size) group.pop();
    while (group.length < size) group.push(values.find(v => !group.includes(v)));
    draw();
  };
  $("shuffle").onclick = () => {
    for (const axis of axes) {
      const pool = [...values];
      picks[axis] = picks[axis].map(() => pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
    }
    draw();
  };
  $("best").onclick = () => {
    const best = Models.bestProducts(picks.rows.length, picks.columns.length);
    picks = {rows:[...best.rows], columns:[...best.cols]};
    draw();
  };
  function reset() {
    picks = {rows:[2,3,4,5], columns:[2,3,4,5]};
    for (const axis of axes) $(axis).value = 4;
    draw();
  }
  $("reset").onclick = reset;
  reset();
}

$("about-button").onclick = () => $("about").showModal();
$("about").addEventListener("click", e => {
  if (e.target !== $("about")) return;
  const rect = $("about").getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) $("about").close();
});
window.addEventListener("hashchange", route);
route();
