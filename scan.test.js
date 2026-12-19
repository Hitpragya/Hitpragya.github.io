import test from "node:test";
import assert from "node:assert/strict";
import { analyseScan } from "./scan.js";

const scan = {angle_min: 0, angle_increment: Math.PI/2, range_min: .1, range_max: 5, ranges: [5, .1]};
test("inclusive sensor bounds, nearest and signed scan direction", () => {
  const a = analyseScan(scan);
  assert.equal(a.points[0].forward,5);
  assert.equal(a.closest.left,.1);
  assert.equal(analyseScan({...scan, angle_increment:-Math.PI/2}).closest.left,-.1);
});
test("invalid returns are excluded without shifting subsequent bearings", () => {
  const a = analyseScan({...scan, ranges:[null,1,"2",Infinity,NaN,0,5.01]});
  assert.equal(a.rejected,6);
  assert.equal(a.closest.left,1);
  assert.equal(analyseScan({...scan,ranges:[null]}).closest,null);
});
test("invalid messages fail before drawing", () => {
  for(const bad of [{ranges:[]},{ranges:Array(20001)},{angle_increment:0},{range_min:6},{range_min:-2},{angle_min:"0"}])
    assert.throws(()=>analyseScan({...scan,...bad}));
})

import { readFileSync } from "node:fs";
test("synthetic corridor bearings, wall distance and post occlusion",()=>{
 const frames=JSON.parse(readFileSync("patrol.json","utf8"));
 assert.equal(frames.length,41);
 frames.forEach((scan,i)=>{
   const {points,rejected}=analyseScan(scan);
   assert.equal(rejected,0);
   assert.equal(points.length,181);
   assert.ok(Math.abs(points[90].forward-(5-i/10))<1e-6);
   assert.equal(points[0].left,-1.5);
 });
 assert.equal(frames[30].ranges[180],0.35);
 assert.equal(frames[40].ranges[180],1.5);
});
