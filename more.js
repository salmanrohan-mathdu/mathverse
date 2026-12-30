const AREAS=["Real Analysis","Complex Analysis","Abstract Algebra","Linear Algebra","Topology","Differential Equations","Numerical Analysis","Optimization","Probability and Statistics","Stochastic Calculus","Financial Mathematics","Mathematical Methods"];
// field: [name, label, type, options]
const KINDS={
resources:{title:"Mathematics Resources",one:"resource",cats:AREAS,fields:[["title","Title"],["description","Short description","area"],["category","Subject","select",AREAS],["link","External reference link","url"],["file","PDF","pdf"]]},
blog:{title:"Research Blog",one:"article",cats:AREAS,fields:[["title","Article title"],["author","Author"],["date","Publication date","date"],["category","Category","select",AREAS],["cover","Cover image (optional)","img"],["body","Article (## heading, ![caption](https://image), \\( inline \\) and $$ display $$ math)","area"],["references","References and citations","area"],["file","PDF (optional)","pdf"]]},
publications:{title:"Publications and Research",one:"publication",fields:[["title","Paper title"],["authors","Co-authors"],["abstract","Abstract","area"],["category","Status","select",["Published","Under Review","Preprint","In Progress"]],["venue","Journal or conference"],["link","DOI or publication URL","url"],["file","PDF","pdf"]]},
certificates:{title:"Certificates and Achievements",one:"certificate",fields:[["title","Certificate title"],["organization","Issuing organization"],["date","Completion date","date"],["link","Verification URL","url"],["file","Certificate image or PDF","doc"]]},
skills:{title:"Skills",one:"skill",fields:[["title","Skill"],["level","Level (your own words)"]]}};
const SKILLS=["LaTeX","MATLAB","Mathematica","Python","Mathematical Analysis","Optimization","Numerical Methods"].map(t=>({id:t,title:t}));
const TYPES={pdf:["pdf"],img:["png","jpg","jpeg","webp"],doc:["pdf","png","jpg","jpeg","webp"]};
function useOwner(){const[o,set]=S(false);E(()=>{if(!sb)return;const{data}=sb.auth.onAuthStateChange((_,s)=>set(s?.user?.email===EMAIL));return()=>data.subscription.unsubscribe()},[]);return o}
function useItems(kind){const[list,set]=S([]),[err,se]=S("");const reload=async()=>{if(!sb)return;const{data,error}=await sb.from("items").select("*").order("created_at",{ascending:false});if(error)se("Could not load this content.");else set(data.filter(r=>r.kind===kind).map(r=>({...r.data,id:r.id,added:r.created_at.slice(0,10)})))};E(()=>{reload()},[kind]);return[list,reload,err]}
async function saveItem(kind,old,form){
  const id=old.id||crypto.randomUUID(),data={},added=[];delete data.id;
  for(const[n,label,type]of KINDS[kind].fields){
    if(TYPES[type]){data[n]=old[n]||"";data[n+"_path"]=old[n+"_path"]||"";const f=form.get(n);if(f&&f.size)checkFile(f,TYPES[type],type==="img"?5:50)}
    else{data[n]=String(form.get(n)||"").trim();if(type==="url"&&!httpsOnly(data[n]))throw Error(label+" must start with https://")}
  }
  try{
    for(const[n,,type]of KINDS[kind].fields){const f=TYPES[type]&&form.get(n);if(f&&f.size){const u=await upload(id,f);added.push(u.path);data[n]=u.url;data[n+"_path"]=u.path}}
    const{data:rows,error}=await sb.from("items").upsert({id,kind,data}).select();if(error||!rows.length)throw error||Error("Not saved: no permission.");
  }catch(e){if(added.length)await sb.storage.from(BUCKET).remove(added);throw e}
}
function ItemForm({kind,old,ready,close,done}){const[msg,set]=S(""),[busy,sb_]=S(false),k=KINDS[kind];
  const submit=async e=>{e.preventDefault();if(!ready)return;sb_(true);set("Saving…");try{await saveItem(kind,old,new FormData(e.target));await done();close()}catch(x){set(x.message);sb_(false)}};
  return h`<${Modal} title=${(old.id?"Edit ":"Add ")+k.one} close=${close}>${!ready&&h`<p className="note">Sign in as owner to save. Storage must be connected first (SETUP.md).</p>`}<form onSubmit=${submit}>
  ${k.fields.map(([n,l,t,o])=>h`<label key=${n}>${l}${t==="area"?h`<textarea name=${n} rows=${n==="body"?12:3} required=${n==="body"} defaultValue=${old[n]}></textarea>`:t==="select"?h`<select name=${n} defaultValue=${old[n]||o[0]}>${o.map(x=>h`<option key=${x}>${x}</option>`)}</select>`:TYPES[t]?h`<input name=${n} type="file" accept=${TYPES[t].map(x=>"."+x).join(",")}/>`:h`<input name=${n} type=${t||"text"} required=${n==="title"} defaultValue=${old[n]||(n==="author"?"Salman F. Rahman":"")}/>`}</label>`)}
  <p role="status">${msg}</p><button className="hot" disabled=${!ready||busy}>Save</button></form><//>`}
