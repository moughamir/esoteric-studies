// ============ vault-fs.js — vault connection adapters (browser only) ============
// Live mode: File System Access API (Chromium; user picks their real vault folder).
// Fallback:   import individual files / a folder picker snapshot → download-only integration.
// MCP:        honest probe only — no invented OpenKnowledge APIs.

const VAULT_KEY = "esoteric_vault_v1";
const VAULT = {
  mode: "none",          // "none" | "live" | "import"
  handle: null,          // FileSystemDirectoryHandle (live mode)
  knownFiles: {},        // path -> {size, mtime?, hash, text, handle?}
  conventions: null,     // detectConventions() output
  snapshot: {},          // last scan snapshot for change detection
  backend: "none",       // "fsa" | "import" | "none"
  mcp: "unknown",        // "unknown" | "available" | "unavailable"
  config: { notesFolder: null, journalFolder: null, tasksFolder: null, noteMode: "create" },
};
function vaultSave(){
  // handles cannot be serialized; persist only the durable parts
  localStorage.setItem(VAULT_KEY, JSON.stringify({
    mode: VAULT.mode, backend: VAULT.backend, mcp: VAULT.mcp,
    conventions: VAULT.conventions, config: VAULT.config,
    knownPaths: Object.keys(VAULT.knownFiles),
  }));
}
function vaultLoad(){
  try {
    const d = JSON.parse(localStorage.getItem(VAULT_KEY)||"null");
    if (!d) return;
    VAULT.mcp = d.mcp || "unknown";
    VAULT.conventions = d.conventions || null;
    VAULT.config = Object.assign(VAULT.config, d.config||{});
    // live handle does not survive reload without re-grant; mode resets honestly
    if (d.mode === "live" || d.backend === "fsa"){ VAULT.mode = "reconnect"; }
    else if (d.mode === "import"){ VAULT.mode = "none"; } // imported texts not persisted (size)
  } catch(e){}
}

// ---------- recursive scan (live mode) ----------
async function fsaIter(dirHandle, prefix, out, depth){
  if (depth > 6) return out;
  for await (const entry of dirHandle.values()){
    const path = prefix ? prefix + "/" + entry.name : entry.name;
    if (entry.kind === "directory"){
      if (entry.name === ".obsidian" || entry.name === ".ok" || entry.name === ".git" || entry.name === ".trash") continue;
      await fsaIter(entry, path, out, depth+1);
    } else if (/\.(md|markdown|txt)$/i.test(entry.name)){
      try {
        const fh = await entry.getFile();
        out.push({ path, handle: entry, size: fh.size, mtime: fh.lastModified });
      } catch(e){ /* unreadable — skip */ }
    }
  }
  return out;
}
async function vaultConnect(){
  // returns {ok, error?, scanned}
  if (!window.showDirectoryPicker){
    return { ok:false, reason:"unsupported",
      error: "This browser cannot connect to a folder directly (File System Access API). Use Import files, or open this page in Chrome/Edge." };
  }
  try {
    const handle = await window.showDirectoryPicker({ mode:"readwrite" });
    VAULT.handle = handle; VAULT.backend = "fsa"; VAULT.mode = "live";
    return await vaultScan();
  } catch(e){
    if (e && e.name === "AbortError") return { ok:false, reason:"cancelled", error:"Folder selection cancelled." };
    return { ok:false, reason:"error", error:String(e && e.message || e) };
  }
}
async function vaultScan(){
  if (!VAULT.handle) return { ok:false, error:"Not connected." };
  const list = await fsaIter(VAULT.handle, "", [], 0);
  // read texts for md files (cap sample at 400 files to stay responsive)
  const files = [];
  for (let i=0;i<list.length;i++){
    const f = list[i];
    try {
      const fh = await f.handle.getFile();
      const text = await fh.text();
      VAULT.knownFiles[f.path] = { size: f.size, mtime: f.mtime, hash: vaultHash(text), text };
      files.push({ path: f.path, text });
    } catch(e){ /* permission hiccup — skip file */ }
  }
  VAULT.snapshot = Object.fromEntries(Object.entries(VAULT.knownFiles).map(([p,v])=>[p,{size:v.size, mtime:v.mtime}]));
  VAULT.conventions = detectConventions(files);
  vaultSave();
  return { ok:true, scanned: files.length };
}
async function vaultDetectChanges(){
  // rescan meta only; report which files changed since snapshot
  if (!VAULT.handle) return null;
  const list = await fsaIter(VAULT.handle, "", [], 0);
  const now = Object.fromEntries(list.map(f=>[f.path,{size:f.size, mtime:f.mtime}]));
  return diffSnapshot(VAULT.snapshot, now);
}

