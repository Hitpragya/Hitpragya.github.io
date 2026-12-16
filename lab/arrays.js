const sample = "32 8 46 17 61 25 10";
const inPlace = "O(1)";
export const arrays = {
  insertion: [
    "Insertion sort",
    sample,
    "O(n²)",
    inPlace,
    "An already sorted input takes linear time. Each new item may cross the entire sorted prefix, using only adjacent swaps.",
    `for (int i=1; i<n; ++i) {
  int j=i;
  while (j>0 && a[j-1]>a[j]) {
    swap(a[j-1],a[j]);
    --j;
  }
}
return;`,
  ],
  bubble: [
    "Bubble sort",
    sample,
    "O(n²)",
    inPlace,
    "Each pass fixes the largest remaining value. One pass without a swap proves the array is sorted, giving a linear best case.",
    `for (int r=n-1; r>0; --r) {
  bool changed=false;
  for (int i=0; i<r; ++i) {
    if (a[i]>a[i+1]) {
      swap(a[i],a[i+1]);
      changed=true;
    }
  }
  if (!changed) break;
}
return;`,
  ],
  selection: [
    "Selection sort",
    sample,
    "Θ(n²)",
    inPlace,
    "Every suffix is scanned even on sorted input. Only the index of the current minimum needs to be kept.",
    `for (int i=0; i<n-1; ++i) {
  int best=i;
  for (int j=i+1; j<n; ++j)
    if (a[j]<a[best])
      best=j;
  if (best!=i) swap(a[i],a[best]);
}
return;`,
  ],
  merge: [
    "Merge sort",
    sample,
    "Θ(n log n)",
    "O(n)",
    "Halving gives logarithmic depth. Each level merges n items. A temporary buffer holds the merged run. Equal values come from the left first.",
    `function<void(int,int)> sortRange;
sortRange=[&](int l,int r){
  if (r-l<2) return;
  int m=(l+r)/2;
  sortRange(l,m);
  sortRange(m,r);
  vector<int> tmp;
  int i=l, j=m;
  while (i<m || j<r) {
    if (j==r || (i<m && a[i]<=a[j]))
      tmp.push_back(a[i++]);
    else tmp.push_back(a[j++]);
  }
  for (int k=l; k<r; ++k)
    a[k]=tmp[k-l];
};
sortRange(0,n);
return;`,
  ],
  quick: [
    "Quick sort",
    sample,
    "O(n²)",
    "O(n)",
    "Lomuto partition uses the last value as pivot. Balanced splits take O(n log n) time and O(log n) stack depth. Sorted or all-equal input can give linear depth.",
    `function<void(int,int)> quick;
quick=[&](int l,int r){
  if (l>=r) return;
  int pivot=a[r], k=l;
  for (int i=l; i<r; ++i)
    if (a[i]<pivot) {
      swap(a[i],a[k]);
      ++k;
    }
  swap(a[k],a[r]);
  quick(l,k-1);
  quick(k+1,r);
};
quick(0,n-1);
return;`,
  ],
  heapsort: [
    "Heap sort",
    sample,
    "O(n log n)",
    inPlace,
    "Heap construction is linear. Each extraction restores the max heap in logarithmic time. Iterative sifting avoids a recursion stack.",
    `auto sift=[&](int i,int end){
  while (2*i+1<end) {
    int c=2*i+1;
    if (c+1<end && a[c+1]>a[c]) ++c;
    if (a[i]>=a[c]) break;
    swap(a[i],a[c]);
    i=c;
  }
};
for (int i=n/2-1;i>=0;--i) sift(i,n);
for (int r=n-1;r>0;--r) {
  swap(a[0],a[r]);
  sift(0,r);
}
return;`,
  ],
  linear: [
    "Linear search",
    sample + ";25",
    "O(n)",
    inPlace,
    "Scan from index zero. The first match stops the scan. A missing target requires n equality checks.",
    `for (int i=0;i<n;++i)
  if (a[i]==target)
    return i;
return -1;`,
  ],
  binary: [
    "Binary search",
    sample + ";25",
    "O(log n)",
    inPlace,
    "Each probe discards half the remaining sorted range. The visualiser sorts before searching. That preparation costs O(n log n) time and is excluded from the search counters and bounds. Any matching sorted index is valid.",
    `int l=0,r=n-1;
while (l<=r) {
  int m=l+(r-l)/2;
  if (a[m]==target) return m;
  if (a[m]<target) l=m+1;
  else r=m-1;
}
return -1;`,
  ],
};

export function numbers(raw, limit = 14) {
  const values = raw.trim().split(/[ ,]+/);
  if (values.length > limit || values.some((x) => !/^\d{1,2}$/.test(x)))
    throw Error("Enter 1–" + limit + " integers from 0 to 99.");
  return values.map(Number);
}

