function rref(M){const A=M.map(r=>r.slice()),piv=[],tol=1e-10*Math.max(1,...A.flat().map(Math.abs));let r=0;
  for(let c=0;c<A[0].length&&r<A.length;c++){let p=r;for(let i=r+1;i<A.length;i++)if(Math.abs(A[i][c])>Math.abs(A[p][c]))p=i;if(Math.abs(A[p][c])<=tol)continue;
    [A[r],A[p]]=[A[p],A[r]];const d=A[r][c];A[r]=A[r].map(v=>v/d);for(let i=0;i<A.length;i++)if(i!==r){const f=A[i][c];A[i]=A[i].map((v,j)=>v-f*A[r][j])}piv.push(c);r++}
  return{A:A.map(row=>row.map(v=>Math.abs(v)<tol?0:+v.toFixed(8))),piv}}
function solveSystem(M){const{A,piv}=rref(M),n=M[0].length-1;
  if(piv.includes(n))return"No solution (inconsistent system).";if(piv.length<n)return"Infinitely many solutions ("+(n-piv.length)+" free variable(s)).";
  return"Unique solution: "+A.slice(0,n).map((r,i)=>"x"+(i+1)+" = "+r[n]).join(", ")}
function parseRows(t){const M=t.trim().split("\n").map(l=>l.trim().split(/[\s,]+/).map(Number));if(!M[0].length||M.some(r=>r.length!==M[0].length||r.some(v=>!Number.isFinite(v))))throw Error("Enter rows of numbers of equal length.");return M}
function stats(x,y){const n=x.length,mean=a=>a.reduce((s,v)=>s+v,0)/a.length,m=mean(x),s=[...x].sort((a,b)=>a-b),f=new Map();x.forEach(v=>f.set(v,(f.get(v)||0)+1));const top=Math.max(...f.values()),ss=x.reduce((t,v)=>t+(v-m)**2,0);
  const out={n,mean:m,median:(s[(n-1)>>1]+s[n>>1])/2,mode:top>1?[...f].filter(e=>e[1]===top).map(e=>e[0]).join(", "):"none","population variance":ss/n,"sample variance":n>1?ss/(n-1):"needs n ≥ 2","sample standard deviation":n>1?Math.sqrt(ss/(n-1)):"needs n ≥ 2"};
  if(y.length){if(y.length!==n)throw Error("x and y need the same number of values.");const my=mean(y),sxy=x.reduce((t,v,i)=>t+(v-m)*(y[i]-my),0),syy=y.reduce((t,v)=>t+(v-my)**2,0);
    if(!ss||!syy)out.correlation="undefined (constant data)";else{out.correlation=sxy/Math.sqrt(ss*syy);out["regression line"]=`y = ${+(my-sxy/ss*m).toFixed(6)} + ${+(sxy/ss).toFixed(6)} x`}}
  return out}
function quadrature(f,a,b,n){const h_=(b-a)/n;let t=f(a)+f(b),s=t;for(let i=1;i<n;i++){const v=f(a+i*h_);t+=2*v;s+=(i%2?4:2)*v}return{trapezoidal:t*h_/2,simpson:n%2?null:s*h_/3}}
function fixedPoint(g,x){const rows=[];for(let i=1;i<=50;i++){const y=g(x);if(!Number.isFinite(y))break;rows.push([i,y]);if(Math.abs(y-x)<1e-8)return{rows,msg:"Converged: x ≈ "+y.toFixed(8)};x=y}return{rows,msg:"Did not converge. Try another g(x) or starting value."}}
const fmt=v=>typeof v==="number"?+v.toFixed(6):v;
function Area({label,v,set}){return h`<label>${label}<textarea rows="3" value=${v} onChange=${e=>set(e.target.value)}></textarea></label>`}
function LinSys(){const[t,st]=S("2 1 5\n1 -1 1");let out;try{const M=parseRows(t),r=rref(M);out=h`<p>Rank of the whole matrix: ${r.piv.length}</p><pre className="tex">${r.A.map(x=>x.join("\t")).join("\n")}</pre><p>As a system (last column = right side): ${M[0].length>1?solveSystem(M):"needs two columns"}</p>`}catch(e){out=h`<p>${e.message}</p>`}
  return h`<${Area} label="Matrix, one row per line" v=${t} set=${st}/><p>Reduced row echelon form:</p>${out}`}