function Collection({kind,limit}){const k=KINDS[kind],owner=useOwner(),[items,reload,err]=useItems(kind),[q,sq]=S(""),[cat,sc]=S("All"),[form,sf]=S(null),[sure,ss]=S("");
  const all=kind==="skills"&&!items.length?SKILLS:items;
  const list=all.filter(i=>(cat==="All"||i.category===cat)&&JSON.stringify(i).toLowerCase().includes(q.toLowerCase())).slice(0,limit);
  const remove=async i=>{if(sure!==i.id)return ss(i.id);const{data,error}=await sb.from("items").delete().eq("id",i.id).select();if(!error&&data.length){const p=[i.file_path,i.cover_path].filter(Boolean);if(p.length)await sb.storage.from(BUCKET).remove(p)}reload()};
  const cats=k.cats||k.fields.find(f=>f[0]==="category")?.[3];
  return h`<section><h2>${limit?"Latest: "+k.title:k.title}</h2>
  ${!limit&&h`<div><button className="hot add" onClick=${()=>sf({})}>+ Add ${k.one}</button>${kind!=="skills"&&h`<input type="search" aria-label="Search" placeholder="Search" value=${q} onChange=${e=>sq(e.target.value)}/>`}${cats&&h`<select aria-label="Filter" value=${cat} onChange=${e=>sc(e.target.value)}>${["All",...cats].map(c=>h`<option key=${c}>${c}</option>`)}</select>`}</div>`}
  ${err&&h`<p role="alert">${err}</p>`}
  ${list.length?h`<div className="grid">${list.map(i=>h`<article className="card" key=${i.id}>${i.cover&&h`<img className="thumb" src=${i.cover} alt=""/>`}<h3>${i.title}</h3><small>${[i.category,i.level,i.organization,i.venue,i.date||(kind!=="skills"&&i.added)].filter(Boolean).join(", ")}</small>${i.authors&&h`<p>With ${i.authors}</p>`}<p>${i.description||i.abstract||""}</p>
    ${kind==="blog"&&h`<a className="btn hot" href=${"#article-"+i.id}>Read article</a>`}${i.file&&h`<a className="btn" href=${i.file+"?download="} target="_blank" rel="noopener">Download</a>`}${i.link&&h`<a className="btn" href=${i.link} target="_blank" rel="noopener">${kind==="certificates"?"Verify":"Open link"}</a>`}
    ${owner&&!limit&&h`<div><button onClick=${()=>sf(i.added?i:{title:i.title})}>Edit</button>${i.added&&h`<button onClick=${()=>remove(i)}>${sure===i.id?"Confirm delete":"Delete"}</button>`}</div>`}</article>`)}</div>`:h`<p className="card">Nothing here yet.</p>`}
  ${form&&h`<${ItemForm} kind=${kind} old=${form} ready=${!!sb&&owner} close=${()=>sf(null)} done=${reload}/>`}</section>`}
