INSERT INTO users (id, username, email, password_hash, role, elo_rating, xp, solved_count, wins)
VALUES
(101, 'arjun_dsa', 'arjun@algocraft.dev', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'USER', 1480, 1250, 18, 7),
(102, 'priya_codes', 'priya@algocraft.dev', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'USER', 1395, 980, 14, 5),
(103, 'rohit_java', 'rohit@algocraft.dev', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'USER', 1310, 740, 11, 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO problems (id, slug, title, difficulty, category, description, constraints_text, starter_java, starter_js, starter_python)
VALUES
(1, 'two-sum', 'Two Sum', 'EASY', 'Arrays & Hashing',
'Given an integer n, an array of n integers, and a target integer, print the 0-based indices of the two numbers that add up to target (space-separated). Input: line 1 = n, line 2 = n space-separated integers, line 3 = target.',
'2 <= n <= 10^4 | -10^9 <= nums[i], target <= 10^9 | Exactly one valid solution exists.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int need = target - nums[i];
            if (map.containsKey(need)) {
                System.out.println(map.get(need) + " " + i);
                return;
            }
            map.put(nums[i], i);
        }
    }
}',
'const fs = require("fs");
const tokens = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const n = tokens[0];
const nums = tokens.slice(1, 1 + n);
const target = tokens[1 + n];
const map = new Map();
for (let i = 0; i < n; i++) {
  const need = target - nums[i];
  if (map.has(need)) {
    console.log(map.get(need) + " " + i);
    break;
  }
  map.set(nums[i], i);
}',
'import sys
tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
nums = tokens[1:1+n]
target = tokens[1+n]
seen = {}
for i, val in enumerate(nums):
    need = target - val
    if need in seen:
        print(seen[need], i)
        break
    seen[val] = i'),

(2, 'valid-parentheses', 'Valid Parentheses', 'EASY', 'Stack',
'Given a string containing just the characters (, ), {, }, [ and ], print true if the input string is valid, or false otherwise.',
'1 <= s.length <= 10^4 | s consists of parentheses only.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine().trim() : "";
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == ''('') st.push('')'');
            else if (c == ''{'') st.push(''}'');
            else if (c == ''['') st.push('']'');
            else if (st.isEmpty() || st.pop() != c) {
                System.out.println("false");
                return;
            }
        }
        System.out.println(st.isEmpty() ? "true" : "false");
    }
}',
'const fs = require("fs");
const s = fs.readFileSync(0, "utf8").trim();
const stack = [];
const pairs = { "(": ")", "{": "}", "[": "]" };
let ok = true;
for (const c of s) {
  if (pairs[c]) stack.push(pairs[c]);
  else if (stack.pop() !== c) { ok = false; break; }
}
console.log(ok && stack.length === 0 ? "true" : "false");',
'import sys
s = sys.stdin.read().strip()
st = []
pairs = {"(": ")", "{": "}", "[": "]"}
ok = True
for c in s:
    if c in pairs:
        st.append(pairs[c])
    elif not st or st.pop() != c:
        ok = False
        break
print("true" if ok and not st else "false")'),

(3, 'maximum-subarray', 'Maximum Subarray (Kadane)', 'MEDIUM', 'Dynamic Programming',
'Given n and an integer array of length n, find the contiguous subarray with the largest sum and print its sum. Line 1 = n, Line 2 = n integers.',
'1 <= n <= 10^5 | -10^4 <= nums[i] <= 10^4',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long best = Long.MIN_VALUE, cur = 0;
        for (int i = 0; i < n; i++) {
            long x = sc.nextLong();
            cur = Math.max(x, cur + x);
            best = Math.max(best, cur);
        }
        System.out.println(best);
    }
}',
'const fs = require("fs");
const tokens = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const n = tokens[0];
let best = -Infinity, cur = 0;
for (let i = 1; i <= n; i++) {
  cur = Math.max(tokens[i], cur + tokens[i]);
  best = Math.max(best, cur);
}
console.log(best);',
'import sys
tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
best = -10**18
cur = 0
for x in tokens[1:1+n]:
    cur = max(x, cur + x)
    best = max(best, cur)
print(best)'),

(4, 'best-time-stock', 'Best Time to Buy and Sell Stock', 'EASY', 'Sliding Window',
'Given n days and prices[0..n-1], print the maximum profit you can achieve from one buy and one sell. If no profit is possible, print 0.',
'1 <= n <= 10^5 | 0 <= prices[i] <= 10^4',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int minPrice = Integer.MAX_VALUE, maxProfit = 0;
        for (int i = 0; i < n; i++) {
            int p = sc.nextInt();
            minPrice = Math.min(minPrice, p);
            maxProfit = Math.max(maxProfit, p - minPrice);
        }
        System.out.println(maxProfit);
    }
}',
'const fs = require("fs");
const tokens = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const n = tokens[0];
let minP = Infinity, maxP = 0;
for (let i = 1; i <= n; i++) {
  minP = Math.min(minP, tokens[i]);
  maxP = Math.max(maxP, tokens[i] - minP);
}
console.log(maxP);',
'import sys
tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
min_p = 10**18
max_p = 0
for p in tokens[1:1+n]:
    min_p = min(min_p, p)
    max_p = max(max_p, p - min_p)
