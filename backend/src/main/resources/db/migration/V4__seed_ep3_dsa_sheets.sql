-- Episode 3: 10 additional curated Blind 75 & Striver Top DSA problems (PostgreSQL & H2 compatible)
INSERT INTO problems (id, slug, title, difficulty, category, sheet, is_pro, description, constraints_text, starter_java, starter_js, starter_python)
SELECT 11, 'longest-substring-no-repeat', 'Longest Substring Without Repeating Characters', 'MEDIUM', 'Sliding Window', 'BLIND_75', FALSE,
'Given a string s, print the length of the longest substring without repeating characters.',
'0 <= s.length <= 5*10^4 | ASCII characters.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine() : "";
        int[] last = new int[256];
        Arrays.fill(last, -1);
        int left = 0, best = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (last[c] >= left) left = last[c] + 1;
            last[c] = i;
            best = Math.max(best, i - left + 1);
        }
        System.out.println(best);
    }
}',
'const fs = require("fs");
const s = fs.readFileSync(0, "utf8").replace(/\r?\n$/, "");
const last = new Map();
let left = 0, best = 0;
for (let i = 0; i < s.length; i++) {
  if (last.has(s[i]) && last.get(s[i]) >= left) left = last.get(s[i]) + 1;
  last.set(s[i], i);
  best = Math.max(best, i - left + 1);
}
console.log(best);',
'import sys
s = sys.stdin.read().rstrip("\r\n")
last = {}
left = 0
best = 0
for i, ch in enumerate(s):
    if ch in last and last[ch] >= left:
        left = last[ch] + 1
    last[ch] = i
    best = max(best, i - left + 1)
print(best)'
WHERE NOT EXISTS (SELECT 1 FROM problems WHERE id = 11);

INSERT INTO problems (id, slug, title, difficulty, category, sheet, is_pro, description, constraints_text, starter_java, starter_js, starter_python)
SELECT 12, 'house-robber', 'House Robber', 'MEDIUM', 'Dynamic Programming', 'BLIND_75', FALSE,
'Given n and n integers representing money in houses along a street, print the maximum amount you can rob without robbing two adjacent houses.',
'1 <= n <= 100 | 0 <= nums[i] <= 400.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int prev2 = 0, prev1 = 0;
        for (int i = 0; i < n; i++) {
            int val = sc.nextInt();
            int cur = Math.max(prev1, prev2 + val);
            prev2 = prev1;
            prev1 = cur;
        }
        System.out.println(prev1);
    }
}',
'const fs = require("fs");
const t = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const n = t[0];
let prev2 = 0, prev1 = 0;
for (let i = 1; i <= n; i++) {
  const cur = Math.max(prev1, prev2 + t[i]);
  prev2 = prev1;
  prev1 = cur;
}
console.log(prev1);',
'import sys
t = list(map(int, sys.stdin.read().split()))
n = t[0]
prev2 = prev1 = 0
for val in t[1:1+n]:
    prev2, prev1 = prev1, max(prev1, prev2 + val)
print(prev1)'
WHERE NOT EXISTS (SELECT 1 FROM problems WHERE id = 12);

INSERT INTO problems (id, slug, title, difficulty, category, sheet, is_pro, description, constraints_text, starter_java, starter_js, starter_python)
SELECT 13, 'number-of-islands', 'Number of Islands', 'MEDIUM', 'Graphs (BFS/DFS)', 'BLIND_75', FALSE,
'Given r, c and an r x c grid of 1s (land) and 0s (water) strings, print the number of islands.',
'1 <= r, c <= 300.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt();
        char[][] g = new char[r][c];
        for (int i = 0; i < r; i++) g[i] = sc.next().toCharArray();
        int count = 0;
        for (int i = 0; i < r; i++) {
            for (int j = 0; j < c; j++) {
                if (g[i][j] == ''1'') {
                    count++;
                    dfs(g, i, j, r, c);
                }
            }
        }
        System.out.println(count);
    }
    static void dfs(char[][] g, int i, int j, int r, int c) {
        if (i < 0 || j < 0 || i >= r || j >= c || g[i][j] != ''1'') return;
        g[i][j] = ''0'';
        dfs(g, i + 1, j, r, c); dfs(g, i - 1, j, r, c);
        dfs(g, i, j + 1, r, c); dfs(g, i, j - 1, r, c);
    }
}',
'const fs = require("fs");
const p = fs.readFileSync(0, "utf8").trim().split(/\s+/);
const r = Number(p[0]), c = Number(p[1]);
const g = p.slice(2, 2 + r).map((row) => row.split(""));
function dfs(i, j) {
  if (i < 0 || j < 0 || i >= r || j >= c || g[i][j] !== "1") return;
  g[i][j] = "0";
  dfs(i + 1, j); dfs(i - 1, j); dfs(i, j + 1); dfs(i, j - 1);
}
let count = 0;
for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if (g[i][j] === "1") { count++; dfs(i, j); }
console.log(count);',
'import sys
sys.setrecursionlimit(100000)
p = sys.stdin.read().split()
r, c = int(p[0]), int(p[1])
g = [list(row) for row in p[2:2+r]]
def dfs(i, j):
    if i < 0 or j < 0 or i >= r or j >= c or g[i][j] != "1":
        return
    g[i][j] = "0"
    dfs(i+1, j); dfs(i-1, j); dfs(i, j+1); dfs(i, j-1)