function Certificates(){
  const items=[
    {title:"Future Ready with Digital Skills",organization:"Passport to Earning Bangladesh / UNICEF",date:"December 26, 2026",image:"certificates/b3055fa1-66b9-402d-9c85-4e9eab645038.jpg"},
    {title:"Basics in Machine Learning",organization:"UniAthena / Cambridge International Qualifications",date:"December 24, 2026",image:"certificates/bc7cf44b-6803-4d77-bf7b-233cccd38f2d.jpg"},
    {title:"Excel Essentials for Workplace Productivity",organization:"Passport to Earning Bangladesh / UNICEF",date:"December 25, 2026",image:"certificates/c13dec71-22ed-4156-8360-1809f8b13d9d.jpg"},
    {title:"Basics of Microsoft Power BI",organization:"UniAthena / Cambridge International Qualifications",date:"December 24, 2026",image:"certificates/efd349df-a7d5-4972-a578-87190a89f74b.jpg"},
    {title:"Basics of Data Science",organization:"UniAthena / Cambridge International Qualifications",date:"December 23, 2026",image:"certificates/ffb56042-0061-4fc0-8a12-0c215c785227.jpg"}
  ];
  return h`<section><h2>Certificates and Achievements</h2><p>Certificates and courses completed.</p><div className="grid">${items.map(i=>h`<article className="card" key=${i.title}><a href=${i.image} target="_blank" rel="noopener"><img src=${i.image} alt=${i.title} style=${{width:"100%",height:"auto",maxHeight:"22rem",objectFit:"contain",borderRadius:"12px"}}/></a><h3>${i.title}</h3><small>${i.organization} · ${i.date}</small><p><a className="btn" href=${i.image} target="_blank" rel="noopener">View certificate</a></p></article>`)}</div></section>`
}
function Article({id}){const[items]=useItems("blog"),a=items.find(i=>i.id===id),el=React.useRef();
  E(()=>{if(!a)return;el.current.replaceChildren(...(a.body+(a.references?"\n\n## References\n\n"+a.references:"")).split(/\n\s*\n/).map(t=>{const img=t.match(/^!\[(.*)\]\((https:\/\/\S+)\)$/),n=document.createElement(img?"img":t.startsWith("## ")?"h3":"p");if(img){n.src=img[2];n.alt=img[1];n.style.maxWidth="100%"}else{n.textContent=t.replace(/^## /,"");n.style.whiteSpace="pre-line"}return n}));MathJax.typesetPromise?.([el.current])},[a]);
  if(!a)return h`<p>Article not found or still loading. <a href="#blog">Back to the blog</a></p>`;
  const rel=items.filter(i=>i.id!==id&&i.category===a.category).slice(0,3);
  return h`<article style=${{maxWidth:"45rem",margin:"auto"}}><a href="#blog">Back to the blog</a><h2>${a.title}</h2><small>${[a.author,a.date,a.category].filter(Boolean).join(", ")}</small>${a.cover&&h`<img className="thumb" src=${a.cover} alt=""/>`}<div ref=${el}></div>${a.file&&h`<a className="btn" href=${a.file}>PDF version</a>`}${rel.length>0&&h`<h3>Related articles</h3>${rel.map(r=>h`<p key=${r.id}><a href=${"#article-"+r.id}>${r.title}</a></p>`)}`}</article>`}

function Numeric(){const[m,sm]=S("Bisection"),[s,ss]=S("x^3-x-2"),[a,sa]=S("1"),[b,sb2]=S("2");const f=fn(s),rows=[];let note="";
  if(f){let p=+a,q=+b;const F=x=>{const v=f(x);if(v===null)throw Error("f is undefined at "+x);return v};
  try{if((m==="Bisection"||m==="False position")&&F(p)*F(q)>0)throw Error("f(a) and f(b) must have opposite signs.");
    for(let i=1;i<=50;i++){let x;
      if(m==="Bisection")x=(p+q)/2;else if(m==="Newton-Raphson"){const d=(F(p+1e-6)-F(p-1e-6))/2e-6;if(!d)throw Error("Zero derivative.");x=p-F(p)/d}else{const d=F(q)-F(p);if(!d)throw Error("Division by zero in this step.");x=q-F(q)*(q-p)/d}
      const y=F(x);rows.push([i,x,y]);const step=Math.abs(x-(m==="Newton-Raphson"?p:q));
      if(Math.abs(y)<1e-8||(m==="Secant"&&step<1e-10)){note="Converged: root ≈ "+x.toFixed(8);break}
      if(m==="Newton-Raphson")p=x;else if(m==="Secant"){p=q;q=x}else if(F(p)*y<0)q=x;else p=x}
    note=note||"Did not converge in 50 iterations."}catch(e){note=e.message}}
  return h`<select aria-label="method" value=${m} onChange=${e=>sm(e.target.value)}>${["Bisection","Newton-Raphson","Secant","False position"].map(x=>h`<option key=${x}>${x}</option>`)}</select><${Field} label="f(x) =" v=${s} set=${ss}/><${Field} label=${m==="Newton-Raphson"?"x₀":"a"} v=${a} set=${sa} type="number"/>${m!=="Newton-Raphson"&&h`<${Field} label="b" v=${b} set=${sb2} type="number"/>`}<p role="status">${f?note:"Check the function."}</p><div className="tex"><table><thead><tr><th>n</th><th>xₙ</th><th>f(xₙ)</th></tr></thead><tbody>${rows.map(r=>h`<tr key=${r[0]}><td>${r[0]}</td><td>${r[1].toFixed(8)}</td><td>${r[2].toExponential(2)}</td></tr>`)}</tbody></table></div>`}
function solveLP(obj,text,max){
  const lin=e=>{const c=math.compile(e),v=(x,y)=>c.evaluate({x,y}),k=v(0,0),a=v(1,0)-k,b=v(0,1)-k;if(Math.abs(v(2,3)-k-2*a-3*b)>1e-9)throw Error("Use linear expressions, like 2*x + 3*y");return[a,b,k]};
  const C=text.split("\n").filter(l=>l.trim()).map(l=>{const m=l.split(/(<=|>=)/);if(m.length!==3)throw Error("Each constraint needs one <= or >=");const[a,b,k]=lin("("+m[0]+")-("+m[2]+")"),s=m[1]==="<="?1:-1;return[a*s,b*s,-k*s]}).concat([[-1,0,0],[0,-1,0]]);
  const[c1,c2]=lin(obj),z=p=>c1*p[0]+c2*p[1],pts=[];
  C.forEach((u,i)=>C.slice(i+1).forEach(v=>{const d=u[0]*v[1]-u[1]*v[0];if(Math.abs(d)<1e-12)return;const p=[(u[2]*v[1]-u[1]*v[2])/d,(u[0]*v[2]-u[2]*v[0])/d];if(C.every(([a,b,c])=>a*p[0]+b*p[1]<=c+1e-7))pts.push(p)}));
  if(!pts.length)return{msg:"Infeasible: no point satisfies every constraint.",pts};
  const unbounded=C.flatMap(([a,b])=>[[b,-a],[-b,a]]).some(d=>(d[0]||d[1])&&C.every(([a,b])=>a*d[0]+b*d[1]<=1e-9)&&(max?z(d):-z(d))>1e-9);
  const best=pts.reduce((m,p)=>(max?z(p)>z(m):z(p)<z(m))?p:m),mx=pts.reduce((s,p)=>[s[0]+p[0]/pts.length,s[1]+p[1]/pts.length],[0,0]);
  pts.sort((p,q)=>Math.atan2(p[1]-mx[1],p[0]-mx[0])-Math.atan2(q[1]-mx[1],q[0]-mx[0]));
  return{pts,best:unbounded?null:best,msg:unbounded?"Unbounded: the objective can improve without limit.":`Optimal z = ${+z(best).toFixed(4)} at (${+best[0].toFixed(4)}, ${+best[1].toFixed(4)}).`}}
function LinProg(){const[o,so]=S("3*x + 2*y"),[t,st]=S("x + y <= 4\nx <= 2"),[max,sm]=S(true);let r;try{r=solveLP(o,t,max)}catch(e){r={msg:e.message,pts:[]}}
  const loop=[...r.pts,...r.pts.slice(0,1)];
  return h`<button onClick=${()=>sm(!max)}>${max?"Maximise":"Minimise"}</button><${Field} label="z =" v=${o} set=${so}/><label>Constraints, one per line (x ≥ 0 and y ≥ 0 included)<br/><textarea rows="4" value=${t} onChange=${e=>st(e.target.value)}></textarea></label><p role="status">${r.msg}</p>${r.pts.length>0&&h`<p>Corner points: ${r.pts.map(p=>"("+p.map(v=>+v.toFixed(3))+")").join(" ")}</p><${Plot} data=${[{x:loop.map(p=>p[0]),y:loop.map(p=>p[1]),fill:"toself",name:"corners"},...(r.best?[{x:[r.best[0]],y:[r.best[1]],mode:"markers",marker:{size:13},name:"optimum"}]:[])]}/>`}`}