function Stats(){const[x,sx]=S("1 2 2 3 5"),[y,sy]=S("");let out;try{const num=t=>t.trim()?parseRows(t.replace(/\n/g," "))[0]:[];if(!x.trim())throw Error("Enter some data.");out=Object.entries(stats(num(x),num(y))).map(([k,v])=>h`<p key=${k}><b>${k}:</b> ${fmt(v)}</p>`)}catch(e){out=h`<p>${e.message}</p>`}
  return h`<${Area} label="x values" v=${x} set=${sx}/><${Area} label="y values (optional, for correlation and regression)" v=${y} set=${sy}/>${out}`}
function Quad(){const[s,ss]=S("x^2"),[a,sa]=S("0"),[b,sb3]=S("1"),[n,sn]=S("10"),f=fn(s);let out="Check the function and use 1 to 10000 intervals.";
  if(f&&+n>=1&&+n<=1e4&&Number.isInteger(+n)){const F=x=>{const v=f(x);return v===null?NaN:v},q=quadrature(F,+a,+b,+n),d=(F(+a+1e-5)-F(+a-1e-5))/2e-5;out=`Trapezoidal: ${fmt(q.trapezoidal)}. Simpson: ${q.simpson===null?"needs an even n":fmt(q.simpson)}. Derivative at a (central difference): ${fmt(d)}.`}
  return h`<${Field} label="f(x) =" v=${s} set=${ss}/><${Field} label="a" v=${a} set=${sa} type="number"/><${Field} label="b" v=${b} set=${sb3} type="number"/><${Field} label="intervals n" v=${n} set=${sn} type="number"/><p role="status">${out}</p>`}
function Fixed(){const[s,ss]=S("cos(x)"),[x,sx]=S("1"),g=fn(s),r=g?fixedPoint(v=>{const y=g(v);return y===null?NaN:y},+x):{rows:[],msg:"Check the function."};
  return h`<${Field} label="x = g(x), with g(x) =" v=${s} set=${ss}/><${Field} label="x₀" v=${x} set=${sx} type="number"/><p role="status">${r.msg}</p><table><tbody>${r.rows.map(([i,v])=>h`<tr key=${i}><td>${i}</td><td>${v.toFixed(8)}</td></tr>`)}</tbody></table>`}
