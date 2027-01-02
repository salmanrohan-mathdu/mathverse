const sb = SUPABASE_URL && SUPABASE_KEY && window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const BUCKET = "projects", MB = 1048576;
const fromFile = p => ({ id: p.title, title: p.title, description: p.description, category: p.category, tech: p.tech, image_url: p.image, github_url: p.links.github, live_url: p.links.live, file_url: p.links.pdf || "" });
const httpsOnly = u => !u || /^https:\/\/\S+$/i.test(u);

function checkFile(f, types, max) {
  if (!types.includes(f.name.split(".").pop().toLowerCase())) throw Error(f.name + ": allowed types are " + types.join(", "));
  if (f.size > max * MB) throw Error(f.name + " is larger than " + max + " MB");
}
async function upload(id, f) {
  const path = id + "/" + Date.now() + "-" + f.name.replace(/[^\w.-]+/g, "_");
  const text = /\.(py|m|nb)$/i.test(f.name);
  const { error } = await sb.storage.from(BUCKET).upload(path, f, text ? { contentType: "text/plain" } : {});
  if (error) throw error;
  return { path, url: sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl };
}
async function saveProject(old, form) {
  const v = k => String(form.get(k) || "").trim();
  const row = { id: old.id || crypto.randomUUID(), title: v("title"), description: v("description"), category: v("category"),
    tech: v("tech").split(",").map(s => s.trim()).filter(Boolean), github_url: v("github_url"), live_url: v("live_url"),
    image_url: old.image_url || "", image_path: old.image_path || "", file_url: old.file_url || "", file_path: old.file_path || "", file_name: old.file_name || "" };
  if (!row.title || !row.description) throw Error("Title and description are required.");
  if (!httpsOnly(row.github_url) || !httpsOnly(row.live_url)) throw Error("Links must start with https://");
  const img = form.get("image"), file = form.get("file"), added = [], stale = [];
  if (img && img.size) checkFile(img, ["png", "jpg", "jpeg", "webp", "gif"], 5);
  if (file && file.size) checkFile(file, ["pdf", "zip", "py", "m", "nb"], 50);
  try {
    if (img && img.size) { const u = await upload(row.id, img); added.push(u.path); stale.push(row.image_path); row.image_url = u.url; row.image_path = u.path; }
    if (file && file.size) { const u = await upload(row.id, file); added.push(u.path); stale.push(row.file_path); Object.assign(row, { file_url: u.url, file_path: u.path, file_name: file.name }); }
    else if (form.get("dropFile")) { stale.push(row.file_path); Object.assign(row, { file_url: "", file_path: "", file_name: "" }); }
    const { data, error } = await sb.from("projects").upsert(row).select();
    if (error || !data.length) throw error || Error("Not saved: this account has no permission.");
  } catch (e) { if (added.length) await sb.storage.from(BUCKET).remove(added); throw e; }
  const gone = stale.filter(Boolean); if (gone.length) await sb.storage.from(BUCKET).remove(gone);
}
async function deleteProject(p) {
  const { data, error } = await sb.from("projects").delete().eq("id", p.id).select();
  if (error || !data.length) throw error || Error("Not deleted: this account has no permission.");
  const paths = [p.image_path, p.file_path].filter(Boolean); if (paths.length) await sb.storage.from(BUCKET).remove(paths);
}

