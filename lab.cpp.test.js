import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { lessons } from "./lab.js";

// Supply the surrounding declarations intentionally omitted in the teaching view.
// This is a syntax check only. The portfolio never compiles visitor input.
const prelude = `
#include <algorithm>
#include <deque>
#include <functional>
#include <iostream>
#include <list>
#include <queue>
#include <vector>
using namespace std;
struct Op { char kind; int x; };
struct Node { Node(int); int key; bool red; Node *left,*right; };
void rotateLeft(Node*&); void rotateRight(Node*&);
bool red(Node*); void flipColors(Node*); int balance(Node*); void updateHeight(Node*);
struct Edge { int a,b,to,w; };
struct DisjointSet { DisjointSet(int); int find(int); void unite(int,int); };
bool byWeightThenIndex(Edge,Edge);
int firstUnused(); void visit(int);
int V,E,start,total,INF,n,target;
vector<vector<Edge>> adj;
vector<Edge> edges;
vector<int> nodes,dist,a,path;
vector<bool> marked,used,done,col,up,down;
`;
test(
  "C++14 excerpts pass syntax checking with their surrounding declarations",
  {
    skip: spawnSync("g++", ["--version"]).status !== 0 && "g++ is unavailable",
  },
  () => {
    let file = prelude;
    for (const { id, group, code } of Object.values(lessons)) {
      const standalone =
        group === "Trees" || ["queens", "factorial"].includes(id);
      const body = code.join("\n");
      const ret = group === "Searching" || id === "fibonacci" ? "int" : "void";
      const ops = ["hash", "list"].includes(id) ? "Op" : "int";
      file +=
        "\nnamespace lab_" +
        id +
        " {\n" +
        (standalone
          ? body
          : `vector<${ops}> ops;\n${ret} example(){\n${body}\n}`) +
        "\n}\n";
    }
    const result = spawnSync(
      "g++",
      ["-std=c++14", "-x", "c++", "-fsyntax-only", "-"],
      { input: file, encoding: "utf8", timeout: 30000 },
    );
    assert.equal(result.status, 0, result.stderr || result.error?.message);
  },
);