count = 0
for i in range(r):
    for j in range(c):
        if g[i][j] == "1":
            count += 1
            dfs(i, j)
print(count)'
WHERE NOT EXISTS (SELECT 1 FROM problems WHERE id = 13);

INSERT INTO problems (id, slug, title, difficulty, category, sheet, is_pro, description, constraints_text, starter_java, starter_js, starter_python)
SELECT 14, 'container-with-most-water', 'Container With Most Water', 'MEDIUM', 'Two Pointers', 'BLIND_75', FALSE,
'Given n and n non-negative heights, print the maximum area of water a container formed by two vertical lines can hold.',
'2 <= n <= 10^5 | 0 <= h[i] <= 10^4.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = sc.nextInt();
        int l = 0, r = n - 1, best = 0;
        while (l < r) {
            best = Math.max(best, Math.min(h[l], h[r]) * (r - l));
            if (h[l] < h[r]) l++; else r--;
        }
        System.out.println(best);
    }
}',
'const fs = require("fs");
const t = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const n = t[0], h = t.slice(1, 1 + n);
let l = 0, r = n - 1, best = 0;
while (l < r) {
  best = Math.max(best, Math.min(h[l], h[r]) * (r - l));
  if (h[l] < h[r]) l++; else r--;
}
console.log(best);',
'import sys
t = list(map(int, sys.stdin.read().split()))
n, h = t[0], t[1:1+t[0]]
l, r, best = 0, n - 1, 0
while l < r:
    best = max(best, min(h[l], h[r]) * (r - l))
    if h[l] < h[r]: l += 1
    else: r -= 1
print(best)'
WHERE NOT EXISTS (SELECT 1 FROM problems WHERE id = 14);

INSERT INTO problems (id, slug, title, difficulty, category, sheet, is_pro, description, constraints_text, starter_java, starter_js, starter_python)
SELECT 15, 'group-anagrams-count', 'Group Anagrams Count', 'EASY', 'Arrays & Hashing', 'BLIND_75', FALSE,
'Given n and n lowercase words, print the total number of distinct anagram groups.',
'1 <= n <= 10^4 | sum of lengths <= 10^5.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        Set<String> groups = new HashSet<>();
        for (int i = 0; i < n; i++) {
            char[] ch = sc.next().toCharArray();
            Arrays.sort(ch);
            groups.add(new String(ch));
        }
        System.out.println(groups.size());
    }
}',
'const fs = require("fs");
const p = fs.readFileSync(0, "utf8").trim().split(/\s+/);
const n = Number(p[0]);
const groups = new Set(p.slice(1, 1 + n).map((w) => w.split("").sort().join("")));
console.log(groups.size);',
'import sys
p = sys.stdin.read().split()
n = int(p[0])
print(len({"".join(sorted(w)) for w in p[1:1+n]}))'
WHERE NOT EXISTS (SELECT 1 FROM problems WHERE id = 15);

INSERT INTO problems (id, slug, title, difficulty, category, sheet, is_pro, description, constraints_text, starter_java, starter_js, starter_python)
SELECT 16, 'merge-intervals-count', 'Merge Overlapping Intervals', 'MEDIUM', 'Intervals', 'STRIVER_TOP', FALSE,
'Given n intervals [start, end], merge all overlapping intervals and print the final number of non-overlapping intervals.',
'1 <= n <= 10^4.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[][] iv = new int[n][2];
        for (int i = 0; i < n; i++) { iv[i][0] = sc.nextInt(); iv[i][1] = sc.nextInt(); }
        Arrays.sort(iv, Comparator.comparingInt(a -> a[0]));
        int count = 1, end = iv[0][1];
        for (int i = 1; i < n; i++) {
            if (iv[i][0] <= end) end = Math.max(end, iv[i][1]);
            else { count++; end = iv[i][1]; }
        }
        System.out.println(count);
    }
}',
'const fs = require("fs");
const t = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const n = t[0];
const iv = [];
for (let i = 0; i < n; i++) iv.push([t[1 + 2 * i], t[2 + 2 * i]]);
iv.sort((a, b) => a[0] - b[0]);
let count = 1, end = iv[0][1];
for (let i = 1; i < n; i++) {
  if (iv[i][0] <= end) end = Math.max(end, iv[i][1]);
  else { count++; end = iv[i][1]; }
}
console.log(count);',
'import sys
t = list(map(int, sys.stdin.read().split()))
n = t[0]
iv = sorted((t[1+2*i], t[2+2*i]) for i in range(n))
count, end = 1, iv[0][1]
for s, e in iv[1:]:
    if s <= end: end = max(end, e)
    else: count += 1; end = e