function Modal({ title, close, children }) {
  const el = React.useRef();
  E(() => { el.current.showModal(); }, []);
  return h`<dialog ref=${el} className="modal" onClose=${close} aria-label=${title}><button type="button" className="x" aria-label="Close" onClick=${close}>✕</button><h3>${title}</h3>${children}</dialog>`;
}
function ProjectForm({ old, ready, close, done }) {
  const [msg, setMsg] = S(""), [busy, setBusy] = S(false);
  const submit = async e => {
    e.preventDefault(); if (!ready) return; setBusy(true); setMsg("Saving…");
    try { await saveProject(old, new FormData(e.target)); await done(); close(); } catch (x) { setMsg(x.message); setBusy(false); }
  };
  const input = (name, label, props) => h`<label>${label}<input name=${name} ...${props}/></label>`;
  return h`<${Modal} title=${old.id ? "Edit project" : "Add new project"} close=${close}>
    ${!ready && h`<p className="note">Storage is not connected yet, so nothing can be saved or uploaded. Follow SETUP.md to connect it.</p>`}
    <form onSubmit=${submit}>
    ${input("title", "Project title", { required: true, maxLength: 120, defaultValue: old.title })}
    <label>Project description<textarea name="description" required rows="4" maxLength="2000" defaultValue=${old.description}></textarea></label>
    <label>Category<select name="category" defaultValue=${old.category || CATEGORIES[0]}>${CATEGORIES.map(c => h`<option key=${c}>${c}</option>`)}</select></label>
    ${input("tech", "Technologies and mathematical concepts (comma separated)", { defaultValue: (old.tech || []).join(", ") })}
    ${input("image", "Thumbnail (image, up to 5 MB)", { type: "file", accept: "image/png,image/jpeg,image/webp,image/gif" })}
    ${input("file", "Project file (PDF, ZIP, .py, .m, .nb, up to 50 MB)", { type: "file", accept: ".pdf,.zip,.py,.m,.nb" })}
    ${old.file_path && h`<label className="check"><input type="checkbox" name="dropFile"/> Remove current file (${old.file_name})</label>`}
    ${input("github_url", "GitHub repository URL", { type: "url", defaultValue: old.github_url })}
    ${input("live_url", "Live demonstration URL (optional)", { type: "url", defaultValue: old.live_url })}
    <p role="status">${msg}</p><button className="hot" disabled=${!ready || busy}>Save project</button></form><//>`;
}
function SignIn({ close }) {
  const [msg, setMsg] = S("");
  const submit = async e => {
    e.preventDefault(); const f = new FormData(e.target); setMsg("Signing in…");
    const { error } = await sb.auth.signInWithPassword({ email: f.get("email"), password: f.get("password") });
    if (error) setMsg(error.message); else close();
  };
  return h`<${Modal} title="Owner sign in" close=${close}><form onSubmit=${submit}><label>Email<input name="email" type="email" required/></label><label>Password<input name="password" type="password" required/></label><p role="status">${msg}</p><button className="hot">Sign in</button></form><//>`;
}
function Card({ p, owner, edit, reload }) {
  const [sure, setSure] = S(false), [err, setErr] = S("");
  const view = p.live_url || (/\.(pdf|py|m)$/i.test(p.file_name || p.file_url || "") && p.file_url) || p.github_url;
  const btn = (url, label, cls) => url ? h`<a className=${"btn " + (cls || "")} href=${url} target="_blank" rel="noopener">${label}</a>` : h`<button disabled>${label}</button>`;
  return h`<article className="card project">
    ${p.image_url ? h`<img className="thumb" src=${p.image_url} alt=${p.title + " thumbnail"} loading="lazy"/>` : h`<div className="thumb blank" aria-hidden="true">∑</div>`}
    <small>${p.category}${p.created_at ? ", " + p.created_at.slice(0, 10) : ""}</small><h3>${p.title}</h3><details><summary>View details</summary><p>${p.description}</p></details>${p.file_url && /\\.pdf(?:$|[?#])/i.test(p.file_url) && h`<details className="paper-preview"><summary>Read full paper here</summary><iframe title=${p.title + " PDF"} src=${p.file_url} style=${{width:"100%",height:"min(75vh,900px)",border:"1px solid var(--line)",borderRadius:"12px",background:"#fff"}} loading="lazy"></iframe></details>`}<p>${(p.tech || []).map(t => h`<span className="tag" key=${t}>${t}</span>`)}</p>
    <div className="actions">${btn(view, "View project", "hot")}${btn(p.file_url && (p.file_path ? p.file_url + "?download=" + encodeURIComponent(p.file_name) : p.file_url), "Download project")}${btn(p.github_url, "GitHub")}
    ${owner && h`<button onClick=${() => edit(p)}>Edit</button><button onClick=${async () => { if (!sure) return setSure(true); try { await deleteProject(p); await reload(); } catch (x) { setErr(x.message); } }}>${sure ? "Confirm delete" : "Delete"}</button>`}</div>
    ${err && h`<p role="alert">${err}</p>`}</article>`;
}
function Projects() {
  const [cat, setCat] = S("All"), [items, setItems] = S(() => sb ? null : PROJECTS.map(fromFile)), [owner, setOwner] = S(false), [form, setForm] = S(null), [login, setLogin] = S(false), [q, setQ] = S(""), [searchOpen, setSearchOpen] = S(false), [err, setErr] = S("");
  const reload = async () => {
    const { data, error } = await sb.from("projects").select("*").order("created_at", { ascending: false });
    if (error) { setErr("Could not reach project storage. Showing the built-in list."); setItems(PROJECTS.map(fromFile)); } else { setErr(""); setItems(data); }
  };
  E(() => {
    if (!sb) return;
    reload();
    const { data } = sb.auth.onAuthStateChange((_, s) => setOwner(s?.user?.email === EMAIL));
    return () => data.subscription.unsubscribe();
  }, []);
  const list = (items || []).filter(p => !/unsolved vault|solve it if you can/i.test(p.title || "")).filter(p => (cat === "All" || p.category === cat) && (p.title + p.description + p.tech).toLowerCase().includes(q.toLowerCase()));
  return h`<section id="projects"><h2>Projects</h2>
    <div><button className="hot add" onClick=${() => sb && !owner ? setLogin(true) : setForm({})}>+ Add New Project</button>
    ${sb && h`<button onClick=${() => owner ? sb.auth.signOut() : setLogin(true)}>${owner ? "Sign out" : "Owner sign in"}</button>`}</div>
    <div className="project-tools"><button className="project-search-toggle" type="button" aria-label=${searchOpen ? "Close project search" : "Search projects"} aria-expanded=${searchOpen} onClick=${() => { setSearchOpen(v => !v); if (searchOpen) setQ(""); }}>⌕</button>${searchOpen && h`<input className="project-search-input" type="search" aria-label="Search projects" placeholder="Search projects…" value=${q} onChange=${e => setQ(e.target.value)} autoFocus/>`}<select className="project-category-select" aria-label="Filter projects by category" value=${cat} onChange=${e => setCat(e.target.value)}>${["All", ...CATEGORIES].map(k => h`<option value=${k}>${k === "All" ? "All categories" : k}</option>`)}</select></div>
    ${err && h`<p role="alert">${err}</p>`}
    ${items === null ? h`<p className="card">Loading projects…</p>` : list.length ? h`<div className="grid">${list.map(p => h`<${Card} key=${p.id} p=${p} owner=${owner} edit=${setForm} reload=${reload}/>`)}</div>` : h`<p className="card">No projects in this category yet.</p>`}
    ${form && h`<${ProjectForm} old=${form} ready=${!!sb && owner} close=${() => setForm(null)} done=${reload}/>`}
    ${login && h`<${SignIn} close=${() => setLogin(false)}/>`}</section>`;
}
