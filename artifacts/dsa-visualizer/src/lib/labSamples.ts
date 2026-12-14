/**
 * Built-in samples for the empirical Complexity Lab. Each sample ships the
 * same algorithm in Python and Java, in brute-force and optimal variants,
 * plus a deterministic worst-case input generator per size n.
 */
import type { TraceLanguage } from "./traceTypes";

export type LabMode = "brute" | "optimal";
export type LabTheory = "logn" | "n" | "nlogn" | "n2" | "2n";

export interface LabVariant {
  fn: string;
  code: string;
}

export interface LabSample {
  id: string;
  title: string;
  blurb: string;
  sizes: number[];
  argsFor: (n: number) => unknown;
  theory: Record<LabMode, LabTheory>;
  variants: Record<LabMode, Record<TraceLanguage, LabVariant>>;
}

export const THEORY_VALUE: Record<LabTheory, (n: number) => number> = {
  logn: (n) => Math.log2(Math.max(2, n)),
  n: (n) => n,
  nlogn: (n) => n * Math.log2(Math.max(2, n)),
  n2: (n) => n * n,
  "2n": (n) => 2 ** n,
};

export const THEORY_LABEL: Record<LabTheory, string> = {
  logn: "O(log n)",
  n: "O(n)",
  nlogn: "O(n log n)",
  n2: "O(n²)",
  "2n": "O(2ⁿ)",
};

const PY_TWO_SUM_BRUTE = `def twoSum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return [-1, -1]`;

const PY_TWO_SUM_OPTIMAL = `def twoSum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return [-1, -1]`;

const JAVA_TWO_SUM_BRUTE = `public class Solution {
    public int[] twoSum(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {
                if (nums[i] + nums[j] == target) {
                    return new int[]{i, j};
                }
            }
        }
        return new int[]{-1, -1};
    }
}`;

const JAVA_TWO_SUM_OPTIMAL = `import java.util.*;

public class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (seen.containsKey(complement)) {
                return new int[]{seen.get(complement), i};
            }
            seen.put(nums[i], i);
        }
        return new int[]{-1, -1};
    }
}`;

const PY_BUBBLE = `def bubbleSort(arr):
    a = list(arr)
    n = len(a)
    for i in range(n):
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                tmp = a[j]
                a[j] = a[j + 1]
                a[j + 1] = tmp
    return a`;

const PY_MERGE = `def mergeSort(arr):
    if len(arr) <= 1:
        return list(arr)
    mid = len(arr) // 2
    left = mergeSort(arr[:mid])
    right = mergeSort(arr[mid:])
    out = []
    i = 0
    j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out`;

const JAVA_BUBBLE = `public class Solution {
    public int[] bubbleSort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n - 1 - i; j++) {
                if (arr[j] > arr[j + 1]) {
                    int tmp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = tmp;
                }
            }
        }
        return arr;
    }
}`;

const JAVA_MERGE = `public class Solution {
    public int[] mergeSort(int[] arr) {
        if (arr.length <= 1) {
            return arr;
        }
        int mid = arr.length / 2;
        int[] left = copyRange(arr, 0, mid);
        int[] right = copyRange(arr, mid, arr.length);
        return merge(mergeSort(left), mergeSort(right));
    }

    private int[] copyRange(int[] a, int from, int to) {
        int[] r = new int[to - from];
        for (int i = from; i < to; i++) {
            r[i - from] = a[i];
        }
        return r;
    }

    private int[] merge(int[] a, int[] b) {
        int[] out = new int[a.length + b.length];
        int i = 0;
        int j = 0;
        int k = 0;
        while (i < a.length && j < b.length) {
            if (a[i] <= b[j]) {
                out[k] = a[i];
                i = i + 1;
            } else {
                out[k] = b[j];
                j = j + 1;
            }
            k = k + 1;
        }
        while (i < a.length) {
            out[k] = a[i];
            i = i + 1;
            k = k + 1;
        }
        while (j < b.length) {
            out[k] = b[j];
            j = j + 1;
            k = k + 1;
        }
        return out;
    }
}`;