print(count)'
WHERE NOT EXISTS (SELECT 1 FROM problems WHERE id = 16);

INSERT INTO problems (id, slug, title, difficulty, category, sheet, is_pro, description, constraints_text, starter_java, starter_js, starter_python)
SELECT 17, 'kth-largest-element', 'Kth Largest Element in Array', 'MEDIUM', 'Heaps & Sorting', 'STRIVER_TOP', FALSE,
'Given n, n integers, and k, print the kth largest element in the array.',
'1 <= k <= n <= 10^5.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int k = sc.nextInt();
        Arrays.sort(nums);
        System.out.println(nums[n - k]);
    }
}',
'const fs = require("fs");
const t = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const n = t[0], nums = t.slice(1, 1 + n).sort((a, b) => a - b), k = t[1 + n];
console.log(nums[n - k]);',
'import sys
t = list(map(int, sys.stdin.read().split()))
n = t[0]
nums = sorted(t[1:1+n])
k = t[1+n]
print(nums[n - k])'
WHERE NOT EXISTS (SELECT 1 FROM problems WHERE id = 17);

INSERT INTO problems (id, slug, title, difficulty, category, sheet, is_pro, description, constraints_text, starter_java, starter_js, starter_python)
SELECT 18, 'trapping-rain-water', 'Trapping Rain Water', 'HARD', 'Two Pointers', 'STRIVER_TOP', TRUE,
'Given n and n elevation bars of width 1, compute how much water it can trap after raining.',
'1 <= n <= 2*10^4 | 0 <= height[i] <= 10^5.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = sc.nextInt();
        int l = 0, r = n - 1, lMax = 0, rMax = 0, water = 0;
        while (l < r) {
            if (h[l] < h[r]) { lMax = Math.max(lMax, h[l]); water += lMax - h[l]; l++; }
            else { rMax = Math.max(rMax, h[r]); water += rMax - h[r]; r--; }
        }
        System.out.println(water);
    }
}',
'const fs = require("fs");
const t = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const n = t[0], h = t.slice(1, 1 + n);
let l = 0, r = n - 1, lm = 0, rm = 0, w = 0;
while (l < r) {
  if (h[l] < h[r]) { lm = Math.max(lm, h[l]); w += lm - h[l]; l++; }
  else { rm = Math.max(rm, h[r]); w += rm - h[r]; r--; }
}
console.log(w);',
'import sys
t = list(map(int, sys.stdin.read().split()))
n, h = t[0], t[1:1+t[0]]
l, r, lm, rm, w = 0, n - 1, 0, 0, 0
while l < r:
    if h[l] < h[r]: lm = max(lm, h[l]); w += lm - h[l]; l += 1
    else: rm = max(rm, h[r]); w += rm - h[r]; r -= 1
print(w)'
WHERE NOT EXISTS (SELECT 1 FROM problems WHERE id = 18);

INSERT INTO problems (id, slug, title, difficulty, category, sheet, is_pro, description, constraints_text, starter_java, starter_js, starter_python)
SELECT 19, 'edit-distance', 'Edit Distance (Levenshtein)', 'HARD', 'Dynamic Programming', 'STRIVER_TOP', TRUE,
'Given two strings word1 and word2 (one per line), print the minimum number of operations (insert, delete, replace) required to convert word1 to word2.',
'0 <= word1.length, word2.length <= 500.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.next(), b = sc.next();
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1];
                else dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
            }
        }
        System.out.println(dp[m][n]);
    }
}',
'const fs = require("fs");
const [a = "", b = ""] = fs.readFileSync(0, "utf8").trim().split(/\s+/);
const m = a.length, n = b.length;
const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
  dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
}
console.log(dp[m][n]);',
'import sys
a, b = sys.stdin.read().split()
m, n = len(a), len(b)
dp = [[0]*(n+1) for _ in range(m+1)]
for i in range(m+1): dp[i][0] = i
for j in range(n+1): dp[0][j] = j
for i in range(1, m+1):
    for j in range(1, n+1):
        dp[i][j] = dp[i-1][j-1] if a[i-1] == b[j-1] else 1 + min(dp[i-1][j-1], dp[i-1][j], dp[i][j-1])
