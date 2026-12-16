export const techniques = {
  factorial: [
    "Recursion · Factorial",
    "5",
    "Θ(n + 1)",
    "Θ(n + 1)",
    "Each call waits for one smaller factorial. The base case 0! = 1 ends the descent. Multiplication happens on return. This example uses fixed-width integers.",
    `long long factorial(int n){
  if(n==0) return 1;
  auto child=factorial(n-1);
  return n*child;
}`,
  ],
  queens: [
    "Backtracking · N-Queens",
    "4",
    "O(n · n!)",
    "O(n)",
    "Place one queen per row. At most n! full column permutations survive column checks. Each prefix tries up to n columns with constant-time diagonal tests. Stop at the first solution. Three sets and the path use linear space.",
    `bool solve(int r){
  if(r==n) return true;
  for(int c=0;c<n;++c){
    int u=r+c, v=r-c+n-1;
    if(col[c]||up[u]||down[v]) continue;
    col[c]=up[u]=down[v]=true;
    path.push_back(c);
    if(solve(r+1)) return true;
    path.pop_back();
    col[c]=up[u]=down[v]=false;
  }
  return false;
}`,
  ],
  fibonacci: [
    "Dynamic programming · Fibonacci",
    "9",
    "Θ(n + 1)",
    "Θ(n + 1)",
    "Tabulation evaluates each subproblem once. F(0) = 0 and F(1) = 1. Keeping the table makes dependencies visible. Two rolling values would use constant space.",
    `vector<int> f(n+1);
f[0]=0;
if(n>=1) f[1]=1;
for(int i=2;i<=n;++i)
  f[i]=f[i-2]+f[i-1];
return f[n];`,
  ],
};

export function techniqueTrace(id, raw, emit) {
  const n = Number(raw),
    max = { queens: 6, factorial: 12, fibonacci: 20 }[id],
    min = id === "queens" ? 1 : 0;
  if (!/^\d{1,2}$/.test(raw.trim()) || n < min || n > max)
    throw Error("Enter one integer from " + min + " to " + max + ".");
  if (id === "factorial") {
    const stack = [];
    function call(k) {
      stack.push(k);
      emit(1, "Enter factorial(" + k + ").", { stack });
      emit(
        2,
        k ? "Not at zero. Recurse." : "Base case. Return 1.",
        { stack, value: k ? null : 1 },
        "compare",
      );
      if (!k) {
        stack.pop();
        return 1;
      }
      const child = call(k - 1),
        value = k * child;
      emit(
        4,
        k + " × " + child + " = " + value + ". Return to the caller.",
        { stack, value },
        "multiply",
      );
      stack.pop();
      return value;
    }
    call(n);
    return;
  }
  if (id === "fibonacci") {
    const a = Array(n + 1).fill(null);
    emit(1, "Allocate a table for F(0) through F(" + n + ").", { a, hot: [] });
    a[0] = 0;
    emit(2, "Set F(0) = 0.", { a, hot: [0] }, "write");
    if (n >= 1) {
      a[1] = 1;
      emit(3, "Set F(1) = 1.", { a, hot: [1] }, "write");
    }
    for (let i = 2; i <= n; i++) {
      emit(4, "Read F(" + (i - 2) + ") and F(" + (i - 1) + ").", {
        a,
        hot: [i - 2, i - 1],
      });
      a[i] = a[i - 2] + a[i - 1];
      emit(
        5,
        a[i - 2] + " + " + a[i - 1] + " = " + a[i] + ".",
        { a, hot: [i] },
        "add",
      );
    }
    emit(6, "F(" + n + ") = " + a[n] + ".", { a, hot: [n], value: a[n] });
    return;
  }
  const path = [],
    col = new Set(),
    up = new Set(),
    down = new Set();
  function solve(r) {
    if (r === n) {
      emit(2, "Solved. No two queens share a row, column or diagonal.", {
        n,
        path,
        solved: true,
      });
      return true;
    }
    for (let c = 0; c < n; c++) {
      const u = r + c,
        v = r - c + n - 1;
      const why = col.has(c)
        ? "column"
        : up.has(u) || down.has(v)
          ? "diagonal"
          : "";
      emit(
        5,
        "Try row " +
          (r + 1) +
          ", column " +
          (c + 1) +
          (why ? ". Conflict on a " + why + "." : ". Safe."),
        { n, path, trial: [r, c], conflict: !!why },
        "compare",
      );
      if (why) continue;
      col.add(c);
      up.add(u);
      down.add(v);
      path.push(c);
      emit(7, "Place a queen in row " + (r + 1) + ".", { n, path }, "write");
      if (solve(r + 1)) return true;
      path.pop();
      col.delete(c);
      up.delete(u);
      down.delete(v);
      emit(
        10,
        "Backtrack. Remove the queen from row " + (r + 1) + ".",
        { n, path },
        "undo",
      );
    }
    return false;
  }
  emit(1, "Start with an empty " + n + " × " + n + " board.", { n, path });
  if (!solve(0))
    emit(
      12,
      "Exhausted all candidates. No solution exists for n = " + n + ".",
      { n, path, solved: false },
    );
}
