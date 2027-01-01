// Mathematical Universe: a collection of small interactive learning features.
const HUB_CHALLENGES = [
  { q: "A 2 × 2 matrix has eigenvalues 2 and 5. What is its determinant?", a: "10", why: "The determinant equals the product of the eigenvalues, counting algebraic multiplicity: 2 × 5 = 10." },
  { q: "If f(x) = x², what is f′(3)?", a: "6", why: "Differentiate to get f′(x) = 2x, then substitute x = 3." },
  { q: "What is the dimension of ℝ³?", a: "3", why: "The standard basis has three linearly independent vectors: (1,0,0), (0,1,0), and (0,0,1)." },
  { q: "What is the sum of the first five positive integers?", a: "15", why: "1 + 2 + 3 + 4 + 5 = 15." },
  { q: "If P(A) = 0.3, what is P(Aᶜ)?", a: "0.7", why: "For an event and its complement, probabilities add to 1. So 1 − 0.3 = 0.7." }
];
const HUB_THEOREMS = [
  { name: "Rank–Nullity Theorem", formula: "dim(ker T) + dim(im T) = dim(V)", text: "For a linear map from a finite-dimensional vector space, the dimensions of the kernel and image add up to the dimension of the domain." },
  { name: "Intermediate Value Theorem", formula: "f(a) ≤ k ≤ f(b)  ⇒  f(c) = k", text: "A continuous function on an interval takes every value between its endpoint values." },
  { name: "Pythagorean Theorem", formula: "a² + b² = c²", text: "In a right-angled Euclidean triangle, the square of the hypotenuse equals the sum of the squares of the other two sides." },
  { name: "Fundamental Theorem of Calculus", formula: "∫ₐᵇ f(x) dx = F(b) − F(a)", text: "Differentiation and integration are inverse processes when the required continuity and differentiability conditions hold." },
  { name: "Cauchy–Schwarz Inequality", formula: "|⟨u,v⟩| ≤ ‖u‖‖v‖", text: "The magnitude of an inner product is bounded by the product of the lengths of the two vectors." },
  { name: "Fermat’s Little Theorem", formula: "aᵖ⁻¹ ≡ 1 (mod p)", text: "If p is prime and p does not divide a, this congruence holds. It is a key result in elementary number theory." }
];
function makeWalk(steps) {
  let y = 0;
  const xs = [0], ys = [0];
  for (let i = 1; i <= steps; i++) { y += Math.random() < 0.5 ? -1 : 1; xs.push(i); ys.push(y); }
  return { x: xs, y: ys };
}

function MathSurfaceExplorer() {
  const [kind, setKind] = S("Saddle surface");
  const [scale, setScale] = S("2");
  const [view, setView] = S("Surface");
  const n = 35, lim = Math.max(1, Math.min(4, Number(scale) || 2));
  const axis = Array.from({length:n}, (_,i) => -lim + 2*lim*i/(n-1));
  const formulas = {
    "Saddle surface": (x,y) => x*x-y*y,
    "Paraboloid": (x,y) => x*x+y*y,
    "Ripple surface": (x,y) => Math.sin(Math.sqrt(x*x+y*y)*2),
    "Mexican hat": (x,y) => { const r=x*x+y*y; return Math.exp(-r/3)*(1-r/3); },
    "Sinusoidal surface": (x,y) => Math.sin(x)*Math.cos(y)
  };
  const z = axis.map(y => axis.map(x => formulas[kind](x,y)));
  const field = [];
  for (let y=-lim; y<=lim+.001; y+=lim/4) for (let x=-lim; x<=lim+.001; x+=lim/4) {
    const u = -y, v = x;
    field.push({x,y,z:0,u,v,w:0});
  }
  const data = view === "Surface"
    ? [{type:"surface",x:axis,y:axis,z,colorscale:"Viridis",showscale:true,hovertemplate:"x=%{x:.2f}<br>y=%{y:.2f}<br>z=%{z:.2f}<extra></extra>"}]
    : [{type:"cone",x:field.map(p=>p.x),y:field.map(p=>p.y),z:field.map(p=>p.z),u:field.map(p=>p.u),v:field.map(p=>p.v),w:field.map(p=>p.w),sizemode:"absolute",sizeref:0.45,colorscale:"Portland",showscale:false}];
  return h`<div className="surface-explorer">
    <p>Choose a surface, adjust its viewing range, then drag the 3D plot to rotate it. Scroll or pinch to zoom.</p>
    <div className="universe-controls">
      <label>Visualization <select value=${view} onChange=${e=>setView(e.target.value)}><option>Surface</option><option>Vector field</option></select></label>
      ${view==="Surface"&&h`<label>Surface <select value=${kind} onChange=${e=>setKind(e.target.value)}>${Object.keys(formulas).map(k=>h`<option key=${k}>${k}</option>`)}</select></label>`}
      <label>Range <input type="range" min="1" max="4" step="0.5" value=${scale} onChange=${e=>setScale(e.target.value)}/> ±${lim}</label>
    </div>
    <div className="universe-chart"><${Plot} data=${data} layout=${{height:430,margin:{l:0,r:0,t:10,b:0},scene:{xaxis:{title:"x"},yaxis:{title:"y"},zaxis:{title:view==="Surface"?"z = f(x,y)":"vertical component"},aspectmode:"cube"},showlegend:false}}/></div>
    <small>${view==="Surface" ? "Surface: z = f(x, y). Use mouse or touch gestures to rotate the 3D model." : "Vector field: F(x, y) = (−y, x), a rotational field around the origin."}</small>
  </div>`;
}