print(dp[m][n])'
WHERE NOT EXISTS (SELECT 1 FROM problems WHERE id = 19);

INSERT INTO problems (id, slug, title, difficulty, category, sheet, is_pro, description, constraints_text, starter_java, starter_js, starter_python)
SELECT 20, 'word-break', 'Word Break', 'MEDIUM', 'Dynamic Programming', 'BLIND_75', TRUE,
'Given string s, integer k, and k dictionary words, print true if s can be segmented into a space-separated sequence of one or more dictionary words, otherwise false.',
'1 <= s.length <= 300 | 1 <= k <= 1000.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        int k = sc.nextInt();
        Set<String> dict = new HashSet<>();
        for (int i = 0; i < k; i++) dict.add(sc.next());
        boolean[] dp = new boolean[s.length() + 1];
        dp[0] = true;
        for (int i = 1; i <= s.length(); i++) {
            for (int j = 0; j < i; j++) {
                if (dp[j] && dict.contains(s.substring(j, i))) { dp[i] = true; break; }
            }
        }
        System.out.println(dp[s.length()]);
    }
}',
'const fs = require("fs");
const p = fs.readFileSync(0, "utf8").trim().split(/\s+/);
const s = p[0], k = Number(p[1]), dict = new Set(p.slice(2, 2 + k));
const dp = Array(s.length + 1).fill(false);
dp[0] = true;
for (let i = 1; i <= s.length; i++) for (let j = 0; j < i; j++) if (dp[j] && dict.has(s.slice(j, i))) { dp[i] = true; break; }
console.log(dp[s.length]);',
'import sys
p = sys.stdin.read().split()
s, k = p[0], int(p[1])
d = set(p[2:2+k])
dp = [False] * (len(s) + 1)
dp[0] = True
for i in range(1, len(s) + 1):
    dp[i] = any(dp[j] and s[j:i] in d for j in range(i))
print("true" if dp[len(s)] else "false")'
WHERE NOT EXISTS (SELECT 1 FROM problems WHERE id = 20);

-- Test cases 31..60 for problems 11..20
INSERT INTO test_cases (id, problem_id, input_data, expected_output, is_sample)
SELECT * FROM (VALUES
(31, 11, 'abcabcbb', '3', TRUE),
(32, 11, 'bbbbb', '1', TRUE),
(33, 11, 'pwwkew', '3', FALSE),
(34, 12, '4
1 2 3 1', '4', TRUE),
(35, 12, '5
2 7 9 3 1', '12', TRUE),
(36, 12, '4
2 1 1 2', '4', FALSE),
(37, 13, '4 5
11110
11010
11000
00000', '1', TRUE),
(38, 13, '4 5
11000
11000
00100
00011', '3', TRUE),
(39, 13, '2 2
00
00', '0', FALSE),
(40, 14, '9
1 8 6 2 5 4 8 3 7', '49', TRUE),
(41, 14, '2
1 1', '1', TRUE),
(42, 14, '5
4 3 2 1 4', '16', FALSE),
(43, 15, '6
eat tea tan ate nat bat', '3', TRUE),
(44, 15, '1
a', '1', TRUE),
(45, 15, '4
ab ba cd dc', '2', FALSE),
(46, 16, '4
1 3 2 6 8 10 15 18', '3', TRUE),
(47, 16, '2
1 4 4 5', '1', TRUE),
(48, 16, '3
1 10 2 3 4 5', '1', FALSE),
(49, 17, '6
3 2 1 5 6 4
2', '5', TRUE),
(50, 17, '9
3 2 3 1 2 4 5 5 6
4', '4', TRUE),
(51, 17, '3
10 20 30
1', '30', FALSE),
(52, 18, '12
0 1 0 2 1 0 1 3 2 1 2 1', '6', TRUE),
(53, 18, '6
4 2 0 3 2 5', '9', TRUE),
(54, 18, '3
3 0 3', '3', FALSE),
(55, 19, 'horse
ros', '3', TRUE),
(56, 19, 'intention
execution', '5', TRUE),
(57, 19, 'abc
abc', '0', FALSE),
(58, 20, 'leetcode
2 leet code', 'true', TRUE),
(59, 20, 'catsandog
5 cats dog sand and cat', 'false', TRUE),
(60, 20, 'applepenapple
2 apple pen', 'true', FALSE)
) AS tc(id, problem_id, input_data, expected_output, is_sample)
WHERE NOT EXISTS (SELECT 1 FROM test_cases WHERE id = 31);
