"use strict";
const Art = (() => {
  const seq = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join("");
  const dot = (x, y, r, color, opacity = 1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${opacity}"/>`;
  const svg = (width, height, body) =>
    `<svg aria-hidden="true" focusable="false" viewBox="0 0 ${width} ${height}">${body}</svg>`;

  // A ruled surface with two peaks and a saddle. Paint from back to front
  // so that crossings on the far side of the surface fade through the mesh.
  function surface() {
    const height = (x, y) => {
      const bell = (a, b, u, v) => Math.exp(-(((x-a)/u)**2 + ((y-b)/v)**2));
      return 142*bell(.36, -.16, .36, .55) + 82*bell(-.59, -.21, .33, .55)
        - 62*bell(-.15, .41, .32, .55) - 30*bell(.86, .33, .29, .45)
        + 13*Math.sin(5*x - 3*y);
    };
    const steps = 80;
    const project = (i, j) => {
      const x = 2*i/steps - 1, y = 2*j/48 - 1;
      return [(300 + 224*x - 69*y).toFixed(1), (174 + 43*y - 17*x - height(x,y)).toFixed(1)];
    };
    const row = j => Array.from({length: steps+1}, (_, i) => project(i,j));
    let body = "";
    let prev = row(0);
    for (let j = 1; j <= 48; j++) {
      const next = row(j);
      const outline = `M${next.join("L")}`;
      const seam = seq(steps+1, i => `M${prev[i]}L${next[i]}`);
      body += `<path d="${outline}L${prev.slice().reverse().join("L")}Z" fill="#f1f5ff" fill-opacity=".72"/>
        <path d="${outline}${seam}" fill="none" stroke="#3154fd" stroke-opacity="${.6+j/160}" stroke-width=".79"/>`;
      prev = next;
    }
    return svg(600, 306, body);
  }

  function bits() {
    const heights = [1,1,1,2,2,3,5,7,9,11,12,13,12,11,9,7,5,3,2,2,1,1,1];
    let body = '<path d="M37 152H323" stroke="#8ca8ff"/>';
    body += '<path d="M180 20V152" stroke="#7195ff" stroke-dasharray="3 4"/>';
    for (const [i, h] of heights.entries()) {
      body += seq(h, j => dot(180 + (i-11)*12, 144-j*8.6, 3.64, "#244eff", .28+.65*h/13-.12*j/h));
    }
    body += '<path d="M41 133C118 132 133 20 180 20S242 132 319 133" fill="none" stroke="#2349ec" stroke-width="2.15"/>';
    body += dot(180, 20, 5, "#2349ec") + dot(180,20,2,"#fff");
    return svg(360, 178, body);
  }

  function parity() {
    let body = '<defs><clipPath id="gridclip"><rect x="36" y="12" width="288" height="154" rx="4"/></clipPath></defs>';
    body += '<g clip-path="url(#gridclip)" stroke="#0a9270" fill="none">';
    for (let i = -4; i <= 4; i++) {
      body += `<path d="M${180 + i*120 - 80} 169l160 -160" stroke-width="1.45" opacity=".78"/>
        <path d="M${180 + i*120 - 160} 9l320 160" stroke-width="1.45" opacity=".54"/>`;
    }
    body += '</g>';
    for (let x = -6; x <= 6; x++) for (let y = -3; y <= 3; y++) {
      const a = (x+y)%6 === 0;
      const b = (x-2*y)%6 === 0;
      const X = 180+20*x, Y = 89+20*y;
      if (a || b) body += dot(X,Y,9,"#23b68a",.19);
      body += dot(X,Y,a || b ? 5.2 : 2.4,a && b ? "#00674d" : a||b ? "#00996f" : "#7bc8b1");
      if (a && b) body += dot(X,Y,2,"white");
    }
    return svg(360,178,body);
  }

  function products() {
    // Orthographic projection of unit cubes. The height varies by cell.
    const sizes = [[1,2,3,4,3,2],[2,3,4,5,4,2],[2,3,4,4,3,2],
      [1,2,3,3,2,1],[1,1,2,2,1,1],[1,1,1,1,1,1]];
    let body = '<g stroke="#fff4e5" stroke-width=".95" stroke-linejoin="round">';
    for (let r = 0; r < sizes.length; r++) for (let c = 0; c < sizes[r].length; c++) {
      for (let z = 0; z < sizes[r][c]; z++) {
        const x = 180 + (c-r)*18;
        const y = 64 + (r+c)*9 - z*17;
        body += `<g transform="translate(${x} ${y})">
          <path fill="${["#ffaf56","#ff9f3c","#ff9232","#ff8624","#ff7912"][z]}" d="M-18 -9 0 0V17L-18 8Z"/>
          <path fill="${["#ff8938","#ff7623","#fb6815","#f55e0b","#ee5707"][z]}" d="M18 -9 0 0V17L18 8Z"/>
          <path fill="${["#ffdfac","#ffd08c","#ffc06a","#ffb456","#ffa040"][z]}" d="M-18 -9 0 -18 18 -9 0 0Z"/>
        </g>`;
      }
    }
    return svg(360,178,body+"</g>");
  }

  return {surface, bits, parity, products};
})();