print(max_p)'),

(5, 'contains-duplicate', 'Contains Duplicate', 'EASY', 'Arrays & Hashing',
'Given n and an integer array nums of length n, print true if any value appears at least twice in the array, and false if every element is distinct.',
'1 <= n <= 10^5 | -10^9 <= nums[i] <= 10^9',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        Set<Integer> seen = new HashSet<>();
        for (int i = 0; i < n; i++) {
            if (!seen.add(sc.nextInt())) {
                System.out.println("true");
                return;
            }
        }
        System.out.println("false");
    }
}',
'const fs = require("fs");
const tokens = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const n = tokens[0];
const seen = new Set();
let dup = false;
for (let i = 1; i <= n; i++) {
  if (seen.has(tokens[i])) { dup = true; break; }
  seen.add(tokens[i]);
}
console.log(dup ? "true" : "false");',
'import sys
tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
nums = tokens[1:1+n]
print("true" if len(set(nums)) < len(nums) else "false")'),

(6, 'valid-anagram', 'Valid Anagram', 'EASY', 'Arrays & Hashing',
'Given two lowercase strings s and t on separate lines, print true if t is an anagram of s, and false otherwise.',
'1 <= s.length, t.length <= 5 * 10^4 | lowercase English letters',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().trim();
        String t = sc.nextLine().trim();
        if (s.length() != t.length()) { System.out.println("false"); return; }
        int[] freq = new int[26];
        for (int i = 0; i < s.length(); i++) {
            freq[s.charAt(i) - ''a'']++;
            freq[t.charAt(i) - ''a'']--;
        }
        for (int f : freq) if (f != 0) { System.out.println("false"); return; }
        System.out.println("true");
    }
}',
'const fs = require("fs");
const [s = "", t = ""] = fs.readFileSync(0, "utf8").trim().split(/\r?\n/);
const norm = (str) => str.split("").sort().join("");
console.log(norm(s) === norm(t) ? "true" : "false");',
'import sys
lines = sys.stdin.read().splitlines()
s, t = lines[0].strip(), lines[1].strip()
print("true" if sorted(s) == sorted(t) else "false")'),

(7, 'binary-search', 'Binary Search', 'EASY', 'Binary Search',
'Given n, a sorted ascending array of n integers, and a target integer, print its 0-based index if found, otherwise print -1.',
'1 <= n <= 10^4 | All integers in nums are unique and sorted ascending.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();
        int l = 0, r = n - 1;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] == target) { System.out.println(mid); return; }
            if (nums[mid] < target) l = mid + 1;
            else r = mid - 1;
        }
        System.out.println(-1);
    }
}',
'const fs = require("fs");
const tokens = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const n = tokens[0];
const nums = tokens.slice(1, 1 + n);
const target = tokens[1 + n];
let l = 0, r = n - 1, ans = -1;
while (l <= r) {
  const mid = (l + r) >> 1;
  if (nums[mid] === target) { ans = mid; break; }
  if (nums[mid] < target) l = mid + 1;
  else r = mid - 1;
}
console.log(ans);',
'import sys
tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
nums = tokens[1:1+n]
target = tokens[1+n]
l, r, ans = 0, n - 1, -1
while l <= r:
    mid = (l + r) // 2
    if nums[mid] == target:
        ans = mid
        break
    elif nums[mid] < target:
        l = mid + 1
    else:
        r = mid - 1
print(ans)'),

(8, 'climbing-stairs', 'Climbing Stairs', 'EASY', 'Dynamic Programming',
'You are climbing a staircase that takes n steps to reach the top. Each time you can climb 1 or 2 steps. Print how many distinct ways you can climb to the top.',
'1 <= n <= 45',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        if (n <= 2) { System.out.println(n); return; }
        int a = 1, b = 2;
        for (int i = 3; i <= n; i++) {
            int c = a + b;
            a = b;
            b = c;
        }
        System.out.println(b);
    }
}',
'const fs = require("fs");
const n = Number(fs.readFileSync(0, "utf8").trim());
let a = 1, b = 2;
if (n <= 2) console.log(n);
else {
  for (let i = 3; i <= n; i++) [a, b] = [b, a + b];
  console.log(b);
}',
'import sys
n = int(sys.stdin.read().strip())
if n <= 2:
    print(n)
else:
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    print(b)'),

