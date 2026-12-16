import { numbers } from "./arrays.js";

// C++ excerpts use the same rotation helpers for both balanced trees.
// Child references are updated in place so each snapshot includes the full root.
function code(kind) {
  const red = kind === "redblack",
    avl = kind === "avl";
  const lines = [
    "void insert(Node*& h, int x){",
    "  if (!h) { h=new Node(x); return; }",
    "  if (x==h->key) return;",
    "  if (x<h->key) insert(h->left,x);",
    "  else insert(h->right,x);",
  ];
  if (avl)
    lines.push(
      "  updateHeight(h);",
      "  if(balance(h)>1){",
      "    if(balance(h->left)<0)",
      "      rotateLeft(h->left);",
      "    rotateRight(h);",
      "  }else if(balance(h)<-1){",
      "    if(balance(h->right)>0)",
      "      rotateRight(h->right);",
      "    rotateLeft(h);",
      "  }",
    );
  if (red)
    lines.push(
      "  if(red(h->right) && !red(h->left))",
      "    rotateLeft(h);",
      "  if(red(h->left) && red(h->left->left))",
      "    rotateRight(h);",
      "  if(red(h->left) && red(h->right))",
      "    flipColors(h);",
    );
  lines.push(
    "}",
    "void build(Node*& root, vector<int> keys){",
    "  for(int x: keys){",
    "    insert(root,x);",
  );
  if (red) lines.push("    root->red=false;");
  lines.push("  }", "  return;", "}");
  return lines.join("\n");
}
export const trees = {
  bst: [
    "Binary search tree",
    "40 22 65 11 30 55 72",
    "O(h) per insertion",
    "O(n) nodes",
    "Compare down one path of height h. Sorted input can produce a chain, so building n keys can take O(n²). Recursion needs O(h) extra space. Duplicate keys are ignored.",
    code("bst"),
  ],
  avl: [
    "AVL tree",
    "30 10 20 50 40 60",
    "O(log n) per insertion",
    "O(n) nodes",
    "Balance is left height minus right height. Restore differences to −1, 0 or 1 on the return path. Cached heights make each rotation constant time. Recursion takes O(log n) space.",
    code("avl"),
  ],
  redblack: [
    "Red-black tree",
    "7 3 18 10 22 8 11 26",
    "O(log n) per insertion",
    "O(n) nodes",
    "Left-leaning red-black insertion starts new keys red. Rotations inherit the old parent colour and make the demoted key red. Colour flips split temporary four-nodes. The root ends black. Equal black depth and no adjacent reds bound the stack by O(log n).",
    code("redblack"),
  ],
};
const height = (n) => n?.height || 0;
const balance = (n) => height(n.left) - height(n.right);
function update(n) {
  n.height = 1 + Math.max(height(n.left), height(n.right));
}

export function treeTrace(id, raw, emit) {
  const keys = numbers(raw, 12),
    holder = { root: null };
  const rb = id === "redblack",
    avl = id === "avl",
    lines = trees[id][5].split("\n").length;
  let opIndex = -1;
  const step = (line, text, hot = [], metric = "") =>
    emit(line, text, { root: holder.root, hot, ops: keys, opIndex }, metric);
  function rotate(owner, key, left, line) {
    const h = owner[key],
      up = left ? "right" : "left",
      down = left ? "left" : "right",
      p = h[up];
    h[up] = p[down];
    p[down] = h;
    owner[key] = p;
    if (rb) {
      p.red = h.red;
      h.red = true;
    }
    update(h);
    update(p);
    step(
      line,
      "Rotate " +
        (left ? "left" : "right") +
        " at " +
        h.key +
        ". Promote " +
        p.key +
        " while preserving in-order traversal.",
      [p.key, h.key],
      "rotate",
    );
  }
  function insert(owner, key, x) {
    const h = owner[key];
    if (!h) {
      owner[key] = { key: x, left: null, right: null, height: 1, red: rb };
      step(
        2,
        "Insert " + x + " at the empty link" + (rb ? " as a red node." : "."),
        [x],
        "write",
      );
      return;
    }
    step(
      3,
      x === h.key
        ? "Duplicate " + x + ". Keep one copy."
        : x + " differs from " + h.key + ".",
      [h.key],
      "compare",
    );
    if (x === h.key) return;
    const left = x < h.key;
    step(
      4,
      x +
        (left ? " < " : " > ") +
        h.key +
        ". Go " +
        (left ? "left." : "right."),
      [h.key],
      "compare",
    );
    if (!left) step(5, "Descend into the right subtree.", [h.key]);
    insert(h, left ? "left" : "right", x);
    update(h);
    if (avl) {
      const b = balance(h);
      step(6, "Update " + h.key + ". Left height − right height = " + b + ".", [
        h.key,
      ]);
      if (b > 1) {
        if (balance(h.left) < 0) rotate(h, "left", true, 9);
        rotate(owner, key, false, 10);
      } else if (b < -1) {
        if (balance(h.right) > 0) rotate(h, "right", false, 13);
        rotate(owner, key, true, 14);
      }
    }
    if (rb) {
      if (owner[key].right?.red && !owner[key].left?.red)
        rotate(owner, key, true, 7);
      if (owner[key].left?.red && owner[key].left.left?.red)
        rotate(owner, key, false, 9);
      const p = owner[key];
      if (p.left?.red && p.right?.red) {
        p.red = !p.red;
        p.left.red = false;
        p.right.red = false;
        step(
          11,
          "Flip colours at " + p.key + " and its two red children.",
          [p.key, p.left.key, p.right.key],
          "write",
        );
      }
    }
  }
  step(
    lines - (rb ? 5 : 4),
    "Insert keys from left to right. Ignore duplicates.",
  );
  for (const x of keys) {
    opIndex++;
    step(lines - (rb ? 4 : 3), "Insert " + x + " from the root.");
    insert(holder, "root", x);
    if (rb) {
      holder.root.red = false;
      step(
        lines - 3,
        "Finish this insertion with a black root.",
        [holder.root.key],
        "write",
      );
    }
  }
  opIndex = keys.length;
  step(
    lines - 1,
    "Tree complete. Height in nodes: " + holder.root.height + ".",
  );
}