export function arrayTrace(id, raw, emit) {
  const search = id === "binary" || id === "linear";
  const parts = raw.split(";");
  if (
    parts.length !== (search ? 2 : 1) ||
    (search && !/^-?\d{1,9}$/.test(parts[1].trim()))
  )
    throw Error(
      search
        ? "Separate the values and target with a semicolon."
        : "Use numbers separated by spaces.",
    );
  const a = numbers(parts[0]),
    n = a.length,
    t = Number(parts[1]);
  const mark = (line, text, hot = [], metric = "", extra = {}) =>
    emit(line, text, { a, hot, ...extra }, metric);
  function swap(i, j, line) {
    if (i === j)
      return mark(
        line,
        "Index " + i + " already occupies the correct partition slot.",
        [i],
      );
    [a[i], a[j]] = [a[j], a[i]];
    mark(line, "Swap indices " + i + " and " + j + ".", [i, j], "swap");
  }
  function compare(i, j, line, operator) {
    mark(
      line,
      "Compare " +
        a[i] +
        " " +
        operator +
        " " +
        a[j] +
        " at indices " +
        i +
        " and " +
        j +
        ".",
      [i, j],
      "compare",
    );
  }
  if (search) {
    if (id === "linear") {
      mark(1, "Look for " + t + " in the original order.");
      for (let i = 0; i < n; i++) {
        mark(2, "Is " + a[i] + " equal to " + t + "?", [i], "compare");
        if (a[i] === t)
          return mark(3, "Found " + t + " at index " + i + ".", [i], "", {
            index: i,
          });
      }
    } else {
      a.sort((x, y) => x - y);
      let l = 0,
        r = n - 1;
      mark(
        1,
        "Sort the array before looking for " +
          t +
          ". Indices refer to this sorted order.",
      );
      while (l <= r) {
        const m = Math.floor((l + r) / 2);
        mark(3, "Range " + l + "…" + r + " has midpoint " + m + ".", [m], "", {
          range: [l, r],
        });
        if (a[m] === t)
          return mark(
            4,
            "Found " + t + " at sorted index " + m + ".",
            [m],
            "compare",
            { index: m },
          );
        mark(4, a[m] + " differs from " + t + ".", [m], "compare");
        const right = a[m] < t;
        if (right) l = m + 1;
        else r = m - 1;
        mark(
          right ? 5 : 6,
          "Discard the " +
            (right ? "left" : "right") +
            " half, including index " +
            m +
            ".",
          [],
          "compare",
          { range: [l, r] },
        );
      }
    }
    return mark(id === "linear" ? 4 : 8, t + " is absent.", [], "", {
      index: -1,
    });
  }
  const last = arrays[id][5].split("\n").length;
  mark(
    { merge: 17, quick: 14, heapsort: 10 }[id] || 1,
    "Sort " + n + " values in ascending order. Indices start at zero.",
  );
  if (id === "insertion")
    for (let i = 1; i < n; i++) {
      let j = i;
      mark(2, "Insert " + a[i] + " into the sorted prefix.", [i]);
      while (j > 0) {
        compare(j - 1, j, 3, ">");
        if (a[j - 1] <= a[j]) break;
        swap(j - 1, j, 4);
        j--;
      }
    }
  if (id === "bubble")
    for (let r = n - 1; r > 0; r--) {
      let changed = false;
      for (let i = 0; i < r; i++) {
        compare(i, i + 1, 4, ">");
        if (a[i] > a[i + 1]) {
          swap(i, i + 1, 5);
          changed = true;
        }
      }
      mark(
        9,
        changed
          ? "The value at " + r + " is now fixed."
          : "No swaps on this pass. Stop early.",
        [r],
      );
      if (!changed) break;
    }
  if (id === "selection")
    for (let i = 0; i < n - 1; i++) {
      let best = i;
      mark(2, "Start the minimum at " + a[i] + ".", [i]);
      for (let j = i + 1; j < n; j++) {
        compare(j, best, 4, "<");
        if (a[j] < a[best]) {
          best = j;
          mark(5, "New minimum " + a[best] + ".", [best]);
        }
      }
      if (best !== i) swap(i, best, 6);
    }
  function merge(l, r) {
    if (r - l < 2) return;
    const m = Math.floor((l + r) / 2);
    mark(
      4,
      "Split [" +
        l +
        ", " +
        r +
        ") at " +
        m +
        ". The right endpoint is excluded.",
      [l, m],
      "",
      { range: [l, r - 1] },
    );
    merge(l, m);
    merge(m, r);
    const tmp = [];
    let i = l,
      j = m;
    while (i < m || j < r) {
      if (i < m && j < r) compare(i, j, 10, "≤");
      const left = j === r || (i < m && a[i] <= a[j]);
      const k = left ? i++ : j++;
      tmp.push(a[k]);
      mark(
        left ? 11 : 12,
        "Take " + a[k] + " from the " + (left ? "left" : "right") + " run.",
        [k],
        "write",
        { tmp },
      );
    }
    for (let k = l; k < r; k++) {
      a[k] = tmp[k - l];
      mark(15, "Write " + a[k] + " back to index " + k + ".", [k], "write", {
        tmp,
      });
    }
  }
  if (id === "merge") merge(0, n);
  function quick(l, r) {
    if (l >= r) return;
    let k = l;
    mark(
      4,
      "Pivot " + a[r] + " closes the range " + l + "…" + r + ".",
      [r],
      "",
      { range: [l, r] },
    );
    for (let i = l; i < r; i++) {
      compare(i, r, 6, "<");
      if (a[i] < a[r]) swap(i, k++, 7);
    }
    swap(k, r, 10);
    quick(l, k - 1);
    quick(k + 1, r);
  }
  if (id === "quick") quick(0, n - 1);
  if (id === "heapsort") {
    function sift(i, end) {
      while (2 * i + 1 < end) {
        let c = 2 * i + 1;
        if (c + 1 < end) {
          compare(c + 1, c, 4, ">");
          if (a[c + 1] > a[c]) c++;
        }
        compare(i, c, 5, "≥");
        if (a[i] >= a[c]) break;
        swap(i, c, 6);
        i = c;
      }
    }
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) sift(i, n);
    for (let r = n - 1; r > 0; r--) {
      mark(
        11,
        "Move the maximum " + a[0] + " to the end of the heap.",
        [0, r],
        "",
        { range: [0, r] },
      );
      swap(0, r, 12);
      sift(0, r);
    }
  }
  mark(last, "Sorted in ascending order.");
}
