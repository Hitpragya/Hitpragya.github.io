const sequence = "12 7 18 - 5 21 -";
export const structures = {
  stack: [
    "Stack",
    sequence,
    "O(1) per push/pop",
    "O(n)",
    "The newest item leaves first (LIFO). A deque supports constant-time end operations. Storage grows with the peak size.",
    `deque<int> s;
for (int x: ops) {
  if (x>=0) s.push_back(x);
  else if (!s.empty()) s.pop_back();
}
return;`,
  ],
  queue: [
    "Queue",
    sequence,
    "O(1) per enqueue/dequeue",
    "O(n)",
    "Oldest first (FIFO). A deque removes the front without shifting the remaining items. Space follows the longest queue.",
    `deque<int> q;
for (int x: ops) {
  if (x>=0) q.push_back(x);
  else if (!q.empty()) q.pop_front();
}
return;`,
  ],
  list: [
    "Linked list",
    "8 13 5 ?13 -13 21 ?7",
    "O(n) lookup or removal",
    "O(n)",
    "Append with a tail pointer takes O(1). Finding the first matching node may traverse every link. Once found, unlinking takes O(1). Each node stores its neighbours.",
    `list<int> xs;
for (auto op: ops) {
  if (op.kind=='+') xs.push_back(op.x);
  else {
    auto it=xs.begin();
    while(it!=xs.end() && *it!=op.x)
      ++it;
    if (it==xs.end()) continue;
    if (op.kind=='-') xs.erase(it);
    else cout << *it;
  }
}
return;`,
  ],
  heap: [
    "Max heap",
    "7 20 3 18 30 - 15 -",
    "O(log n) per operation",
    "O(n)",
    "A complete tree has logarithmic height. An insert rises toward the root. Extracting the maximum replaces the root and sifts down. The array stores n keys.",
    `vector<int> h;
for(int x: ops){
  if(x>=0){
    h.push_back(x);
    int i=h.size()-1;
    while(i>0 && h[(i-1)/2]<h[i]){
      swap(h[i],h[(i-1)/2]);
      i=(i-1)/2;
    }
  } else if(!h.empty()){
    h[0]=h.back(); h.pop_back();
    int i=0,n=h.size();
    while(2*i+1<n){
      int c=2*i+1;
      if(c+1<n && h[c+1]>h[c]) ++c;
      if(h[i]>=h[c]) break;
      swap(h[i],h[c]);
      i=c;
    }
  }
}
return;`,
  ],
  hash: [
    "Hash table",
    "5 12 19 3 ?19 -12 ?12",
    "O(1 + n/b) expected",
    "O(n + b)",
    "Separate chaining uses b = 7 buckets. With uniform hashing, the average chain length is n/b. All keys can collide, making a single operation O(n).",
    `vector<list<int>> table(7);
for(auto op: ops){
  auto& chain=table[op.x%7];
  auto it=chain.begin();
  while(it!=chain.end() && *it!=op.x)
    ++it;
  if(it==chain.end()){
    if(op.kind=='+') chain.push_back(op.x);
  } else if(op.kind=='-') chain.erase(it);
  else cout << *it;
}
return;`,
  ],
};

export function structureTrace(id, raw, emit) {
  const ops = raw.trim().split(/[ ,]+/);
  const keyed = id === "list" || id === "hash";
  const pattern = keyed ? /^[+?-]?\d{1,2}$/ : /^(\+?\d{1,2}|-)$/;
  if (ops.length > 16 || ops.some((op) => !pattern.test(op)))
    throw Error(
      "Use 1–16 operations. " + (keyed ? "Try 8 5 ?8 -5." : "Try 8 5 - 2."),
    );
  const buckets = id === "hash" ? Array.from({ length: 7 }, () => []) : null;
  const a = [];
  let opIndex = -1;
  const step = (line, text, hot = [], metric = "", bucket = null) =>
    emit(line, text, { a, buckets, hot, bucket, ops, opIndex }, metric);
  step(1, "Start empty. Each token describes one operation.");
  for (const op of ops) {
    opIndex++;
    const x = Number(op.replace(/^[+?-]/, ""));
    if (keyed) {
      const hash = id === "hash",
        b = hash ? x % 7 : null,
        row = hash ? buckets[b] : a;
      const add = !/^[?-]/.test(op);
      if (hash)
        step(3, x + " mod 7 = " + b + ". Inspect this bucket.", [], "", b);
      if (!hash && add) {
        a.push(x);
        step(3, "Append " + x + " at the tail.", [a.length - 1], "write");
        continue;
      }
      let i = 0;
      for (; i < row.length; i++) {
        step(
          hash ? 5 : 6,
          "Does " + row[i] + " match " + x + "?",
          [i],
          "compare",
          b,
        );
        if (row[i] === x) break;
      }
      if (i === row.length) {
        if (add) {
          row.push(x);
          step(8, "Insert " + x + " in bucket " + b + ".", [i], "write", b);
        } else step(hash ? 7 : 8, x + " is absent.", [], "", b);
      } else if (op.startsWith("-")) {
        row.splice(i, 1);
        step(9, "Unlink the first node containing " + x + ".", [], "write", b);
      } else
        step(
          10,
          add ? "Key already present. Keep one copy." : "Found " + x + ".",
          [i],
          "",
          b,
        );
      continue;
    }
    const heap = id === "heap";
    if (op === "-") {
      if (!a.length) {
        step(heap ? 10 : 4, "Empty structure. Skip removal.");
        continue;
      }
      if (!heap) {
        const removed = id === "queue" ? a.shift() : a.pop();
        step(
          4,
          "Remove " +
            removed +
            " from the " +
            (id === "queue" ? "front." : "top."),
          [],
          "write",
        );
        continue;
      }
      const max = a[0];
      a[0] = a.at(-1);
      a.pop();
      step(
        11,
        "Extract " +
          max +
          ". " +
          (a.length ? "Move the last key to the root." : "The heap is empty."),
        [0],
        "write",
      );
      let i = 0;
      while (2 * i + 1 < a.length) {
        let c = 2 * i + 1;
        if (c + 1 < a.length) {
          step(15, "Choose the larger child.", [c, c + 1], "compare");
          if (a[c + 1] > a[c]) c++;
        }
        step(
          16,
          "Is the parent at least as large as its children?",
          [i, c],
          "compare",
        );
        if (a[i] >= a[c]) break;
        [a[i], a[c]] = [a[c], a[i]];
        step(17, "Sift the smaller key down.", [i, c], "swap");
        i = c;
      }
    } else {
      a.push(x);
      let i = a.length - 1;
      step(
        heap ? 4 : 3,
        "Add " + x + " at the " + (id === "stack" ? "top." : "end."),
        [i],
        "write",
      );
      while (heap && i > 0) {
        const p = Math.floor((i - 1) / 2);
        step(
          6,
          "Is " + a[i] + " larger than its parent " + a[p] + "?",
          [i, p],
          "compare",
        );
        if (a[p] >= a[i]) break;
        [a[p], a[i]] = [a[i], a[p]];
        step(7, "Move the larger key toward the root.", [p, i], "swap");
        i = p;
      }
    }
  }
  opIndex = ops.length;
  step(structures[id][5].split("\n").length, "All operations complete.");
}