const PY_BINARY = `def binarySearch(arr, target):
    lo = 0
    hi = len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`;

const JAVA_BINARY = `public class Solution {
    public int binarySearch(int[] arr, int target) {
        int lo = 0;
        int hi = arr.length - 1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (arr[mid] == target) {
                return mid;
            }
            if (arr[mid] < target) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        return -1;
    }
}`;

const PY_FIB_NAIVE = `def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)`;

const PY_FIB_ITER = `def fib(n):
    a = 0
    b = 1
    for _ in range(n):
        a, b = b, a + b
    return a`;

const JAVA_FIB_NAIVE = `public class Solution {
    public int fib(int n) {
        if (n <= 1) {
            return n;
        }
        return fib(n - 1) + fib(n - 2);
    }
}`;

const JAVA_FIB_ITER = `public class Solution {
    public int fib(int n) {
        int a = 0;
        int b = 1;
        for (int i = 0; i < n; i++) {
            int next = a + b;
            a = b;
            b = next;
        }
        return a;
    }
}`;

export const LAB_SAMPLES: LabSample[] = [
  {
    id: "two-sum",
    title: "Two Sum",
    blurb: "Find two indices whose values add up to target (worst case: the pair is at the end).",
    sizes: [10, 25, 50, 100, 200],
    argsFor: (n) => {
      const nums = Array.from({ length: n }, (_, i) => 4 * i + 3);
      return { nums, target: nums[0] + nums[n - 1] };
    },
    theory: { brute: "n2", optimal: "n" },
    variants: {
      brute: {
        python: { fn: "twoSum", code: PY_TWO_SUM_BRUTE },
        java: { fn: "twoSum", code: JAVA_TWO_SUM_BRUTE },
      },
      optimal: {
        python: { fn: "twoSum", code: PY_TWO_SUM_OPTIMAL },
        java: { fn: "twoSum", code: JAVA_TWO_SUM_OPTIMAL },
      },
    },
  },
  {
    id: "sort",
    title: "Sorting (bubble vs merge)",
    blurb: "Sort a reverse-sorted array — the worst case for bubble sort.",
    sizes: [10, 25, 50, 100, 200],
    argsFor: (n) => ({ arr: Array.from({ length: n }, (_, i) => n - i) }),
    theory: { brute: "n2", optimal: "nlogn" },
    variants: {
      brute: {
        python: { fn: "bubbleSort", code: PY_BUBBLE },
        java: { fn: "bubbleSort", code: JAVA_BUBBLE },
      },
      optimal: {
        python: { fn: "mergeSort", code: PY_MERGE },
        java: { fn: "mergeSort", code: JAVA_MERGE },
      },
    },
  },
  {
    id: "binary-search",
    title: "Binary Search",
    blurb: "Search a sorted array for its last element.",
    sizes: [100, 1000, 10000, 100000],
    argsFor: (n) => {
      const arr = Array.from({ length: n }, (_, i) => i * 2);
      return { arr, target: arr[n - 1] };
    },
    theory: { brute: "logn", optimal: "logn" },
    variants: {
      brute: {
        python: { fn: "binarySearch", code: PY_BINARY },
        java: { fn: "binarySearch", code: JAVA_BINARY },
      },
      optimal: {
        python: { fn: "binarySearch", code: PY_BINARY },
        java: { fn: "binarySearch", code: JAVA_BINARY },
      },
    },
  },
  {
    id: "fib",
    title: "Fibonacci",
    blurb: "Naive recursion recomputes subproblems exponentially; iteration is linear. (Sizes kept small for the naive variant.)",
    sizes: [10, 15, 20, 24],
    argsFor: (n) => ({ n }),
    theory: { brute: "2n", optimal: "n" },
    variants: {
      brute: {
        python: { fn: "fib", code: PY_FIB_NAIVE },
        java: { fn: "fib", code: JAVA_FIB_NAIVE },
      },
      optimal: {
        python: { fn: "fib", code: PY_FIB_ITER },
        java: { fn: "fib", code: JAVA_FIB_ITER },
      },
    },
  },
];