(9, 'product-except-self', 'Product of Array Except Self', 'MEDIUM', 'Arrays & Hashing',
'Given n and an integer array nums of length n, print n space-separated integers where answer[i] equals the product of all elements except nums[i] (without division).',
'2 <= n <= 10^5 | Product fits in 32-bit signed integer.',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int[] res = new int[n];
        int pref = 1;
        for (int i = 0; i < n; i++) { res[i] = pref; pref *= nums[i]; }
        int suff = 1;
        for (int i = n - 1; i >= 0; i--) { res[i] *= suff; suff *= nums[i]; }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(" ");
            sb.append(res[i]);
        }
        System.out.println(sb);
    }
}',
'const fs = require("fs");
const tokens = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const n = tokens[0];
const nums = tokens.slice(1, 1 + n);
const res = Array(n).fill(1);
let pref = 1;
for (let i = 0; i < n; i++) { res[i] = pref; pref *= nums[i]; }
let suff = 1;
for (let i = n - 1; i >= 0; i--) { res[i] *= suff; suff *= nums[i]; }
console.log(res.join(" "));',
'import sys
tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
nums = tokens[1:1+n]
res = [1] * n
pref = 1
for i in range(n):
    res[i] = pref
    pref *= nums[i]
suff = 1
for i in range(n - 1, -1, -1):
    res[i] *= suff
    suff *= nums[i]
print(*res)'),

(10, 'coin-change', 'Coin Change (Minimum Coins)', 'HARD', 'Dynamic Programming',
'Given number of coin types n, n coin denominations, and target amount, print the fewest number of coins needed to make up that amount, or -1 if impossible.',
'1 <= n <= 12 | 0 <= amount <= 10^4',
'import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] coins = new int[n];
        for (int i = 0; i < n; i++) coins[i] = sc.nextInt();
        int amount = sc.nextInt();
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++) {
            for (int c : coins) {
                if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);
            }
        }
        System.out.println(dp[amount] > amount ? -1 : dp[amount]);
    }
}',
'const fs = require("fs");
const tokens = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const n = tokens[0];
const coins = tokens.slice(1, 1 + n);
const amount = tokens[1 + n];
const dp = Array(amount + 1).fill(amount + 1);
dp[0] = 0;
for (let a = 1; a <= amount; a++) {
  for (const c of coins) if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);
}
console.log(dp[amount] > amount ? -1 : dp[amount]);',
'import sys
tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
coins = tokens[1:1+n]
amount = tokens[1+n]
dp = [amount + 1] * (amount + 1)
dp[0] = 0
for a in range(1, amount + 1):
    for c in coins:
        if c <= a:
            dp[a] = min(dp[a], 1 + dp[a - c])
print(-1 if dp[amount] > amount else dp[amount])')
ON CONFLICT (id) DO NOTHING;

INSERT INTO test_cases (id, problem_id, input_data, expected_output, is_sample)
VALUES
(1, 1, '4
2 7 11 15
9', '0 1', TRUE),
(2, 1, '3
3 2 4
6', '1 2', TRUE),
(3, 1, '2
3 3
6', '0 1', FALSE),

(4, 2, '()[]{}', 'true', TRUE),
(5, 2, '(]', 'false', TRUE),
(6, 2, '([{}])', 'true', FALSE),

(7, 3, '9
-2 1 -3 4 -1 2 1 -5 4', '6', TRUE),
(8, 3, '5
5 4 -1 7 8', '23', TRUE),
(9, 3, '1
-3', '-3', FALSE),

(10, 4, '6
7 1 5 3 6 4', '5', TRUE),
(11, 4, '5
7 6 4 3 1', '0', TRUE),
(12, 4, '3
2 4 10', '8', FALSE),

(13, 5, '4
1 2 3 1', 'true', TRUE),
(14, 5, '4
1 2 3 4', 'false', TRUE),
(15, 5, '5
9 8 7 6 9', 'true', FALSE),

(16, 6, 'anagram
nagaram', 'true', TRUE),
(17, 6, 'rat
car', 'false', TRUE),
(18, 6, 'listen
silent', 'true', FALSE),

(19, 7, '6
-1 0 3 5 9 12
9', '4', TRUE),
(20, 7, '6
-1 0 3 5 9 12
2', '-1', TRUE),
(21, 7, '3
1 5 10
1', '0', FALSE),

(22, 8, '2', '2', TRUE),
(23, 8, '3', '3', TRUE),
(24, 8, '5', '8', FALSE),

(25, 9, '4
1 2 3 4', '24 12 8 6', TRUE),
(26, 9, '5
-1 1 0 -3 3', '0 0 9 0 0', TRUE),
(27, 9, '2
3 5', '5 3', FALSE),

(28, 10, '3
1 2 5
11', '3', TRUE),
(29, 10, '1
2
3', '-1', TRUE),
(30, 10, '3
2 5 10
27', '4', FALSE)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE users ALTER COLUMN id RESTART WITH 200;
ALTER TABLE problems ALTER COLUMN id RESTART WITH 50;
ALTER TABLE test_cases ALTER COLUMN id RESTART WITH 100;