// ---------- write primitives (live mode) ----------
async function vaultEnsureDir(pathParts){
  let dir = VAULT.handle;
  for (const part of pathParts){
    dir = await dir.getDirectoryHandle(part, { create:true });
  }
  return dir;
}
async function vaultReadFile(path){
  if (!VAULT.handle) throw new Error("Not connected");
  const parts = path.split("/");
  const name = parts.pop();
  const dir = await vaultEnsureDir(parts);
  try {
    const fh = await dir.getFileHandle(name);
    const f = await fh.getFile();
    return await f.text();
  } catch(e){ return null; } // not found
}
async function vaultWriteFile(path, content, opts){
  // opts.backup: create "<name>.bak-esoteric" copy before overwrite when replacing non-empty
  if (!VAULT.handle) throw new Error("Not connected");
  const parts = path.split("/");
  const name = parts.pop();
  const dir = await vaultEnsureDir(parts);
  let existing = null;
  try { const fh = await dir.getFileHandle(name); const f = await fh.getFile(); existing = await f.text(); } catch(e){}
  if (existing !== null && existing !== "" && opts && opts.backup && existing !== content){
    const bh = await dir.getFileHandle(name + ".bak-esoteric", { create:true });
    const w = await bh.createWritable(); await w.write(existing); await w.close();
  }
  const fh = await dir.getFileHandle(name, { create:true });
  const w = await fh.createWritable();
  await w.write(content);
  await w.close();
  VAULT.knownFiles[path] = { size: content.length, hash: vaultHash(content), text: content, mtime: Date.now() };
  VAULT.snapshot[path] = { size: content.length, mtime: Date.now() };
  return { path, created: existing===null, previous: existing };
}
async function vaultListFolder(pathPrefix){
  // for notes registry UI — list known files under prefix
  return Object.keys(VAULT.knownFiles).filter(p=>!pathPrefix || p.startsWith(pathPrefix)).sort();
}

// ---------- import fallback ----------
function vaultImportFiles(fileList){
  // fileList: File[] from <input type="file" webkitdirectory multiple>
  const files = [];
  let pending = fileList.length;
  return new Promise(resolve=>{
    if (!pending) resolve({ok:true, scanned:0});
    Array.from(fileList).forEach(f=>{
      const path = (f.webkitRelativePath || f.name).split("/").slice(1).join("/") || f.name;
      if (!/\.(md|markdown|txt)$/i.test(f.name)) { if(--pending===0) afterRead(); return; }
      if (/(^|\/)\.(obsidian|ok|git)\//.test(path)) { if(--pending===0) afterRead(); return; }
      const rd = new FileReader();
      rd.onload = ()=>{
        const text = String(rd.result);
        VAULT.knownFiles[path] = { size: f.size, hash: vaultHash(text), text };
        files.push({ path, text });
        if(--pending===0) afterRead();
      };
      rd.onerror = ()=>{ if(--pending===0) afterRead(); };
      rd.readAsText(f);
    });
    function afterRead(){
      VAULT.mode = "import"; VAULT.backend = "import";
      VAULT.conventions = detectConventions(files);
      VAULT.snapshot = Object.fromEntries(Object.entries(VAULT.knownFiles).map(([p,v])=>[p,{size:v.size}]));
      vaultSave();
      resolve({ ok:true, scanned: files.length });
    }
  });
}

// ---------- export fallback (always available) ----------
function downloadVaultFile(filename, content, mime){
  const blob = new Blob([content], { type: mime||"text/markdown" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
}

// ---------- OpenKnowledge MCP probe (honest) ----------
function vaultProbeMcp(){
  // The only honest check a web page can do: does this environment expose an
  // MCP client? In a normal browser: no. We report that truthfully and never
  // fabricate tool calls. If OK Desktop ships an MCP HTTP endpoint later, its
  // URL can be configured in Settings and we will try a HEAD/OPTIONS probe.
  return new Promise(resolve=>{
    const url = VAULT.config.mcpUrl;
    if (!url){ VAULT.mcp = "unavailable"; vaultSave(); resolve({ available:false, reason:"no-url" }); return; }
    const ctrl = new AbortController();
    const timer = setTimeout(()=>ctrl.abort(), 2500);
    fetch(url, { method:"OPTIONS", signal: ctrl.signal, mode:"cors" })
      .then(r=>{ VAULT.mcp = r.ok ? "available" : "unavailable"; vaultSave();
        resolve({ available: r.ok, status: r.status }); })
      .catch(()=>{ VAULT.mcp = "unavailable"; vaultSave(); resolve({ available:false, reason:"unreachable" }); })
      .finally(()=>clearTimeout(timer));
  });
}

// ---------- generic vault write with conflict check ----------
async function vaultWriteGenerated(gen, opts){
  // gen: {filename, content, anchor?}; opts: {subfolder, mode:"create"|"overwrite"|"skip-if-exists", backup:true}
  if (VAULT.mode === "live"){
    const sub = opts && opts.subfolder ? (VAULT.config[opts.subfolder] ? VAULT.config[opts.subfolder] + "/" : "") : "";
    const path = sub + gen.filename;
    let existing = null;
    if (opts && opts.mode === "skip-if-exists"){
      existing = await vaultReadFile(path);
      if (existing !== null) return { status:"exists", path };
    }
    const res = await vaultWriteFile(path, gen.content, { backup: opts && opts.backup });
    vaultSave();
    return { status: res.created? "created":"updated", path };
  }
  // import / none → download fallback
  downloadVaultFile(gen.filename, gen.content);
  return { status:"downloaded", path: gen.filename };
}
