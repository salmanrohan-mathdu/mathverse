// Photos displayed in the Mathematics Moments section.
const galleryPhotos = [
  {
    image: "gallery/PXL_20251026_042906506~2.jpg",
    caption: "Department of Mathematics, University of Dhaka"
  }
];

function Moments(){
  const[bad,setBad]=S([]),[open,setOpen]=S(null),[more,setMore]=S(false),row=React.useRef(),box=React.useRef();
  const photos=galleryPhotos.filter(p=>p&&p.image&&!bad.includes(p.image)),n=photos.length;
  E(()=>{const el=row.current;if(!el)return;const check=()=>setMore(el.scrollWidth>el.clientWidth+2);check();const o=new ResizeObserver(check);o.observe(el);return()=>o.disconnect()},[n]);
  E(()=>{if(open!==null&&!box.current.open)box.current.showModal()},[open]);
  const scroll=d=>row.current.scrollBy({left:d*row.current.clientWidth*.8,behavior:"smooth"}),step=d=>setOpen(i=>(i+d+n)%n),p=open===null?null:photos[open];
  return h`<section className="moments" aria-labelledby="moments-title"><h2 id="moments-title">Mathematics Moments</h2><p>A visual journey through the beauty of mathematics.</p>
  ${n===0?h`<p className="soon"><span aria-hidden="true">∞</span>Mathematical moments coming soon.</p>`:h`<div className="strip">
    ${more&&h`<button className="arrow" aria-label="Scroll left" onClick=${()=>scroll(-1)}>‹</button>`}
    <div className="rail" ref=${row}>${photos.map((ph,i)=>h`<figure key=${ph.image}><button aria-label=${"Enlarge: "+(ph.caption||"photo "+(i+1))} onClick=${()=>setOpen(i)}><img src=${ph.image} alt=${ph.caption||""} loading="lazy" onError=${()=>setBad(b=>[...b,ph.image])}/></button>${ph.caption&&h`<figcaption>${ph.caption}</figcaption>`}</figure>`)}</div>
    ${more&&h`<button className="arrow" aria-label="Scroll right" onClick=${()=>scroll(1)}>›</button>`}</div>`}
  ${p&&h`<dialog ref=${box} className="modal light" aria-label="Photo viewer" onClose=${()=>setOpen(null)} onKeyDown=${e=>{if(e.key==="ArrowLeft")step(-1);if(e.key==="ArrowRight")step(1)}}>
    <button className="x" aria-label="Close" onClick=${()=>box.current.close()}>✕</button><img src=${p.image} alt=${p.caption||""}/><p>${p.caption}</p>
    ${n>1&&h`<button onClick=${()=>step(-1)}>‹ Previous</button><button onClick=${()=>step(1)}>Next ›</button>`}</dialog>`}</section>`}