const TX=String.raw;
// name, subject, level, LaTeX, variables, condition, example
const FORMULAS=[
["Fundamental theorem of calculus","Calculus","Beginner",TX`\int_a^b f(x)\,dx=F(b)-F(a)`,"F is an antiderivative of f","f continuous on [a,b]","∫₀¹ 2x dx = 1"],
["Rank–nullity theorem","Linear Algebra","Intermediate",TX`\dim\ker T+\dim\operatorname{im}T=\dim V`,"T: V → W linear","V finite-dimensional","A surjective map ℝ³ → ℝ² has nullity 1"],
["Mean value theorem","Real Analysis","Intermediate",TX`f'(c)=\frac{f(b)-f(a)}{b-a}`,"c is some point in (a,b)","f continuous on [a,b], differentiable on (a,b)","x² on [0,2] gives c = 1"],
["Lagrange's theorem","Abstract Algebra","Intermediate",TX`|G|=[G:H]\,|H|`,"H a subgroup of G","G finite","A group of order 7 has only trivial subgroups"],
["Linear first-order ODE","Differential Equations","Intermediate",TX`y=\frac{1}{\mu}\left(\int\mu q\,dx+C\right),\ \mu=e^{\int p\,dx}`,"solves y' + p y = q","p, q continuous","y' + y = 1 gives y = 1 + Ce⁻ˣ"],
["Bayes' theorem","Probability and Statistics","Beginner",TX`P(A\mid B)=\frac{P(B\mid A)P(A)}{P(B)}`,"A, B events","P(A) > 0 and P(B) > 0","P(A)=0.5, P(B|A)=0.4, P(B)=0.25 gives 0.8"],
["Fermat's little theorem","Number Theory","Intermediate",TX`a^{p-1}\equiv 1 \pmod p`,"a an integer","p prime and p does not divide a","2⁶ = 64 ≡ 1 (mod 7)"],
["Cauchy's integral formula","Complex Analysis","Advanced",TX`f(a)=\frac{1}{2\pi i}\oint_\gamma\frac{f(z)}{z-a}\,dz`,"γ a positively oriented simple closed curve around a","f holomorphic on and inside γ","∮ eᶻ/z dz = 2πi on the unit circle"],
["Newton–Raphson iteration","Numerical Analysis","Beginner",TX`x_{n+1}=x_n-\frac{f(x_n)}{f'(x_n)}`,"xₙ current estimate","f' nonzero; good starting value","x² − 2 from 1 gives 1.5"],
["Lagrange multipliers","Optimization","Advanced",TX`\nabla f=\lambda\nabla g,\quad g=0`,"f objective, g constraint","f, g continuously differentiable and ∇g ≠ 0 at the optimum","max xy with x + y = 2 is at (1,1)"],
["Binomial theorem","Discrete Mathematics","Beginner",TX`(x+y)^n=\sum_{k=0}^{n}\binom{n}{k}x^{n-k}y^k`,"n a non-negative integer","x, y commute","(1+1)³ = 8"],
["Law of cosines","Geometry","Beginner",TX`c^2=a^2+b^2-2ab\cos C`,"a, b, c sides; C opposite c","any Euclidean triangle","C = 90° gives Pythagoras"],
["Wave equation","Mathematical Physics","Advanced",TX`\frac{\partial^2u}{\partial t^2}=c^2\nabla^2u`,"u displacement, c wave speed","ideal linear medium, no damping","u = sin(x − ct)"],
["Black–Scholes call price","Financial Mathematics","Advanced",TX`C=S_0N(d_1)-Ke^{-rT}N(d_2),\ d_{1,2}=\frac{\ln(S_0/K)+(r\pm\sigma^2/2)T}{\sigma\sqrt T}`,"S₀ spot, K strike, r rate, σ volatility, T maturity, N normal CDF","European call, no dividends, constant r and σ","S₀=K=100, r=5%, σ=20%, T=1 gives C ≈ 10.45"]];
const readSaved=()=>{try{return JSON.parse(localStorage.getItem("mv-formulas"))||[]}catch(e){return[]}};
function Formulas(){const[q,sq]=S(""),[sub,ss]=S("All"),[lv,sl]=S("All"),[saved,sv]=S(readSaved),[only,so]=S(false),[msg,sm]=S("");
  const mark=n=>{const v=saved.includes(n)?saved.filter(x=>x!==n):[...saved,n];sv(v);try{localStorage.setItem("mv-formulas",JSON.stringify(v))}catch(e){}};
  const copy=async t=>{try{await navigator.clipboard.writeText(t);sm("LaTeX copied.")}catch(e){sm("Copy failed. LaTeX: "+t)}};
  const list=FORMULAS.filter(f=>(sub==="All"||f[1]===sub)&&(lv==="All"||f[2]===lv)&&(!only||saved.includes(f[0]))&&f.join(" ").toLowerCase().includes(q.toLowerCase()));
  const pick=(label,v,set,o)=>h`<select aria-label=${label} value=${v} onChange=${e=>set(e.target.value)}>${["All",...o].map(x=>h`<option key=${x}>${x}</option>`)}</select>`;
  return h`<section><h2>Formula Library</h2><input type="search" aria-label="Search formulas" placeholder="Search formulas" value=${q} onChange=${e=>sq(e.target.value)}/>${pick("Subject",sub,ss,FORMULAS.map(f=>f[1]))}${pick("Difficulty",lv,sl,["Beginner","Intermediate","Advanced"])}<button aria-pressed=${only} onClick=${()=>so(!only)}>${only?"Show all":"Bookmarked only"}</button><p role="status">${msg}</p>
  ${list.length?h`<div className="grid">${list.map(([n,s,l,t,v,c,x])=>h`<article className="card" key=${n}><small>${s}, ${l}</small><h3>${n}</h3><${Tex} t=${t}/><details><summary>Details</summary><p><b>Variables:</b> ${v}</p><p><b>Applies when:</b> ${c}</p><p><b>Example:</b> ${x}</p></details><button onClick=${()=>copy(t)}>Copy LaTeX</button><button aria-pressed=${saved.includes(n)} onClick=${()=>mark(n)}>${saved.includes(n)?"★ Bookmarked":"☆ Bookmark"}</button></article>`)}</div>`:h`<p className="card">No formulas match.</p>`}</section>`}
