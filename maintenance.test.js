import {test} from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {mkdtempSync, readFileSync, writeFileSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join, resolve} from "node:path";
import {validate} from "./refresh.mjs";
import {categories, highlight} from "./publishing.mjs";
import {notes,notebook} from "./notebook.mjs";

test("Every note has a category, unique link and reading time",()=>{
  assert.equal(new Set(notes.map(n=>n.id)).size,notes.length);
  for (const c of categories) assert(notebook.includes('data-category="'+c+'"'));
  assert.equal(notebook.match(/min read/g).length,notes.length);
  assert.equal(highlight("if (x < 2)"),"<b>if</b> (x &lt; <b>2</b>)");
  assert(!highlight("<script>").includes("<script>"));
});

test("Validate published snapshot types and reject inconsistent records",()=>{
  for (const f of ["languages.json","calendar.json","practice.json"]) {
    const data=JSON.parse(readFileSync(f));
    validate(f,data);
    assert.throws(()=>validate(f,{...data,date:"not a date"}));
    if (f==="practice.json") assert.throws(()=>validate(f,{...data,solved:0}));
    if (f==="languages.json") assert.throws(()=>validate(f,{...data,repos:[]}));
    if (f==="calendar.json") assert.throws(()=>validate(f,{...data,counts:[]}));
  }
});

test("Offline refresh retains the checked-in files and a failed import changes nothing",()=>{
  const dir=mkdtempSync(join(tmpdir(),"portfolio-test-"));
  try {
    const files=["calendar.json","languages.json","practice.json"];
    for(const f of files) writeFileSync(join(dir,f),readFileSync(f));
    writeFileSync(join(dir,"offline.mjs"),"globalThis.fetch=async()=>{throw new Error('offline')}");
    writeFileSync(join(dir,"bad.json"),"{}");
    const run=(...args)=>spawnSync(process.execPath,["--import","./offline.mjs",resolve("refresh.mjs"),...args],{
      cwd:dir,env:{...process.env,GITHUB_ACTIONS:"true"},encoding:"utf8"
    });
    const offline=run("--github");
    assert.equal(offline.status,0,offline.stderr);
    assert.match(offline.stderr,/retained/);
    assert.notEqual(run("--import","bad.json").status,0);
    for(const f of files) assert.deepEqual(readFileSync(join(dir,f)),readFileSync(f));
  } finally {
    rmSync(dir,{recursive:true,force:true});
  }
});