function FeatureHub() {
  const today = new Date();
  const dayKey = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000);
  const theorem = HUB_THEOREMS[dayKey % HUB_THEOREMS.length];
  const challenge = HUB_CHALLENGES[dayKey % HUB_CHALLENGES.length];
  const [reveal, setReveal] = S(false);
  const [walk, setWalk] = S(() => makeWalk(60));
  const [steps, setSteps] = S("60");
  const [note, setNote] = S(() => { try { return localStorage.getItem("mathverse-universe-notes") || ""; } catch (e) { return ""; } });
  const [saved, setSaved] = S(false);
  E(() => { try { localStorage.setItem("mathverse-universe-notes", note); } catch (e) {} }, [note]);
  const regenerate = () => { const n = Math.max(10, Math.min(200, Number(steps) || 60)); setSteps(String(n)); setWalk(makeWalk(n)); };
  return h`<section className="universe" aria-labelledby="universe-title">
    <div className="universe-hero"><span className="universe-kicker">MATHVERSE · INTERACTIVE SPACE</span><h2 id="universe-title">The Mathematical Universe</h2><p>Discover a theorem, challenge your thinking, experiment with randomness and keep track of ideas worth exploring.</p><div className="universe-links"><a className="btn hot" href="#lab">Enter Mathematics Lab</a><a className="btn" href="#explore">Explore Topics</a></div></div>
    <div className="grid universe-grid">
      <article className="card universe-card"><div className="universe-label">TODAY’S THEOREM</div><h3>✦ ${theorem.name}</h3><div className="universe-formula">${theorem.formula}</div><p>${theorem.text}</p><a href="#formulas">Explore the Formula Library →</a></article>
      <article className="card universe-card"><div className="universe-label">DAILY MATH CHALLENGE</div><h3>Can you solve it?</h3><p className="universe-question">${challenge.q}</p><button className="hot" aria-expanded=${reveal} onClick=${() => setReveal(v => !v)}>${reveal ? "Hide solution" : "Reveal solution"}</button>${reveal && h`<div className="universe-answer"><b>Answer: ${challenge.a}</b><p>${challenge.why}</p></div>`}</article>
      <article className="card universe-card universe-wide"><div className="universe-label">EXPERIMENT WITH RANDOMNESS</div><h3>Random Walk Simulator</h3><p>Each step moves one unit up or down. Generate a new path and observe how a simple random process evolves.</p><div className="universe-controls"><label>Number of steps <input type="number" min="10" max="200" value=${steps} onChange=${e => setSteps(e.target.value)}/></label><button className="hot" onClick=${regenerate}>Generate new walk</button></div><div className="universe-chart"><${Plot} data=${[{x:walk.x,y:walk.y,type:"scatter",mode:"lines",name:"Random walk",line:{width:2}}]} layout=${{height:300,xaxis:{title:"Step"},yaxis:{title:"Position"},showlegend:false}}/></div><small>${walk.x.length - 1} steps · final position: ${walk.y[walk.y.length - 1]}</small></article>
      <article className="card universe-card universe-wide"><div className="universe-label">EXPLORE IN THREE DIMENSIONS</div><h3>3D Mathematics Explorer</h3><MathSurfaceExplorer/></article>
      <article className="card universe-card universe-wide"><div className="universe-label">YOUR RESEARCH DESK</div><h3>Research & Learning Notebook</h3><p>Keep a local note of questions, ideas, definitions or topics you want to investigate. Your note is saved in this browser on this device.</p><textarea className="universe-notes" rows="6" placeholder="Write a mathematical idea, research question or learning goal…" value=${note} onChange=${e => { setNote(e.target.value); setSaved(true); }}></textarea><div className="universe-note-footer"><small>${saved ? "Saved automatically in this browser." : "Your notes are stored locally in this browser."}</small><button onClick=${() => { setNote(""); setSaved(false); }}>Clear notes</button></div></article>
      <article className="card universe-card universe-wide"><div className="universe-label">CHOOSE YOUR NEXT DIRECTION</div><h3>Learning Roadmap</h3><p>Jump into a topic or tool and continue exploring.</p><div className="universe-roadmap"><a href="#t-linear"><b>01 · Linear Algebra</b><span>Vector spaces, matrices and eigenvalues</span></a><a href="#t-analysis"><b>02 · Real Analysis</b><span>Limits, continuity and convergence</span></a><a href="#t-abstract"><b>03 · Abstract Algebra</b><span>Groups, rings and fields</span></a><a href="#lab"><b>04 · Interactive Lab</b><span>Experiment with mathematical tools</span></a><a href="#challenges"><b>05 · More Challenges</b><span>Test your mathematical understanding</span></a><a href="#discoveries"><b>06 · Mathematical Discoveries</b><span>Explore surprising mathematical facts</span></a></div></article>
    </div>
  </section>`;
}
