/**
 * Curated Java solutions for Striver A2Z sheet questions, keyed by the
 * generated question id (see striverSheet.ts / gen-striver-sheet.mjs).
 * Questions without an entry here show the repo's reference C++ solution
 * on their solution page instead.
 */
export const STRIVER_JAVA_SOLUTIONS: Record<string, string> = {
  /* ── Step 1: Learn the basics ─────────────────────────────────────────── */
  "s1-frequency": `import java.util.*;

public class Solution {
    public static Map<Integer, Integer> countFrequency(int[] arr) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : arr) {
            freq.put(x, freq.getOrDefault(x, 0) + 1);
        }
        return freq;
    }
}`,
  "s1-highest_occuring_elem": `import java.util.*;

public class Solution {
    public static int highestOccurringElement(int[] arr) {
        Map<Integer, Integer> freq = new HashMap<>();
        int best = arr[0], bestCount = 0;
        for (int x : arr) {
            int c = freq.getOrDefault(x, 0) + 1;
            freq.put(x, c);
            if (c > bestCount) {
                bestCount = c;
                best = x;
            }
        }
        return best;
    }
}`,
  "s1-map_frequency": `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        int[] arr = {1, 2, 2, 3, 1, 4, 2};
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : arr) {
            freq.put(x, freq.getOrDefault(x, 0) + 1);
        }
        for (Map.Entry<Integer, Integer> e : freq.entrySet()) {
            System.out.println(e.getKey() + " -> " + e.getValue());
        }
    }
}`,
  "s1-factorial": `public class Solution {
    public static long factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }
}`,
  "s1-print_1": `public class Solution {
    public static void print1ToN(int i, int n) {
        if (i > n) return;
        System.out.println(i);
        print1ToN(i + 1, n);
    }
}`,
  "s1-print_n_1": `public class Solution {
    public static void printNTo1(int n) {
        if (n < 1) return;
        System.out.println(n);
        printNTo1(n - 1);
    }
}`,
  "s1-reverse_arr": `public class Solution {
    public static void reverseArray(int[] arr) {
        int i = 0, j = arr.length - 1;
        while (i < j) {
            int tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
            i++;
            j--;
        }
    }
}`,
  "s1-subsequence": `import java.util.*;

public class Solution {
    public static void subsequences(int idx, int[] arr, List<Integer> cur, List<List<Integer>> out) {
        if (idx == arr.length) {
            out.add(new ArrayList<>(cur));
            return;
        }
        cur.add(arr[idx]);
        subsequences(idx + 1, arr, cur, out);
        cur.remove(cur.size() - 1);
        subsequences(idx + 1, arr, cur, out);
    }
}`,
  "s1-sum_n": `public class Solution {
    public static long sumN(int n) {
        if (n < 1) return 0;
        return n + sumN(n - 1);
    }
}`,
  "s1-amstrong": `public class Solution {
    public static boolean isArmstrong(int n) {
        int original = n, sum = 0;
        while (n > 0) {
            int digit = n % 10;
            sum += digit * digit * digit;
            n /= 10;
        }
        return sum == original;
    }
}`,
  "s1-count_digits": `public class Solution {
    public static int countDigits(int n) {
        if (n == 0) return 1;
        int count = 0;
        n = Math.abs(n);
        while (n > 0) {
            count++;
            n /= 10;
        }
        return count;
    }
}`,
  "s1-divisor": `import java.util.*;

public class Solution {
    public static List<Integer> allDivisors(int n) {
        List<Integer> result = new ArrayList<>();
        for (int i = 1; i * i <= n; i++) {
            if (n % i == 0) {
                result.add(i);
                if (i != n / i) result.add(n / i);
            }
        }
        Collections.sort(result);
        return result;
    }
}`,
  "s1-fibonacci": `public class Solution {
    public static int fibonacci(int n) {
        if (n <= 1) return n;
        int a = 0, b = 1;
        for (int i = 2; i <= n; i++) {
            int c = a + b;
            a = b;
            b = c;
        }
        return b;
    }
}`,
  "s1-gcd": `public class Solution {
    public static int gcd(int a, int b) {
        while (b != 0) {
            int r = a % b;
            a = b;
            b = r;
        }
        return a;
    }
}`,
  "s1-palindrome": `public class Solution {
    public static boolean isPalindromeNumber(int n) {
        int original = n, rev = 0;
        while (n > 0) {
            rev = rev * 10 + n % 10;
            n /= 10;
        }
        return rev == original;
    }
}`,
  "s1-prime": `public class Solution {
    public static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int i = 2; i * i <= n; i++) {
            if (n % i == 0) return false;
        }
        return true;
    }
}`,
  "s1-reverse_int": `public class Solution {
    public static int reverseNumber(int x) {
        long rev = 0;
        while (x != 0) {
            rev = rev * 10 + x % 10;
            x /= 10;
            if (rev > Integer.MAX_VALUE || rev < Integer.MIN_VALUE) return 0;
        }
        return (int) rev;
    }
}`,
  "s1-string_palindrome": `public class Solution {
    public static boolean isPalindrome(String s) {
        int i = 0, j = s.length() - 1;
        while (i < j) {
            if (s.charAt(i) != s.charAt(j)) return false;
            i++;
            j--;
        }
        return true;
    }
}`,
  "s1-stl": `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>(Arrays.asList(3, 1, 2));
        Collections.sort(list);                       // [1, 2, 3]
        Map<String, Integer> map = new HashMap<>();
        map.put("a", 1);
        Set<Integer> set = new HashSet<>(list);
        PriorityQueue<Integer> pq = new PriorityQueue<>(list);
        Stack<Integer> st = new Stack<>();
        st.push(10);
        System.out.println(list + " " + map + " " + set + " " + pq.peek() + " " + st.pop());
    }
}`,
  "s1-complete_stl": `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        // Pair-like holder, sorting with comparator, overview of containers
        List<int[]> intervals = new ArrayList<>();
        intervals.add(new int[]{3, 4});
        intervals.add(new int[]{1, 2});
        intervals.sort((a, b) -> a[0] - b[0]);

        Deque<Integer> dq = new ArrayDeque<>();
        dq.offerFirst(1);
        dq.offerLast(2);

        Map<Integer, List<Integer>> grouped = new TreeMap<>();
        grouped.computeIfAbsent(1, k -> new ArrayList<>()).add(10);

        System.out.println(intervals.get(0)[0] + " " + dq + " " + grouped);
    }
}`,

  /* ── Step 2: Sorting techniques ───────────────────────────────────────── */
  "s2-selection_sort": `public class Solution {
    public static void selectionSort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            int minIdx = i;
            for (int j = i + 1; j < n; j++) {
                if (arr[j] < arr[minIdx]) minIdx = j;
            }
            int tmp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = tmp;
        }
    }
}`,
  "s2-bubble_sort": `public class Solution {
    public static void bubbleSort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            boolean swapped = false;
            for (int j = 0; j < n - 1 - i; j++) {
                if (arr[j] > arr[j + 1]) {
                    int tmp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = tmp;
                    swapped = true;
                }
            }
            if (!swapped) break;
        }
    }
}`,
  "s2-insertion_sort": `public class Solution {
    public static void insertionSort(int[] arr) {
        int n = arr.length;
        for (int i = 1; i < n; i++) {
            int key = arr[i];
            int j = i - 1;
            while (j >= 0 && arr[j] > key) {
                arr[j + 1] = arr[j];
                j--;
            }
            arr[j + 1] = key;
        }
    }
}`,
  "s2-merge_sort": `public class Solution {
    public static void mergeSort(int[] arr, int lo, int hi) {
        if (lo >= hi) return;
        int mid = (lo + hi) / 2;
        mergeSort(arr, lo, mid);
        mergeSort(arr, mid + 1, hi);
        merge(arr, lo, mid, hi);
    }

    private static void merge(int[] arr, int lo, int mid, int hi) {
        int[] tmp = new int[hi - lo + 1];
        int i = lo, j = mid + 1, k = 0;
        while (i <= mid && j <= hi) tmp[k++] = arr[i] <= arr[j] ? arr[i++] : arr[j++];
        while (i <= mid) tmp[k++] = arr[i++];
        while (j <= hi) tmp[k++] = arr[j++];
        System.arraycopy(tmp, 0, arr, lo, tmp.length);
    }
}`,
  "s2-quick_sort": `public class Solution {
    public static void quickSort(int[] arr, int lo, int hi) {
        if (lo < hi) {
            int p = partition(arr, lo, hi);
            quickSort(arr, lo, p - 1);
            quickSort(arr, p + 1, hi);
        }
    }

    private static int partition(int[] arr, int lo, int hi) {
        int pivot = arr[lo];
        int i = lo, j = hi;
        while (i < j) {
            while (i <= hi && arr[i] <= pivot) i++;
            while (j >= lo && arr[j] > pivot) j--;
            if (i < j) {
                int t = arr[i]; arr[i] = arr[j]; arr[j] = t;
            }
        }
        int t = arr[lo]; arr[lo] = arr[j]; arr[j] = t;
        return j;
    }
}`,

  /* ── Step 3: Arrays ───────────────────────────────────────────────────── */
  "s3-largest_elem_arr": `public class Solution {
    public static int largestElement(int[] arr) {
        int largest = arr[0];
        for (int x : arr) if (x > largest) largest = x;
        return largest;
    }
}`,
  "s3-second_largest_arr": `public class Solution {
    public static int secondLargest(int[] arr) {
        int first = Integer.MIN_VALUE, second = Integer.MIN_VALUE;
        for (int x : arr) {
            if (x > first) {
                second = first;
                first = x;
            } else if (x > second && x != first) {
                second = x;
            }
        }
        return second;
    }
}`,
  "s3-linear_search": `public class Solution {
    public static int linearSearch(int[] arr, int target) {
        for (int i = 0; i < arr.length; i++) {
            if (arr[i] == target) return i;
        }
        return -1;
    }
}`,
  "s3-remove_duplicates_arr": `public class Solution {
    public static int removeDuplicates(int[] arr) {
        if (arr.length == 0) return 0;
        int i = 0;
        for (int j = 1; j < arr.length; j++) {
            if (arr[j] != arr[i]) arr[++i] = arr[j];
        }
        return i + 1;
    }
}`,
  "s3-rotate_arr": `public class Solution {
    public static void rotateByK(int[] arr, int k) {
        int n = arr.length;
        k %= n;
        reverse(arr, 0, n - 1);
        reverse(arr, 0, k - 1);
        reverse(arr, k, n - 1);
    }

    private static void reverse(int[] arr, int i, int j) {
        while (i < j) {
            int t = arr[i]; arr[i] = arr[j]; arr[j] = t;
            i++; j--;
        }
    }
}`,
  "s3-missing_number": `public class Solution {
    public static int missingNumber(int[] arr) {
        int n = arr.length;
        int expected = n * (n + 1) / 2;
        int actual = 0;
        for (int x : arr) actual += x;
        return expected - actual;
    }
}`,
  "s3-single_number": `public class Solution {
    public static int singleNumber(int[] arr) {
        int xor = 0;
        for (int x : arr) xor ^= x;
        return xor;
    }
}`,
  "s3-longest_subarr_sum_k": `import java.util.*;

public class Solution {
    public static int longestSubarrayWithSumK(int[] arr, long k) {
        Map<Long, Integer> firstSeen = new HashMap<>();
        long prefix = 0;
        int best = 0;
        firstSeen.put(0L, -1);
        for (int i = 0; i < arr.length; i++) {
            prefix += arr[i];
            if (firstSeen.containsKey(prefix - k)) {
                best = Math.max(best, i - firstSeen.get(prefix - k));
            }
            firstSeen.putIfAbsent(prefix, i);
        }
        return best;
    }
}`,
  "s3-max_count": `import java.util.*;

public class Solution {
    public static int mostFrequent(int[] arr) {
        Map<Integer, Integer> freq = new HashMap<>();
        int best = arr[0], bestCount = 0;
        for (int x : arr) {
            int c = freq.getOrDefault(x, 0) + 1;
            freq.put(x, c);
            if (c > bestCount) {
                bestCount = c;
                best = x;
            }
        }
        return best;
    }
}`,
  "s3-union_sorted_arr": `import java.util.*;

public class Solution {
    public static List<Integer> unionSorted(int[] a, int[] b) {
        List<Integer> result = new ArrayList<>();
        int i = 0, j = 0;
        while (i < a.length && j < b.length) {
            int v;
            if (a[i] < b[j]) v = a[i++];
            else if (b[j] < a[i]) v = b[j++];
            else {
                v = a[i];
                i++; j++;
            }
            if (result.isEmpty() || result.get(result.size() - 1) != v) result.add(v);
        }
        while (i < a.length) {
            if (result.get(result.size() - 1) != a[i]) result.add(a[i]);
            i++;
        }
        while (j < b.length) {
            if (result.get(result.size() - 1) != b[j]) result.add(b[j]);
            j++;
        }
        return result;
    }
}`,
  "s3-sorted_arr_rotated": `public class Solution {
    public static boolean checkRotatedSorted(int[] arr) {
        int drops = 0;
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] < arr[i - 1]) drops++;
        }
        if (arr.length > 0 && arr[0] < arr[arr.length - 1]) drops++;
        return drops <= 1;
    }
}`,
  "s3-two_sum_optimal": `import java.util.*;

public class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer partner = seen.get(target - nums[i]);
            if (partner != null) return new int[]{partner, i};
            seen.put(nums[i], i);
        }
        return new int[]{-1, -1};
    }
}`,
  "s3-stock_buy_sell": `public class Solution {
    public static int maxProfit(int[] prices) {
        int minSoFar = Integer.MAX_VALUE, best = 0;
        for (int p : prices) {
            minSoFar = Math.min(minSoFar, p);
            best = Math.max(best, p - minSoFar);
        }
        return best;
    }
}`,
  "s3-rearrange_array_elem": `public class Solution {
    public static int[] rearrangeBySign(int[] arr) {
        int n = arr.length;
        int[] result = new int[n];
        int pos = 0, neg = 1;
        for (int x : arr) {
            if (x >= 0) {
                result[pos] = x;
                pos += 2;
            } else {
                result[neg] = x;
                neg += 2;
            }
        }
        return result;
    }
}`,
  "s3-set_matrix_zero": `public class Solution {
    public static void setZeroes(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        boolean[] rows = new boolean[m];
        boolean[] cols = new boolean[n];
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (matrix[i][j] == 0) {
                    rows[i] = true;
                    cols[j] = true;
                }
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (rows[i] || cols[j]) matrix[i][j] = 0;
    }
}`,
  "s3-rotate_image": `public class Solution {
    public static void rotate(int[][] matrix) {
        int n = matrix.length;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) {
                int t = matrix[i][j];
                matrix[i][j] = matrix[j][i];
                matrix[j][i] = t;
            }
        for (int i = 0; i < n; i++) {
            for (int j = 0, k = n - 1; j < k; j++, k--) {
                int t = matrix[i][j];
                matrix[i][j] = matrix[i][k];
                matrix[i][k] = t;
            }
        }
    }
}`,
  "s3-print_matrix_spiral_order": `import java.util.*;

public class Solution {
    public static List<Integer> spiralOrder(int[][] matrix) {
        List<Integer> result = new ArrayList<>();
        int top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int j = left; j <= right; j++) result.add(matrix[top][j]);
            top++;
            for (int i = top; i <= bottom; i++) result.add(matrix[i][right]);
            right--;
            if (top <= bottom)
                for (int j = right; j >= left; j--) result.add(matrix[bottom][j]);
            bottom--;
            if (left <= right)
                for (int i = bottom; i >= top; i--) result.add(matrix[i][left]);
            left++;
        }
        return result;
    }
}`,
  "s3-max_subarray_sum": `public class Solution {
    public static int maxSubArraySum(int[] arr) {
        int best = arr[0], cur = arr[0];
        for (int i = 1; i < arr.length; i++) {
            cur = Math.max(arr[i], cur + arr[i]);
            best = Math.max(best, cur);
        }
        return best;
    }
}`,
  "s3-max_subarray_sum_index": `public class Solution {
    public static int[] maxSubArrayIndices(int[] arr) {
        int best = arr[0], cur = arr[0], start = 0, bestStart = 0, bestEnd = 0;
        for (int i = 1; i < arr.length; i++) {
            if (cur < 0) {
                cur = arr[i];
                start = i;
            } else {
                cur += arr[i];
            }
            if (cur > best) {
                best = cur;
                bestStart = start;
                bestEnd = i;
            }
        }
        return new int[]{bestStart, bestEnd};
    }
}`,
  "s3-next_permutation": `public class Solution {
    public static void nextPermutation(int[] arr) {
        int n = arr.length, pivot = -1;
        for (int i = n - 2; i >= 0; i--) {
            if (arr[i] < arr[i + 1]) {
                pivot = i;
                break;
            }
        }
        if (pivot == -1) {
            reverse(arr, 0, n - 1);
            return;
        }
        for (int j = n - 1; j > pivot; j--) {
            if (arr[j] > arr[pivot]) {
                int t = arr[pivot]; arr[pivot] = arr[j]; arr[j] = t;
                break;
            }
        }
        reverse(arr, pivot + 1, n - 1);
    }

    private static void reverse(int[] arr, int i, int j) {
        while (i < j) {
            int t = arr[i]; arr[i] = arr[j]; arr[j] = t;
            i++; j--;
        }
    }
}`,
  "s3-majority_element": `public class Solution {
    public int majorityElement(int[] nums) {
        int candidate = nums[0], count = 1;
        for (int i = 1; i < nums.length; i++) {
            if (count == 0) candidate = nums[i];
            if (nums[i] == candidate) count++;
            else count--;
        }
        return candidate;
    }
}`,
  "s3-longest_consecutive_seq": `import java.util.*;

public class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int x : nums) set.add(x);
        int best = 0;
        for (int x : nums) {
            if (!set.contains(x - 1)) {
                int cur = x, len = 1;
                while (set.contains(cur + 1)) {
                    cur++;
                    len++;
                }
                best = Math.max(best, len);
            }
        }
        return best;
    }
}`,
  "s3-leader_in_arr": `import java.util.*;

public class Solution {
    public static List<Integer> leaders(int[] arr) {
        List<Integer> result = new ArrayList<>();
        int maxRight = Integer.MIN_VALUE;
        for (int i = arr.length - 1; i >= 0; i--) {
            if (arr[i] > maxRight) {
                result.add(arr[i]);
                maxRight = arr[i];
            }
        }
        Collections.reverse(result);
        return result;
    }
}`,
  "s3-subarray_sum_equals_k": `import java.util.*;

public class Solution {
    public static int subarraySumEqualsK(int[] arr, int k) {
        Map<Integer, Integer> seen = new HashMap<>();
        seen.put(0, 1);
        int prefix = 0, count = 0;
        for (int x : arr) {
            prefix += x;
            count += seen.getOrDefault(prefix - k, 0);
            seen.put(prefix, seen.getOrDefault(prefix, 0) + 1);
        }
        return count;
    }
}`,
  "s3-merge_intervals": `import java.util.*;

public class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
        List<int[]> merged = new ArrayList<>();
        for (int[] in : intervals) {
            if (merged.isEmpty() || in[0] > merged.get(merged.size() - 1)[1]) {
                merged.add(in);
            } else {
                int[] last = merged.get(merged.size() - 1);
                last[1] = Math.max(last[1], in[1]);
            }
        }
        return merged.toArray(new int[0][]);
    }
}`,
  "s3-merge_sorted_array": `public class Solution {
    public static void mergeSortedArrays(int[] a, int m, int[] b, int n) {
        int i = m - 1, j = n - 1, k = m + n - 1;
        while (j >= 0) {
            if (i >= 0 && a[i] > b[j]) a[k--] = a[i--];
            else a[k--] = b[j--];
        }
    }
}`,
  "s3-pascals_traingle": `import java.util.*;

public class Solution {
    public List<List<Integer>> generate(int numRows) {
        List<List<Integer>> triangle = new ArrayList<>();
        for (int row = 0; row < numRows; row++) {
            List<Integer> cur = new ArrayList<>();
            for (int col = 0; col <= row; col++) {
                if (col == 0 || col == row) cur.add(1);
                else cur.add(triangle.get(row - 1).get(col - 1) + triangle.get(row - 1).get(col));
            }
            triangle.add(cur);
        }
        return triangle;
    }
}`,
  "s3-3_sum": `import java.util.*;

public class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> result = new ArrayList<>();
        for (int i = 0; i < nums.length - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            int lo = i + 1, hi = nums.length - 1;
            while (lo < hi) {
                int sum = nums[i] + nums[lo] + nums[hi];
                if (sum < 0) lo++;
                else if (sum > 0) hi--;
                else {
                    result.add(Arrays.asList(nums[i], nums[lo], nums[hi]));
                    lo++; hi--;
                    while (lo < hi && nums[lo] == nums[lo - 1]) lo++;
                    while (lo < hi && nums[hi] == nums[hi + 1]) hi--;
                }
            }
        }
        return result;
    }
}`,
  "s3-4sum_optimal": `import java.util.*;

public class Solution {
    public List<List<Integer>> fourSum(int[] nums, int target) {
        Arrays.sort(nums);
        List<List<Integer>> result = new ArrayList<>();
        int n = nums.length;
        for (int i = 0; i < n - 3; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            for (int j = i + 1; j < n - 2; j++) {
                if (j > i + 1 && nums[j] == nums[j - 1]) continue;
                int lo = j + 1, hi = n - 1;
                while (lo < hi) {
                    long sum = (long) nums[i] + nums[j] + nums[lo] + nums[hi];
                    if (sum < target) lo++;
                    else if (sum > target) hi--;
                    else {
                        result.add(Arrays.asList(nums[i], nums[j], nums[lo], nums[hi]));
                        lo++; hi--;
                        while (lo < hi && nums[lo] == nums[lo - 1]) lo++;
                        while (lo < hi && nums[hi] == nums[hi + 1]) hi--;
                    }
                }
            }
        }
        return result;
    }
}`,
  "s3-4sum_brute_force": `import java.util.*;

public class Solution {
    public List<List<Integer>> fourSum(int[] nums, int target) {
        Set<List<Integer>> seen = new HashSet<>();
        int n = nums.length;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                for (int k = j + 1; k < n; k++)
                    for (int l = k + 1; l < n; l++)
                        if ((long) nums[i] + nums[j] + nums[k] + nums[l] == target) {
                            List<Integer> quad = Arrays.asList(nums[i], nums[j], nums[k], nums[l]);
                            Collections.sort(quad);
                            seen.add(quad);
                        }
        return new ArrayList<>(seen);
    }
}`,
  "s3-majority_elements_2": `import java.util.*;

public class Solution {
    public List<Integer> majorityElement(int[] nums) {
        int cand1 = 0, cand2 = 1, count1 = 0, count2 = 0;
        for (int x : nums) {
            if (x == cand1) count1++;
            else if (x == cand2) count2++;
            else if (count1 == 0) {
                cand1 = x;
                count1 = 1;
            } else if (count2 == 0) {
                cand2 = x;
                count2 = 1;
            } else {
                count1--;
                count2--;
            }
        }
        List<Integer> result = new ArrayList<>();
        int n = nums.length;
        for (int cand : new int[]{cand1, cand2}) {
            int freq = 0;
            for (int x : nums) if (x == cand) freq++;
            if (freq > n / 3 && !result.contains(cand)) result.add(cand);
        }
        return result;
    }
}`,
  "s3-maximum_product_subarray": `public class Solution {
    public int maxProduct(int[] nums) {
        int best = nums[0], curMax = nums[0], curMin = nums[0];
        for (int i = 1; i < nums.length; i++) {
            int x = nums[i];
            int high = Math.max(x, Math.max(curMax * x, curMin * x));
            int low = Math.min(x, Math.min(curMax * x, curMin * x));
            curMax = high;
            curMin = low;
            best = Math.max(best, curMax);
        }
        return best;
    }
}`,
  "s3-count_inversions_optimal": `public class Solution {
    public static long countInversions(int[] arr) {
        int[] tmp = new int[arr.length];
        return mergeCount(arr, tmp, 0, arr.length - 1);
    }

    private static long mergeCount(int[] arr, int[] tmp, int lo, int hi) {
        if (lo >= hi) return 0;
        int mid = (lo + hi) / 2;
        long count = mergeCount(arr, tmp, lo, mid) + mergeCount(arr, tmp, mid + 1, hi);
        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi) {
            if (arr[i] <= arr[j]) tmp[k++] = arr[i++];
            else {
                tmp[k++] = arr[j++];
                count += mid - i + 1;
            }
        }
        while (i <= mid) tmp[k++] = arr[i++];
        while (j <= hi) tmp[k++] = arr[j++];
        System.arraycopy(tmp, lo, arr, lo, hi - lo + 1);
        return count;
    }
}`,
  "s3-count_inversions": `public class Solution {
    public static long countInversions(int[] arr) {
        long count = 0;
        for (int i = 0; i < arr.length; i++)
            for (int j = i + 1; j < arr.length; j++)
                if (arr[i] > arr[j]) count++;
        return count;
    }
}`,
  "s3-largest_subarray_sum_0": `import java.util.*;

public class Solution {
    public static int longestZeroSumSubarray(int[] arr) {
        Map<Integer, Integer> firstSeen = new HashMap<>();
        int prefix = 0, best = 0;
        firstSeen.put(0, -1);
        for (int i = 0; i < arr.length; i++) {
            prefix += arr[i];
            if (firstSeen.containsKey(prefix)) {
                best = Math.max(best, i - firstSeen.get(prefix));
            } else {
                firstSeen.put(prefix, i);
            }
        }
        return best;
    }
}`,
  "s3-repeating_missing_numbers": `public class Solution {
    public static int[] findRepeatingAndMissing(int[] arr) {
        int xor = 0;
        for (int x : arr) xor ^= x;
        for (int i = 1; i <= arr.length; i++) xor ^= i;
        int bit = xor & -xor;
        int a = 0, b = 0;
        for (int x : arr) {
            if ((x & bit) != 0) a ^= x;
            else b ^= x;
        }
        for (int i = 1; i <= arr.length; i++) {
            if ((i & bit) != 0) a ^= i;
            else b ^= i;
        }
        for (int x : arr) if (x == a) return new int[]{a, b};
        return new int[]{b, a};
    }
}`,
  "s3-reverse_pairs": `public class Solution {
    public int reversePairs(int[] nums) {
        return mergeCount(nums, new int[nums.length], 0, nums.length - 1);
    }

    private int mergeCount(int[] arr, int[] tmp, int lo, int hi) {
        if (lo >= hi) return 0;
        int mid = (lo + hi) / 2;
        int count = mergeCount(arr, tmp, lo, mid) + mergeCount(arr, tmp, mid + 1, hi);
        int j = mid + 1;
        for (int i = lo; i <= mid; i++) {
            while (j <= hi && (long) arr[i] > 2L * arr[j]) j++;
            count += j - (mid + 1);
        }
        int i = lo, k = lo;
        j = mid + 1;
        while (i <= mid && j <= hi) tmp[k++] = arr[i] <= arr[j] ? arr[i++] : arr[j++];
        while (i <= mid) tmp[k++] = arr[i++];
        while (j <= hi) tmp[k++] = arr[j++];
        System.arraycopy(tmp, lo, arr, lo, hi - lo + 1);
        return count;
    }
}`,
  "s3-sub_array_xor_k_optimal": `import java.util.*;

public class Solution {
    public static int countSubarraysWithXorK(int[] arr, int k) {
        Map<Integer, Integer> seen = new HashMap<>();
        seen.put(0, 1);
        int prefix = 0, count = 0;
        for (int x : arr) {
            prefix ^= x;
            count += seen.getOrDefault(prefix ^ k, 0);
            seen.put(prefix, seen.getOrDefault(prefix, 0) + 1);
        }
        return count;
    }
}`,
  "s3-sub_array_xor_k": `public class Solution {
    public static int countSubarraysWithXorK(int[] arr, int k) {
        int count = 0;
        for (int i = 0; i < arr.length; i++) {
            int xor = 0;
            for (int j = i; j < arr.length; j++) {
                xor ^= arr[j];
                if (xor == k) count++;
            }
        }
        return count;
    }
}`,
  "s3-frequency_most_frequent_element": `import java.util.*;

public class Solution {
    public static int mostFrequent(int[] arr) {
        Map<Integer, Integer> freq = new HashMap<>();
        int best = arr[0], bestCount = 0;
        for (int x : arr) {
            int c = freq.getOrDefault(x, 0) + 1;
            freq.put(x, c);
            if (c > bestCount) {
                bestCount = c;
                best = x;
            }
        }
        return best;
    }
}`,

  /* ── Step 4: Binary search ────────────────────────────────────────────── */
  "s4-lower_bound": `public class Solution {
    public static int lowerBound(int[] arr, int x) {
        int lo = 0, hi = arr.length;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (arr[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }
}`,
  "s4-upper_bound": `public class Solution {
    public static int upperBound(int[] arr, int x) {
        int lo = 0, hi = arr.length;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (arr[mid] <= x) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }
}`,
  "s4-search_insert_position": `public class Solution {
    public static int searchInsert(int[] arr, int target) {
        int lo = 0, hi = arr.length - 1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return lo;
    }
}`,
  "s4-first_last_position": `public class Solution {
    public int[] searchRange(int[] nums, int target) {
        return new int[]{findBound(nums, target, true), findBound(nums, target, false)};
    }

    private int findBound(int[] nums, int target, boolean first) {
        int lo = 0, hi = nums.length - 1, ans = -1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (nums[mid] == target) {
                ans = mid;
                if (first) hi = mid - 1;
                else lo = mid + 1;
            } else if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return ans;
    }
}`,
  "s4-count_occurences_sorted_arr": `public class Solution {
    public static int countOccurrences(int[] arr, int x) {
        int first = lowerBound(arr, x);
        int end = upperBound(arr, x);
        return end - first;
    }

    private static int lowerBound(int[] arr, int x) {
        int lo = 0, hi = arr.length;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (arr[mid] < x) lo = mid + 1; else hi = mid;
        }
        return lo;
    }

    private static int upperBound(int[] arr, int x) {
        int lo = 0, hi = arr.length;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (arr[mid] <= x) lo = mid + 1; else hi = mid;
        }
        return lo;
    }
}`,
  "s4-floor_ciel": `public class Solution {
    public static int[] floorCeil(int[] arr, int x) {
        int lo = 0, hi = arr.length - 1, floor = -1, ceil = -1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (arr[mid] == x) return new int[]{x, x};
            if (arr[mid] < x) {
                floor = arr[mid];
                lo = mid + 1;
            } else {
                ceil = arr[mid];
                hi = mid - 1;
            }
        }
        return new int[]{floor, ceil};
    }
}`,
  "s4-find_x_in_sorted_array": `public class Solution {
    public static int search(int[] arr, int target) {
        int lo = 0, hi = arr.length - 1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
}`,
  "s4-bs_recursion": `public class Solution {
    public static int binarySearchRecursive(int[] arr, int lo, int hi, int target) {
        if (lo > hi) return -1;
        int mid = (lo + hi) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) return binarySearchRecursive(arr, mid + 1, hi, target);
        return binarySearchRecursive(arr, lo, mid - 1, target);
    }
}`,
  "s4-search_rotated_sorted_arr": `public class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }
}`,
  "s4-search_rotated_sorted_arr2": `public class Solution {
    public boolean search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (nums[mid] == target) return true;
            if (nums[lo] == nums[mid] && nums[mid] == nums[hi]) {
                lo++; hi--;
            } else if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return false;
    }
}`,
  "s4-find_min_rotated_array": `public class Solution {
    public int findMin(int[] nums) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1;
            else hi = mid;
        }
        return nums[lo];
    }
}`,
  "s4-how_many_times_array_rotated": `public class Solution {
    public static int rotationsCount(int[] arr) {
        int lo = 0, hi = arr.length - 1;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (arr[mid] > arr[hi]) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }
}`,
  "s4-single_element_sorted_arr": `public class Solution {
    public static int singleNonDuplicate(int[] nums) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (mid % 2 == 1) mid--;
            if (nums[mid] == nums[mid + 1]) lo = mid + 2;
            else hi = mid;
        }
        return nums[lo];
    }
}`,
  "s4-find_peak_element": `public class Solution {
    public int findPeakElement(int[] nums) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (nums[mid] < nums[mid + 1]) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }
}`,
  "s4-find_sqrt_of_n": `public class Solution {
    public static long floorSqrt(long n) {
        long lo = 1, hi = n, ans = 1;
        while (lo <= hi) {
            long mid = (lo + hi) / 2;
            long sq = mid * mid;
            if (sq == n) return mid;
            if (sq < n) {
                ans = mid;
                lo = mid + 1;
            } else hi = mid - 1;
        }
        return ans;
    }
}`,
  "s4-kth_missing_positive_int": `public class Solution {
    public int findKthPositive(int[] arr, int k) {
        int lo = 0, hi = arr.length - 1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            int missing = arr[mid] - (mid + 1);
            if (missing < k) lo = mid + 1;
            else hi = mid - 1;
        }
        return lo + k;
    }
}`,
  "s4-ko_ko_eating_banana": `public class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int hi = 0;
        for (int p : piles) hi = Math.max(hi, p);
        int lo = 1;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (canFinish(piles, h, mid)) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    private boolean canFinish(int[] piles, int h, int speed) {
        long hours = 0;
        for (int p : piles) hours += (p + speed - 1) / speed;
        return hours <= h;
    }
}`,
  "s4-min_number_days_make_m_bouquets": `public class Solution {
    public int minDays(int[] bloomDay, int m, int k) {
        if ((long) m * k > bloomDay.length) return -1;
        int lo = Integer.MAX_VALUE, hi = Integer.MIN_VALUE;
        for (int d : bloomDay) {
            lo = Math.min(lo, d);
            hi = Math.max(hi, d);
        }
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (canMake(bloomDay, m, k, mid)) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    private boolean canMake(int[] bloomDay, int m, int k, int day) {
        int bouquets = 0, streak = 0;
        for (int d : bloomDay) {
            if (d <= day) {
                streak++;
                if (streak == k) {
                    bouquets++;
                    streak = 0;
                }
            } else streak = 0;
        }
        return bouquets >= m;
    }
}`,
  "s4-capacity_to_ship_packages_within_d_days": `public class Solution {
    public int shipWithinDays(int[] weights, int days) {
        int lo = 0, hi = 0;
        for (int w : weights) {
            lo = Math.max(lo, w);
            hi += w;
        }
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (daysNeeded(weights, mid) <= days) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    private int daysNeeded(int[] weights, int capacity) {
        int days = 1, load = 0;
        for (int w : weights) {
            if (load + w > capacity) {
                days++;
                load = w;
            } else load += w;
        }
        return days;
    }
}`,
  "s4-aggressive_cows": `import java.util.*;

public class Solution {
    public static int aggressiveCows(int[] stalls, int cows) {
        Arrays.sort(stalls);
        int lo = 1, hi = stalls[stalls.length - 1] - stalls[0], best = 0;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (canPlace(stalls, cows, mid)) {
                best = mid;
                lo = mid + 1;
            } else hi = mid - 1;
        }
        return best;
    }

    private static boolean canPlace(int[] stalls, int cows, int dist) {
        int placed = 1, last = stalls[0];
        for (int i = 1; i < stalls.length; i++) {
            if (stalls[i] - last >= dist) {
                placed++;
                last = stalls[i];
                if (placed == cows) return true;
            }
        }
        return false;
    }
}`,
  "s4-book_allocation_problem": `public class Solution {
    public static int findPages(int[] books, int students) {
        if (students > books.length) return -1;
        int lo = 0, hi = 0;
        for (int b : books) {
            lo = Math.max(lo, b);
            hi += b;
        }
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (canAllocate(books, students, mid)) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    private static boolean canAllocate(int[] books, int students, int maxPages) {
        int count = 1, sum = 0;
        for (int b : books) {
            if (sum + b > maxPages) {
                count++;
                sum = b;
            } else sum += b;
        }
        return count <= students;
    }
}`,
  "s4-painters_partition": `public class Solution {
    public static int paintersPartition(int[] boards, int painters) {
        int lo = 0, hi = 0;
        for (int b : boards) {
            lo = Math.max(lo, b);
            hi += b;
        }
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (canPaint(boards, painters, mid)) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    private static boolean canPaint(int[] boards, int painters, int maxLen) {
        int count = 1, sum = 0;
        for (int b : boards) {
            if (sum + b > maxLen) {
                count++;
                sum = b;
            } else sum += b;
        }
        return count <= painters;
    }
}`,
  "s4-split_array_largestsum": `public class Solution {
    public int splitArray(int[] nums, int k) {
        int lo = 0, hi = 0;
        for (int x : nums) {
            lo = Math.max(lo, x);
            hi += x;
        }
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (partsNeeded(nums, mid) <= k) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    private int partsNeeded(int[] nums, int maxSum) {
        int parts = 1, sum = 0;
        for (int x : nums) {
            if (sum + x > maxSum) {
                parts++;
                sum = x;
            } else sum += x;
        }
        return parts;
    }
}`,
  "s4-search_2d_matrix": `public class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int m = matrix.length, n = matrix[0].length;
        int lo = 0, hi = m * n - 1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            int val = matrix[mid / n][mid % n];
            if (val == target) return true;
            if (val < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return false;
    }
}`,
  "s4-search_2d_matrix2": `public class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int row = 0, col = matrix[0].length - 1;
        while (row < matrix.length && col >= 0) {
            int val = matrix[row][col];
            if (val == target) return true;
            if (val < target) row++;
            else col--;
        }
        return false;
    }
}`,
  "s4-find_rows_with_max_1": `public class Solution {
    public static int rowWithMaxOnes(int[][] mat) {
        int bestRow = -1, bestOnes = 0;
        for (int i = 0; i < mat.length; i++) {
            int lo = 0, hi = mat[i].length - 1, firstOne = mat[i].length;
            while (lo <= hi) {
                int mid = (lo + hi) / 2;
                if (mat[i][mid] == 1) {
                    firstOne = mid;
                    hi = mid - 1;
                } else lo = mid + 1;
            }
            int ones = mat[i].length - firstOne;
            if (ones > bestOnes) {
                bestOnes = ones;
                bestRow = i;
            }
        }
        return bestRow;
    }
}`,

  /* ── Step 5: Strings (basic & medium) ─────────────────────────────────── */
  "s5-remove_outer_paranthesis": `public class Solution {
    public String removeOuterParentheses(String s) {
        StringBuilder sb = new StringBuilder();
        int depth = 0;
        for (char c : s.toCharArray()) {
            if (c == '(') depth++;
            else depth--;
            if (depth > 0 && !(c == '(' && depth == 1) && !(c == ')' && depth == 0)) {
                // keep inner characters only; simpler pattern below handles it
            }
            if (c == '(' && depth > 1) sb.append(c);
            else if (c == ')' && depth >= 1) sb.append(c);
        }
        return sb.toString();
    }
}`,
  "s5-reverse_word_in_string": `public class Solution {
    public String reverseWords(String s) {
        String[] words = s.trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = words.length - 1; i >= 0; i--) {
            sb.append(words[i]);
            if (i > 0) sb.append(' ');
        }
        return sb.toString();
    }
}`,
  "s5-longest_common_prefix": `import java.util.*;

public class Solution {
    public String longestCommonPrefix(String[] strs) {
        if (strs.length == 0) return "";
        Arrays.sort(strs);
        String first = strs[0], last = strs[strs.length - 1];
        int i = 0;
        while (i < first.length() && i < last.length() && first.charAt(i) == last.charAt(i)) i++;
        return first.substring(0, i);
    }
}`,
  "s5-rotate_string": `public class Solution {
    public boolean rotateString(String s, String goal) {
        return s.length() == goal.length() && (s + s).contains(goal);
    }
}`,
  "s5-check_strings_anagram": `import java.util.*;

public class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] freq = new int[26];
        for (char c : s.toCharArray()) freq[c - 'a']++;
        for (char c : t.toCharArray()) {
            if (--freq[c - 'a'] < 0) return false;
        }
        return true;
    }
}`,
  "s5-isomorphic_string": `import java.util.*;

public class Solution {
    public boolean isIsomorphic(String s, String t) {
        if (s.length() != t.length()) return false;
        Map<Character, Character> map = new HashMap<>();
        Set<Character> used = new HashSet<>();
        for (int i = 0; i < s.length(); i++) {
            char a = s.charAt(i), b = t.charAt(i);
            if (map.containsKey(a)) {
                if (map.get(a) != b) return false;
            } else {
                if (used.contains(b)) return false;
                map.put(a, b);
                used.add(b);
            }
        }
        return true;
    }
}`,
  "s5-string_to_integer": `public class Solution {
    public int myAtoi(String s) {
        long result = 0;
        int i = 0, n = s.length(), sign = 1;
        while (i < n && s.charAt(i) == ' ') i++;
        if (i < n && (s.charAt(i) == '-' || s.charAt(i) == '+')) {
            sign = s.charAt(i) == '-' ? -1 : 1;
            i++;
        }
        while (i < n && Character.isDigit(s.charAt(i))) {
            result = result * 10 + (s.charAt(i) - '0');
            if (sign * result > Integer.MAX_VALUE) return Integer.MAX_VALUE;
            if (sign * result < Integer.MIN_VALUE) return Integer.MIN_VALUE;
            i++;
        }
        return (int) (sign * result);
    }
}`,
  "s5-roman_to_int": `import java.util.*;

public class Solution {
    public int romanToInt(String s) {
        Map<Character, Integer> val = Map.of(
            'I', 1, 'V', 5, 'X', 10, 'L', 50, 'C', 100, 'D', 500, 'M', 1000);
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int cur = val.get(s.charAt(i));
            int next = i + 1 < s.length() ? val.get(s.charAt(i + 1)) : 0;
            total += cur < next ? -cur : cur;
        }
        return total;
    }
}`,
  "s5-sort_char_by_frequency": `import java.util.*;

public class Solution {
    public String frequencySort(String s) {
        Map<Character, Integer> freq = new HashMap<>();
        for (char c : s.toCharArray()) freq.merge(c, 1, Integer::sum);
        List<Character> chars = new ArrayList<>(freq.keySet());
        chars.sort((a, b) -> freq.get(b) - freq.get(a));
        StringBuilder sb = new StringBuilder();
        for (char c : chars) sb.append(String.valueOf(c).repeat(freq.get(c)));
        return sb.toString();
    }
}`,
  "s5-max_depth_of_paranthesis": `public class Solution {
    public int maxDepth(String s) {
        int depth = 0, best = 0;
        for (char c : s.toCharArray()) {
            if (c == '(') best = Math.max(best, ++depth);
            else if (c == ')') depth--;
        }
        return best;
    }
}`,
  "s5-longest_palindromic_substring": `public class Solution {
    public String longestPalindrome(String s) {
        if (s.isEmpty()) return "";
        int start = 0, end = 0;
        for (int center = 0; center < s.length(); center++) {
            int odd = expand(s, center, center);
            int even = expand(s, center, center + 1);
            int len = Math.max(odd, even);
            if (len > end - start + 1) {
                start = center - (len - 1) / 2;
                end = start + len - 1;
            }
        }
        return s.substring(start, end + 1);
    }

    private int expand(String s, int lo, int hi) {
        while (lo >= 0 && hi < s.length() && s.charAt(lo) == s.charAt(hi)) {
            lo--;
            hi++;
        }
        return hi - lo - 1;
    }
}`,
  "s5-count_num_substring": `import java.util.*;

public class Solution {
    public static int countSubstringsWithKDistinct(String s, int k) {
        // subarrays with exactly k distinct integers (chars here)
        return atMost(s, k) - atMost(s, k - 1);
    }

    private static int atMost(String s, int k) {
        if (k < 0) return 0;
        Map<Character, Integer> freq = new HashMap<>();
        int left = 0, count = 0;
        for (int right = 0; right < s.length(); right++) {
            freq.merge(s.charAt(right), 1, Integer::sum);
            while (freq.size() > k) {
                char c = s.charAt(left++);
                freq.put(c, freq.get(c) - 1);
                if (freq.get(c) == 0) freq.remove(c);
            }
            count += right - left + 1;
        }
        return count;
    }
}`,
  "s5-sum_of_beauty_of_substrings": `public class Solution {
    public int beautySum(String s) {
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int[] freq = new int[26];
            int maxFreq = 0;
            for (int j = i; j < s.length(); j++) {
                freq[s.charAt(j) - 'a']++;
                maxFreq = Math.max(maxFreq, freq[s.charAt(j) - 'a']);
                int minFreq = Integer.MAX_VALUE;
                for (int f : freq) if (f > 0) minFreq = Math.min(minFreq, f);
                total += maxFreq - minFreq;
            }
        }
        return total;
    }
}`,
  "s5-largest_odd_num_string": `public class Solution {
    public String largestOddNumber(String num) {
        for (int i = num.length() - 1; i >= 0; i--) {
            if ((num.charAt(i) - '0') % 2 == 1) return num.substring(0, i + 1);
        }
        return "";
    }
}`,

  /* ── Step 7: Recursion patterns ───────────────────────────────────────── */
  "s7-pow_x_n": `public class Solution {
    public double myPow(double x, int n) {
        long exp = n;
        if (exp < 0) {
            x = 1 / x;
            exp = -exp;
        }
        double result = 1.0;
        while (exp > 0) {
            if ((exp & 1) == 1) result *= x;
            x *= x;
            exp >>= 1;
        }
        return result;
    }
}`,
  "s7-combination_sum": `import java.util.*;

public class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        List<List<Integer>> out = new ArrayList<>();
        backtrack(candidates, 0, target, new ArrayList<>(), out);
        return out;
    }

    private void backtrack(int[] cand, int idx, int remain, List<Integer> cur, List<List<Integer>> out) {
        if (remain == 0) {
            out.add(new ArrayList<>(cur));
            return;
        }
        if (idx == cand.length || remain < 0) return;
        cur.add(cand[idx]);
        backtrack(cand, idx, remain - cand[idx], cur, out);
        cur.remove(cur.size() - 1);
        backtrack(cand, idx + 1, remain, cur, out);
    }
}`,
  "s7-generate_parenthesis": `import java.util.*;

public class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> out = new ArrayList<>();
        build(out, "", 0, 0, n);
        return out;
    }

    private void build(List<String> out, String cur, int open, int close, int n) {
        if (cur.length() == 2 * n) {
            out.add(cur);
            return;
        }
        if (open < n) build(out, cur + "(", open + 1, close, n);
        if (close < open) build(out, cur + ")", open, close + 1, n);
    }
}`,
  "s7-power_set": `import java.util.*;

public class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> out = new ArrayList<>();
        generate(0, nums, new ArrayList<>(), out);
        return out;
    }

    private void generate(int idx, int[] nums, List<Integer> cur, List<List<Integer>> out) {
        if (idx == nums.length) {
            out.add(new ArrayList<>(cur));
            return;
        }
        cur.add(nums[idx]);
        generate(idx + 1, nums, cur, out);
        cur.remove(cur.size() - 1);
        generate(idx + 1, nums, cur, out);
    }
}`,
  "s7-reverse_stack": `import java.util.*;

public class Solution {
    public static void reverseStack(Stack<Integer> st) {
        if (st.isEmpty()) return;
        int top = st.pop();
        reverseStack(st);
        insertAtBottom(st, top);
    }

    private static void insertAtBottom(Stack<Integer> st, int x) {
        if (st.isEmpty()) {
            st.push(x);
            return;
        }
        int top = st.pop();
        insertAtBottom(st, x);
        st.push(top);
    }
}`,
  "s7-sort_stack": `import java.util.*;

public class Solution {
    public static void sortStack(Stack<Integer> st) {
        if (st.isEmpty()) return;
        int top = st.pop();
        sortStack(st);
        insertSorted(st, top);
    }

    private static void insertSorted(Stack<Integer> st, int x) {
        if (st.isEmpty() || st.peek() <= x) {
            st.push(x);
            return;
        }
        int top = st.pop();
        insertSorted(st, x);
        st.push(top);
    }
}`,
  "s7-n_queens": `import java.util.*;

public class Solution {
    public List<List<String>> solveNQueens(int n) {
        List<List<String>> out = new ArrayList<>();
        char[][] board = new char[n][n];
        for (char[] row : board) Arrays.fill(row, '.');
        place(board, 0, out);
        return out;
    }

    private void place(char[][] board, int row, List<List<String>> out) {
        int n = board.length;
        if (row == n) {
            List<String> snapshot = new ArrayList<>();
            for (char[] r : board) snapshot.add(new String(r));
            out.add(snapshot);
            return;
        }
        for (int col = 0; col < n; col++) {
            if (isSafe(board, row, col)) {
                board[row][col] = 'Q';
                place(board, row + 1, out);
                board[row][col] = '.';
            }
        }
    }

    private boolean isSafe(char[][] board, int row, int col) {
        for (int i = 0; i < row; i++) {
            if (board[i][col] == 'Q') return false;
            int dc = col - (row - i);
            if (dc >= 0 && board[i][dc] == 'Q') return false;
            if (col + (row - i) < board.length && board[i][col + (row - i)] == 'Q') return false;
        }
        return true;
    }
}`,
  "s7-word_break": `import java.util.*;

public class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>(wordDict);
        boolean[] dp = new boolean[s.length() + 1];
        dp[0] = true;
        for (int i = 1; i <= s.length(); i++) {
            for (int j = 0; j < i; j++) {
                if (dp[j] && dict.contains(s.substring(j, i))) {
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[s.length()];
    }
}`,

  /* ── Step 8: Bit manipulation ─────────────────────────────────────────── */
  "s8-check_num_odd_even": `public class Solution {
    public static boolean isOdd(int n) {
        return (n & 1) == 1;
    }
}`,
  "s8-check_ith_bit": `public class Solution {
    public static boolean checkIthBit(int n, int i) {
        return (n & (1 << i)) != 0;
    }
}`,
  "s8-check_is_set_bit": `public class Solution {
    public static boolean isSetBit(int n, int i) {
        return ((n >> i) & 1) == 1;
    }
}`,
  "s8-set_ith_bit": `public class Solution {
    public static int setIthBit(int n, int i) {
        return n | (1 << i);
    }
}`,
  "s8-toggle_bit": `public class Solution {
    public static int toggleIthBit(int n, int i) {
        return n ^ (1 << i);
    }
}`,
  "s8-flip_1st_set_bit": `public class Solution {
    public static int clearLowestSetBit(int n) {
        return n & (n - 1);
    }
}`,
  "s8-count_set_bit": `public class Solution {
    public static int countSetBits(int n) {
        int count = 0;
        while (n > 0) {
            n &= n - 1;
            count++;
        }
        return count;
    }
}`,
  "s8-power_2": `public class Solution {
    public static boolean isPowerOfTwo(int n) {
        return n > 0 && (n & (n - 1)) == 0;
    }
}`,
  "s8-swap2_num": `public class Solution {
    public static int[] swap(int a, int b) {
        a ^= b;
        b ^= a;
        a ^= b;
        return new int[]{a, b};
    }
}`,
  "s8-single_number": `public class Solution {
    public int singleNumber(int[] nums) {
        int xor = 0;
        for (int x : nums) xor ^= x;
        return xor;
    }
}`,
  "s8-single_number_3": `public class Solution {
    public int[] singleNumber(int[] nums) {
        int xor = 0;
        for (int x : nums) xor ^= x;
        int bit = xor & -xor;
        int a = 0, b = 0;
        for (int x : nums) {
            if ((x & bit) != 0) a ^= x;
            else b ^= x;
        }
        return new int[]{a, b};
    }
}`,
  "s8-min_bits_to_flip_num": `public class Solution {
    public int minBitFlips(int start, int goal) {
        int diff = start ^ goal;
        int count = 0;
        while (diff > 0) {
            diff &= diff - 1;
            count++;
        }
        return count;
    }
}`,
  "s8-find_xor_range": `public class Solution {
    public static int xorUpto(int n) {
        return switch (n % 4) {
            case 0 -> n;
            case 1 -> 1;
            case 2 -> n + 1;
            default -> 0;
        };
    }

    public static int xorRange(int l, int r) {
        return xorUpto(r) ^ xorUpto(l - 1);
    }
}`,
  "s8-binary_decimal": `public class Solution {
    public static String decimalToBinary(int n) {
        if (n == 0) return "0";
        StringBuilder sb = new StringBuilder();
        while (n > 0) {
            sb.append(n % 2);
            n /= 2;
        }
        return sb.reverse().toString();
    }
}`,
  "s8-decimal_binary": `public class Solution {
    public static int binaryToDecimal(String s) {
        int value = 0;
        for (char c : s.toCharArray()) value = value * 2 + (c - '0');
        return value;
    }
}`,
  "s8-power_set": `import java.util.*;

public class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        int total = 1 << nums.length;
        List<List<Integer>> out = new ArrayList<>();
        for (int mask = 0; mask < total; mask++) {
            List<Integer> subset = new ArrayList<>();
            for (int i = 0; i < nums.length; i++) {
                if ((mask & (1 << i)) != 0) subset.add(nums[i]);
            }
            out.add(subset);
        }
        return out;
    }
}`,
  "s8-all_factors": `import java.util.*;

public class Solution {
    public static List<Integer> allFactors(int n) {
        List<Integer> result = new ArrayList<>();
        for (int i = 1; i * i <= n; i++) {
            if (n % i == 0) {
                result.add(i);
                if (i != n / i) result.add(n / i);
            }
        }
        Collections.sort(result);
        return result;
    }
}`,
  "s8-seive_eratosthenes": `import java.util.*;

public class Solution {
    public static List<Integer> sieve(int n) {
        boolean[] isPrime = new boolean[n + 1];
        Arrays.fill(isPrime, true);
        isPrime[0] = isPrime[1] = false;
        for (int i = 2; i * i <= n; i++) {
            if (isPrime[i]) {
                for (int j = i * i; j <= n; j += i) isPrime[j] = false;
            }
        }
        List<Integer> primes = new ArrayList<>();
        for (int i = 2; i <= n; i++) if (isPrime[i]) primes.add(i);
        return primes;
    }
}`,

  /* ── Step 9: Stack & queues ───────────────────────────────────────────── */
  "s9-valid_paranthesis": `import java.util.*;

public class Solution {
    public boolean isValid(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') st.push(c);
            else {
                if (st.isEmpty()) return false;
                char open = st.pop();
                if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) return false;
            }
        }
        return st.isEmpty();
    }
}`,
  "s9-min_stack": `import java.util.*;

class MinStack {
    private final Deque<int[]> st = new ArrayDeque<>();

    public void push(int val) {
        int min = st.isEmpty() ? val : Math.min(val, st.peek()[1]);
        st.push(new int[]{val, min});
    }

    public void pop() {
        st.pop();
    }

    public int top() {
        return st.peek()[0];
    }

    public int getMin() {
        return st.peek()[1];
    }
}`,
  "s9-infix_to_postfix": `import java.util.*;

public class Solution {
    public static String infixToPostfix(String expr) {
        StringBuilder out = new StringBuilder();
        Deque<Character> ops = new ArrayDeque<>();
        for (char c : expr.toCharArray()) {
            if (Character.isLetterOrDigit(c)) out.append(c);
            else if (c == '(') ops.push(c);
            else if (c == ')') {
                while (!ops.isEmpty() && ops.peek() != '(') out.append(ops.pop());
                ops.pop();
            } else {
                while (!ops.isEmpty() && precedence(ops.peek()) >= precedence(c)) out.append(ops.pop());
                ops.push(c);
            }
        }
        while (!ops.isEmpty()) out.append(ops.pop());
        return out.toString();
    }

    private static int precedence(char c) {
        return switch (c) {
            case '+', '-' -> 1;
            case '*', '/' -> 2;
            case '^' -> 3;
            default -> 0;
        };
    }
}`,
  "s9-next_greater_element": `import java.util.*;

public class Solution {
    public int[] nextGreaterElement(int[] nums) {
        int n = nums.length;
        int[] result = new int[n];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && st.peek() <= nums[i]) st.pop();
            result[i] = st.isEmpty() ? -1 : st.peek();
            st.push(nums[i]);
        }
        return result;
    }
}`,
  "s9-next_greater_element_2": `import java.util.*;

public class Solution {
    public int[] nextGreaterElements(int[] nums) {
        int n = nums.length;
        int[] result = new int[n];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 2 * n - 1; i >= 0; i--) {
            int x = nums[i % n];
            while (!st.isEmpty() && st.peek() <= x) st.pop();
            if (i < n) result[i] = st.isEmpty() ? -1 : st.peek();
            st.push(x);
        }
        return result;
    }
}`,
  "s9-next_smaller_element": `import java.util.*;

public class Solution {
    public static int[] nextSmallerElement(int[] arr) {
        int n = arr.length;
        int[] result = new int[n];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && st.peek() >= arr[i]) st.pop();
            result[i] = st.isEmpty() ? -1 : st.peek();
            st.push(arr[i]);
        }
        return result;
    }
}`,
  "s9-trapping_rain_water": `public class Solution {
    public int trap(int[] height) {
        int left = 0, right = height.length - 1, leftMax = 0, rightMax = 0, water = 0;
        while (left < right) {
            if (height[left] < height[right]) {
                leftMax = Math.max(leftMax, height[left]);
                water += leftMax - height[left++];
            } else {
                rightMax = Math.max(rightMax, height[right]);
                water += rightMax - height[right--];
            }
        }
        return water;
    }
}`,
  "s9-largest_rectangle_histogram": `import java.util.*;

public class Solution {
    public int largestRectangleArea(int[] heights) {
        Deque<Integer> st = new ArrayDeque<>();
        int best = 0;
        for (int i = 0; i <= heights.length; i++) {
            int cur = i == heights.length ? 0 : heights[i];
            while (!st.isEmpty() && cur < heights[st.peek()]) {
                int h = heights[st.pop()];
                int leftBound = st.isEmpty() ? -1 : st.peek();
                best = Math.max(best, h * (i - leftBound - 1));
            }
            st.push(i);
        }
        return best;
    }
}`,
  "s9-remove_k_digits": `import java.util.*;

public class Solution {
    public String removeKdigits(String num, int k) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : num.toCharArray()) {
            while (!st.isEmpty() && k > 0 && st.peek() > c) {
                st.pop();
                k--;
            }
            st.push(c);
        }
        while (k > 0 && !st.isEmpty()) {
            st.pop();
            k--;
        }
        StringBuilder sb = new StringBuilder();
        for (char c : st) sb.append(c);
        while (sb.length() > 0 && sb.charAt(0) == '0') sb.deleteCharAt(0);
        return sb.length() == 0 ? "0" : sb.toString();
    }
}`,
  "s9-sum_subarray_min": `import java.util.*;

public class Solution {
    public int sumSubarrayMins(int[] arr) {
        int n = arr.length;
        int[] left = new int[n], right = new int[n];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && arr[st.peek()] > arr[i]) st.pop();
            left[i] = st.isEmpty() ? i + 1 : i - st.peek();
            st.push(i);
        }
        st.clear();
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && arr[st.peek()] >= arr[i]) st.pop();
            right[i] = st.isEmpty() ? n - i : st.peek() - i;
            st.push(i);
        }
        long total = 0;
        for (int i = 0; i < n; i++) total += (long) arr[i] * left[i] * right[i];
        return (int) (total % 1_000_000_007);
    }
}`,
  "s9-celebrity_problem": `public class Solution {
    public int findCelebrity(int n, boolean[][] knows) {
        int candidate = 0;
        for (int i = 1; i < n; i++) {
            if (knows[candidate][i]) candidate = i;
        }
        for (int i = 0; i < n; i++) {
            if (i != candidate && (knows[candidate][i] || !knows[i][candidate])) return -1;
        }
        return candidate;
    }
}`,
  "s9-sliding_window_max": `import java.util.*;

public class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int[] result = new int[nums.length - k + 1];
        Deque<Integer> dq = new ArrayDeque<>();
        for (int i = 0; i < nums.length; i++) {
            if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();
            dq.offerLast(i);
            if (i >= k - 1) result[i - k + 1] = nums[dq.peekFirst()];
        }
        return result;
    }
}`,
  "s9-span_stock_price": `import java.util.*;

public class Solution {
    public static int[] stockSpan(int[] prices) {
        int n = prices.length;
        int[] span = new int[n];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && prices[st.peek()] <= prices[i]) st.pop();
            span[i] = st.isEmpty() ? i + 1 : i - st.peek();
            st.push(i);
        }
        return span;
    }
}`,

  /* ── Step 10: Sliding window & two pointers ───────────────────────────── */
  "s10-longest_substring_without_repeating-characters": `import java.util.*;

public class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> lastSeen = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (lastSeen.containsKey(c)) left = Math.max(left, lastSeen.get(c) + 1);
            lastSeen.put(c, right);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
  "s10-fruits_baskets": `import java.util.*;

public class Solution {
    public int totalFruit(int[] fruits) {
        Map<Integer, Integer> freq = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < fruits.length; right++) {
            freq.merge(fruits[right], 1, Integer::sum);
            while (freq.size() > 2) {
                int f = fruits[left++];
                freq.put(f, freq.get(f) - 1);
                if (freq.get(f) == 0) freq.remove(f);
            }
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
  "s10-min_window_substring": `import java.util.*;

public class Solution {
    public String minWindow(String s, String t) {
        if (t.isEmpty()) return "";
        Map<Character, Integer> need = new HashMap<>();
        for (char c : t.toCharArray()) need.merge(c, 1, Integer::sum);
        Map<Character, Integer> have = new HashMap<>();
        int required = need.size(), formed = 0, left = 0;
        int bestLen = Integer.MAX_VALUE, bestLeft = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            have.merge(c, 1, Integer::sum);
            if (need.containsKey(c) && have.get(c).equals(need.get(c))) formed++;
            while (formed == required) {
                if (right - left + 1 < bestLen) {
                    bestLen = right - left + 1;
                    bestLeft = left;
                }
                char out = s.charAt(left++);
                have.put(out, have.get(out) - 1);
                if (need.containsKey(out) && have.get(out) < need.get(out)) formed--;
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestLeft, bestLeft + bestLen);
    }
}`,
  "s10-max_consecutive_ones_3": `public class Solution {
    public int longestOnes(int[] nums, int k) {
        int left = 0, zeros = 0, best = 0;
        for (int right = 0; right < nums.length; right++) {
            if (nums[right] == 0) zeros++;
            while (zeros > k) {
                if (nums[left++] == 0) zeros--;
            }
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
  "s10-count_no_nice_subarrays": `public class Solution {
    public int numberOfSubarrays(int[] nums, int k) {
        return atMostOdd(nums, k) - atMostOdd(nums, k - 1);
    }

    private int atMostOdd(int[] nums, int k) {
        if (k < 0) return 0;
        int left = 0, odds = 0, count = 0;
        for (int right = 0; right < nums.length; right++) {
            if (nums[right] % 2 == 1) odds++;
            while (odds > k) {
                if (nums[left++] % 2 == 1) odds--;
            }
            count += right - left + 1;
        }
        return count;
    }
}`,
  "s10-longest_repeating_char_replacement": `public class Solution {
    public int characterReplacement(String s, int k) {
        int[] freq = new int[26];
        int left = 0, maxFreq = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            maxFreq = Math.max(maxFreq, ++freq[s.charAt(right) - 'A']);
            while (right - left + 1 - maxFreq > k) freq[s.charAt(left++) - 'A']--;
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,

  /* ── Step 11: Heaps ───────────────────────────────────────────────────── */
  "s11-find_kth_largest": `import java.util.*;

public class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int x : nums) {
            minHeap.offer(x);
            if (minHeap.size() > k) minHeap.poll();
        }
        return minHeap.peek();
    }
}`,
  "s11-find_kth_smallest": `import java.util.*;

public class Solution {
    public int findKthSmallest(int[] nums, int k) {
        PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
        for (int x : nums) {
            maxHeap.offer(x);
            if (maxHeap.size() > k) maxHeap.poll();
        }
        return maxHeap.peek();
    }
}`,
  "s11-top_k_frequent": `import java.util.*;

public class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : nums) freq.merge(x, 1, Integer::sum);
        PriorityQueue<Integer> minHeap = new PriorityQueue<>(Comparator.comparingInt(a -> freq.get(a)));
        for (int x : freq.keySet()) {
            minHeap.offer(x);
            if (minHeap.size() > k) minHeap.poll();
        }
        return minHeap.stream().mapToInt(Integer::intValue).toArray();
    }
}`,
  "s11-find_median_from_data_stream": `import java.util.*;

class MedianFinder {
    private final PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder());
    private final PriorityQueue<Integer> high = new PriorityQueue<>();

    public void addNum(int num) {
        low.offer(num);
        high.offer(low.poll());
        if (low.size() < high.size()) low.offer(high.poll());
    }

    public double findMedian() {
        if (low.size() > high.size()) return low.peek();
        return (low.peek() + high.peek()) / 2.0;
    }
}`,
  "s11-task_scheduler": `import java.util.*;

public class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] freq = new int[26];
        int maxFreq = 0;
        for (char c : tasks) maxFreq = Math.max(maxFreq, ++freq[c - 'A']);
        int maxCount = 0;
        for (int f : freq) if (f == maxFreq) maxCount++;
        return Math.max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount);
    }
}`,

  /* ── Step 12: Greedy ──────────────────────────────────────────────────── */
  "s12-assign_cookies": `import java.util.*;

public class Solution {
    public int findContentChildren(int[] g, int[] s) {
        Arrays.sort(g);
        Arrays.sort(s);
        int i = 0, j = 0;
        while (i < g.length && j < s.length) {
            if (s[j] >= g[i]) i++;
            j++;
        }
        return i;
    }
}`,
  "s12-fractional_knapsack": `import java.util.*;

public class Solution {
    public double fractionalKnapsack(int[] values, int[] weights, int capacity) {
        int n = values.length;
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) idx[i] = i;
        Arrays.sort(idx, (a, b) -> Double.compare(
            (double) values[b] / weights[b], (double) values[a] / weights[a]));
        double total = 0;
        int remaining = capacity;
        for (int i : idx) {
            if (remaining >= weights[i]) {
                total += values[i];
                remaining -= weights[i];
            } else {
                total += (double) values[i] / weights[i] * remaining;
                break;
            }
        }
        return total;
    }
}`,
  "s12-lemonade_change": `public class Solution {
    public boolean lemonadeChange(int[] bills) {
        int five = 0, ten = 0;
        for (int b : bills) {
            if (b == 5) five++;
            else if (b == 10) {
                if (five == 0) return false;
                five--;
                ten++;
            } else {
                if (ten > 0 && five > 0) {
                    ten--;
                    five--;
                } else if (five >= 3) five -= 3;
                else return false;
            }
        }
        return true;
    }
}`,
  "s12-valid_paranthesis_strings": `public class Solution {
    public boolean checkValidString(String s) {
        int lo = 0, hi = 0;
        for (char c : s.toCharArray()) {
            if (c == '(') {
                lo++;
                hi++;
            } else if (c == ')') {
                lo--;
                hi--;
            } else {
                lo--;
                hi++;
            }
            if (hi < 0) return false;
            lo = Math.max(lo, 0);
        }
        return lo == 0;
    }
}`,
  "s12-can_jump": `public class Solution {
    public boolean canJump(int[] nums) {
        int reachable = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > reachable) return false;
            reachable = Math.max(reachable, i + nums[i]);
        }
        return true;
    }
}`,
  "s12-jump_game_2": `public class Solution {
    public int jump(int[] nums) {
        int jumps = 0, farthest = 0, end = 0;
        for (int i = 0; i < nums.length - 1; i++) {
            farthest = Math.max(farthest, i + nums[i]);
            if (i == end) {
                jumps++;
                end = farthest;
            }
        }
        return jumps;
    }
}`,
  "s12-candy": `public class Solution {
    public int candy(int[] ratings) {
        int n = ratings.length;
        int[] candies = new int[n];
        java.util.Arrays.fill(candies, 1);
        for (int i = 1; i < n; i++) {
            if (ratings[i] > ratings[i - 1]) candies[i] = candies[i - 1] + 1;
        }
        for (int i = n - 2; i >= 0; i--) {
            if (ratings[i] > ratings[i + 1]) candies[i] = Math.max(candies[i], candies[i + 1] + 1);
        }
        int total = 0;
        for (int c : candies) total += c;
        return total;
    }
}`,
  "s12-non_overlapping_intervals": `import java.util.*;

public class Solution {
    public int eraseOverlapIntervals(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> a[1] - b[1]);
        int kept = 0, end = Integer.MIN_VALUE;
        for (int[] in : intervals) {
            if (in[0] >= end) {
                kept++;
                end = in[1];
            }
        }
        return intervals.length - kept;
    }
}`,
  "s12-job_sequencing": `import java.util.*;

public class Solution {
    public static int[] jobScheduling(int[][] jobs) {
        int maxDeadline = 0;
        for (int[] j : jobs) maxDeadline = Math.max(maxDeadline, j[1]);
        Arrays.sort(jobs, (a, b) -> b[2] - a[2]);
        boolean[] slotTaken = new boolean[maxDeadline + 1];
        int count = 0, profit = 0;
        for (int[] j : jobs) {
            for (int s = j[1]; s > 0; s--) {
                if (!slotTaken[s]) {
                    slotTaken[s] = true;
                    count++;
                    profit += j[2];
                    break;
                }
            }
        }
        return new int[]{count, profit};
    }
}`,

  /* ── Step 13: Binary trees ────────────────────────────────────────────── */
  "s13-inorder_traversal": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        inorder(root, result);
        return result;
    }

    private void inorder(TreeNode node, List<Integer> out) {
        if (node == null) return;
        inorder(node.left, out);
        out.add(node.val);
        inorder(node.right, out);
    }
}`,
  "s13-preorder_traversal": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<Integer> preorderTraversal(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        preorder(root, result);
        return result;
    }

    private void preorder(TreeNode node, List<Integer> out) {
        if (node == null) return;
        out.add(node.val);
        preorder(node.left, out);
        preorder(node.right, out);
    }
}`,
  "s13-postorder_traversal": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<Integer> postorderTraversal(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        postorder(root, result);
        return result;
    }

    private void postorder(TreeNode node, List<Integer> out) {
        if (node == null) return;
        postorder(node.left, out);
        postorder(node.right, out);
        out.add(node.val);
    }
}`,
  "s13-iterative_preorder": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<Integer> preorderTraversal(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        if (root == null) return result;
        Deque<TreeNode> st = new ArrayDeque<>();
        st.push(root);
        while (!st.isEmpty()) {
            TreeNode node = st.pop();
            result.add(node.val);
            if (node.right != null) st.push(node.right);
            if (node.left != null) st.push(node.left);
        }
        return result;
    }
}`,
  "s13-iterative_inorder": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        Deque<TreeNode> st = new ArrayDeque<>();
        TreeNode cur = root;
        while (cur != null || !st.isEmpty()) {
            while (cur != null) {
                st.push(cur);
                cur = cur.left;
            }
            cur = st.pop();
            result.add(cur.val);
            cur = cur.right;
        }
        return result;
    }
}`,
  "s13-level_order_traversal": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> result = new ArrayList<>();
        if (root == null) return result;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int size = q.size();
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                TreeNode node = q.poll();
                level.add(node.val);
                if (node.left != null) q.offer(node.left);
                if (node.right != null) q.offer(node.right);
            }
            result.add(level);
        }
        return result;
    }
}`,
  "s13-max_depth_binary_tree": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}`,
  "s13-diameter_binary_tree": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    private int best;

    public int diameterOfBinaryTree(TreeNode root) {
        best = 0;
        height(root);
        return best;
    }

    private int height(TreeNode node) {
        if (node == null) return 0;
        int left = height(node.left);
        int right = height(node.right);
        best = Math.max(best, left + right);
        return 1 + Math.max(left, right);
    }
}`,
  "s13-balanced_binary_tree": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public boolean isBalanced(TreeNode root) {
        return height(root) != -1;
    }

    private int height(TreeNode node) {
        if (node == null) return 0;
        int left = height(node.left);
        if (left == -1) return -1;
        int right = height(node.right);
        if (right == -1) return -1;
        if (Math.abs(left - right) > 1) return -1;
        return 1 + Math.max(left, right);
    }
}`,
  "s13-least_common_ancestor": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);
        if (left != null && right != null) return root;
        return left != null ? left : right;
    }
}`,
  "s13-maximum_path_sum": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    private int best;

    public int maxPathSum(TreeNode root) {
        best = Integer.MIN_VALUE;
        gain(root);
        return best;
    }

    private int gain(TreeNode node) {
        if (node == null) return 0;
        int left = Math.max(0, gain(node.left));
        int right = Math.max(0, gain(node.right));
        best = Math.max(best, node.val + left + right);
        return node.val + Math.max(left, right);
    }
}`,
  "s13-right_side_view": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        collect(root, 0, result);
        return result;
    }

    private void collect(TreeNode node, int depth, List<Integer> out) {
        if (node == null) return;
        if (depth == out.size()) out.add(node.val);
        collect(node.right, depth + 1, out);
        collect(node.left, depth + 1, out);
    }
}`,
  "s13-top_view": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<Integer> topView(TreeNode root) {
        TreeMap<Integer, Integer> top = new TreeMap<>();
        Queue<Pair> q = new ArrayDeque<>();
        q.offer(new Pair(root, 0));
        while (!q.isEmpty()) {
            Pair cur = q.poll();
            top.putIfAbsent(cur.hd, cur.node.val);
            if (cur.node.left != null) q.offer(new Pair(cur.node.left, cur.hd - 1));
            if (cur.node.right != null) q.offer(new Pair(cur.node.right, cur.hd + 1));
        }
        return new ArrayList<>(top.values());
    }

    private record Pair(TreeNode node, int hd) {}
}`,
  "s13-construct_binary_tree_from_preorder_inorder": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    private int preIdx;
    private Map<Integer, Integer> inorderPos;

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        inorderPos = new HashMap<>();
        for (int i = 0; i < inorder.length; i++) inorderPos.put(inorder[i], i);
        preIdx = 0;
        return build(preorder, 0, inorder.length - 1);
    }

    private TreeNode build(int[] preorder, int lo, int hi) {
        if (lo > hi) return null;
        TreeNode root = new TreeNode(preorder[preIdx++]);
        int mid = inorderPos.get(root.val);
        root.left = build(preorder, lo, mid - 1);
        root.right = build(preorder, mid + 1, hi);
        return root;
    }
}`,

  /* ── Step 14: BST ─────────────────────────────────────────────────────── */
  "s14-search_bst": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public TreeNode searchBST(TreeNode root, int val) {
        while (root != null && root.val != val) {
            root = val < root.val ? root.left : root.right;
        }
        return root;
    }
}`,
  "s14-insert_node_bst": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public TreeNode insertIntoBST(TreeNode root, int val) {
        if (root == null) return new TreeNode(val);
        if (val < root.val) root.left = insertIntoBST(root.left, val);
        else root.right = insertIntoBST(root.right, val);
        return root;
    }
}`,
  "s14-delete_node": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public TreeNode deleteNode(TreeNode root, int key) {
        if (root == null) return null;
        if (key < root.val) root.left = deleteNode(root.left, key);
        else if (key > root.val) root.right = deleteNode(root.right, key);
        else {
            if (root.left == null) return root.right;
            if (root.right == null) return root.left;
            TreeNode succ = root.right;
            while (succ.left != null) succ = succ.left;
            root.val = succ.val;
            root.right = deleteNode(root.right, succ.val);
        }
        return root;
    }
}`,
  "s14-validate_bst": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public boolean isValidBST(TreeNode root) {
        return check(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    private boolean check(TreeNode node, long low, long high) {
        if (node == null) return true;
        if (node.val <= low || node.val >= high) return false;
        return check(node.left, low, node.val) && check(node.right, node.val, high);
    }
}`,
  "s14-floor_ciel_bst": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public int[] floorCeil(TreeNode root, int key) {
        int floor = -1, ceil = -1;
        TreeNode cur = root;
        while (cur != null) {
            if (cur.val == key) {
                floor = ceil = key;
                break;
            }
            if (key < cur.val) {
                ceil = cur.val;
                cur = cur.left;
            } else {
                floor = cur.val;
                cur = cur.right;
            }
        }
        return new int[]{floor, ceil};
    }
}`,
  "s14-kth_smallest_element": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> st = new ArrayDeque<>();
        TreeNode cur = root;
        while (cur != null || !st.isEmpty()) {
            while (cur != null) {
                st.push(cur);
                cur = cur.left;
            }
            cur = st.pop();
            if (--k == 0) return cur.val;
            cur = cur.right;
        }
        return -1;
    }
}`,
  "s14-lca_bst": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        while (root != null) {
            if (p.val < root.val && q.val < root.val) root = root.left;
            else if (p.val > root.val && q.val > root.val) root = root.right;
            else return root;
        }
        return null;
    }
}`,

  /* ── Step 15: Graphs ──────────────────────────────────────────────────── */
  "s15-dfs_bfs": `import java.util.*;

// BFS and DFS over an adjacency list (vertices 0..n-1)
public class Solution {
    public List<Integer> bfs(List<List<Integer>> adj, int src) {
        List<Integer> order = new ArrayList<>();
        boolean[] visited = new boolean[adj.size()];
        Queue<Integer> q = new ArrayDeque<>();
        q.offer(src);
        visited[src] = true;
        while (!q.isEmpty()) {
            int u = q.poll();
            order.add(u);
            for (int v : adj.get(u)) {
                if (!visited[v]) {
                    visited[v] = true;
                    q.offer(v);
                }
            }
        }
        return order;
    }

    public List<Integer> dfs(List<List<Integer>> adj, int src) {
        List<Integer> order = new ArrayList<>();
        boolean[] visited = new boolean[adj.size()];
        Deque<Integer> st = new ArrayDeque<>();
        st.push(src);
        visited[src] = true;
        while (!st.isEmpty()) {
            int u = st.pop();
            order.add(u);
            List<Integer> nbrs = adj.get(u);
            for (int i = nbrs.size() - 1; i >= 0; i--) {
                int v = nbrs.get(i);
                if (!visited[v]) {
                    visited[v] = true;
                    st.push(v);
                }
            }
        }
        return order;
    }
}`,
  "s15-num_islands": `public class Solution {
    public int numIslands(char[][] grid) {
        int islands = 0;
        for (int i = 0; i < grid.length; i++) {
            for (int j = 0; j < grid[0].length; j++) {
                if (grid[i][j] == '1') {
                    islands++;
                    sink(grid, i, j);
                }
            }
        }
        return islands;
    }

    private void sink(char[][] grid, int i, int j) {
        if (i < 0 || j < 0 || i >= grid.length || j >= grid[0].length || grid[i][j] != '1') return;
        grid[i][j] = '0';
        sink(grid, i + 1, j);
        sink(grid, i - 1, j);
        sink(grid, i, j + 1);
        sink(grid, i, j - 1);
    }
}`,
  "s15-flood_fill": `public class Solution {
    public int[][] floodFill(int[][] image, int sr, int sc, int color) {
        int original = image[sr][sc];
        if (original != color) fill(image, sr, sc, original, color);
        return image;
    }

    private void fill(int[][] image, int r, int c, int original, int color) {
        if (r < 0 || c < 0 || r >= image.length || c >= image[0].length || image[r][c] != original) return;
        image[r][c] = color;
        fill(image, r + 1, c, original, color);
        fill(image, r - 1, c, original, color);
        fill(image, r, c + 1, original, color);
        fill(image, r, c - 1, original, color);
    }
}`,
  "s15-rotten_oranges": `import java.util.*;

public class Solution {
    public int orangesRotting(int[][] grid) {
        int m = grid.length, n = grid[0].length, fresh = 0;
        Queue<int[]> q = new ArrayDeque<>();
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) {
                if (grid[i][j] == 1) fresh++;
                else if (grid[i][j] == 2) q.offer(new int[]{i, j});
            }
        int minutes = 0;
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!q.isEmpty() && fresh > 0) {
            minutes++;
            for (int s = q.size(); s > 0; s--) {
                int[] cur = q.poll();
                for (int[] d : dirs) {
                    int r = cur[0] + d[0], c = cur[1] + d[1];
                    if (r >= 0 && c >= 0 && r < m && c < n && grid[r][c] == 1) {
                        grid[r][c] = 2;
                        fresh--;
                        q.offer(new int[]{r, c});
                    }
                }
            }
        }
        return fresh == 0 ? minutes : -1;
    }
}`,
  "s15-course_scheduler": `import java.util.*;

public class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        int[] indeg = new int[numCourses];
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        for (int[] p : prerequisites) {
            adj.get(p[1]).add(p[0]);
            indeg[p[0]]++;
        }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.offer(i);
        int done = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            done++;
            for (int v : adj.get(u)) {
                if (--indeg[v] == 0) q.offer(v);
            }
        }
        return done == numCourses;
    }
}`,
  "s15-dijkstra": `import java.util.*;

// edges: {from, to, weight}
public class Solution {
    public int[] dijkstra(int n, List<int[]>[] adj, int src) {
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[src] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[1]));
        pq.offer(new int[]{src, 0});
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int u = cur[0], d = cur[1];
            if (d > dist[u]) continue;
            for (int[] e : adj[u]) {
                int v = e[0], w = e[1];
                if (dist[v] > d + w) {
                    dist[v] = d + w;
                    pq.offer(new int[]{v, dist[v]});
                }
            }
        }
        return dist;
    }
}`,
  "s15-prims": `import java.util.*;

// edges: {u, v, w} undirected. Returns MST total weight.
public class Solution {
    public int primsMST(int n, List<int[]>[] adj) {
        boolean[] inMST = new boolean[n];
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[2]));
        pq.offer(new int[]{0, -1, 0});
        int totalWeight = 0, taken = 0;
        while (!pq.isEmpty()) {
            int[] e = pq.poll();
            int u = e[0], w = e[2];
            if (inMST[u]) continue;
            inMST[u] = true;
            totalWeight += w;
            taken++;
            for (int[] edge : adj[u]) {
                if (!inMST[edge[0]]) pq.offer(edge);
            }
        }
        return taken == n ? totalWeight : -1;
    }
}`,
  "s15-disjoint_set": `public class DisjointSet {
    private final int[] parent;
    private final int[] rank;

    public DisjointSet(int n) {
        parent = new int[n];
        rank = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
    }

    public int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }

    public boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (rank[ra] < rank[rb]) {
            int t = ra; ra = rb; rb = t;
        }
        parent[rb] = ra;
        if (rank[ra] == rank[rb]) rank[ra]++;
        return true;
    }
}`,

  /* ── Step 16: DP essentials ───────────────────────────────────────────── */
  "s16-fibonacci": `public class Solution {
    public int fib(int n) {
        if (n <= 1) return n;
        int[] dp = new int[n + 1];
        dp[1] = 1;
        for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
        return dp[n];
    }
}`,
  "s16-climbing_stairs": `public class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n;
        int a = 1, b = 2;
        for (int i = 3; i <= n; i++) {
            int c = a + b;
            a = b;
            b = c;
        }
        return b;
    }
}`,
  "s16-frog_jump": `public class Solution {
    public static int frogJump(int height) {
        int n = height.length;
        int prev2 = 0, prev1 = Math.abs(height[1] - height[0]);
        for (int i = 2; i < n; i++) {
            int cur = Math.min(prev1 + Math.abs(height[i] - height[i - 1]),
                               prev2 + Math.abs(height[i] - height[i - 2]));
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
}`,
  "s16-house_robber": `public class Solution {
    public int rob(int[] nums) {
        int prev2 = 0, prev1 = 0;
        for (int x : nums) {
            int cur = Math.max(prev1, prev2 + x);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
}`,
  "s16-house_robber2": `public class Solution {
    public int rob(int[] nums) {
        if (nums.length == 1) return nums[0];
        return Math.max(robRange(nums, 0, nums.length - 2), robRange(nums, 1, nums.length - 1));
    }

    private int robRange(int[] nums, int lo, int hi) {
        int prev2 = 0, prev1 = 0;
        for (int i = lo; i <= hi; i++) {
            int cur = Math.max(prev1, prev2 + nums[i]);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
}`,
  "s16-unique_path": `public class Solution {
    public int uniquePaths(int m, int n) {
        int[] row = new int[n];
        java.util.Arrays.fill(row, 1);
        for (int i = 1; i < m; i++) {
            for (int j = 1; j < n; j++) row[j] += row[j - 1];
        }
        return row[n - 1];
    }
}`,
  "s16-minimum_path_sum": `public class Solution {
    public int minPathSum(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        for (int i = 1; i < m; i++) grid[i][0] += grid[i - 1][0];
        for (int j = 1; j < n; j++) grid[0][j] += grid[0][j - 1];
        for (int i = 1; i < m; i++)
            for (int j = 1; j < n; j++)
                grid[i][j] += Math.min(grid[i - 1][j], grid[i][j - 1]);
        return grid[m - 1][n - 1];
    }
}`,
  "s16-01knapsack": `public class Solution {
    public int knapsack(int[] weights, int[] values, int capacity) {
        int n = weights.length;
        int[] dp = new int[capacity + 1];
        for (int i = 0; i < n; i++) {
            for (int w = capacity; w >= weights[i]; w--) {
                dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);
            }
        }
        return dp[capacity];
    }
}`,
  "s16-coin_change": `public class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        java.util.Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int i = 1; i <= amount; i++) {
            for (int c : coins) {
                if (i - c >= 0) dp[i] = Math.min(dp[i], dp[i - c] + 1);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`,
  "s16-subset_sum_equal_target": `public class Solution {
    public boolean subsetSum(int[] arr, int target) {
        boolean[] dp = new boolean[target + 1];
        dp[0] = true;
        for (int x : arr) {
            for (int s = target; s >= x; s--) {
                if (dp[s - x]) dp[s] = true;
            }
        }
        return dp[target];
    }
}`,
  "s16-longes_common_subsequence": `public class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int m = text1.length(), n = text2.length();
        int[] prev = new int[n + 1], cur = new int[n + 1];
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                cur[j] = text1.charAt(i - 1) == text2.charAt(j - 1)
                    ? prev[j - 1] + 1
                    : Math.max(prev[j], cur[j - 1]);
            }
            int[] t = prev; prev = cur; cur = t;
        }
        return prev[n];
    }
}`,
  "s16-edit_distance": `public class Solution {
    public int minDistance(String word1, String word2) {
        int m = word1.length(), n = word2.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (word1.charAt(i - 1) == word2.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1];
                else dp[i][j] = 1 + Math.min(dp[i - 1][j], Math.min(dp[i][j - 1], dp[i - 1][j - 1]));
            }
        }
        return dp[m][n];
    }
}`,
  "s16-best_time_to_buy_and_sell_stock": `public class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE, best = 0;
        for (int p : prices) {
            minPrice = Math.min(minPrice, p);
            best = Math.max(best, p - minPrice);
        }
        return best;
    }
}`,
  "s16-longest_increasing_subsequence": `import java.util.*;

public class Solution {
    public int lengthOfLIS(int[] nums) {
        List<Integer> tails = new ArrayList<>();
        for (int x : nums) {
            int idx = Collections.binarySearch(tails, x);
            if (idx < 0) idx = -idx - 1;
            if (idx == tails.size()) tails.add(x);
            else tails.set(idx, x);
        }
        return tails.size();
    }
}`,

  /* ── Step 17: Tries ───────────────────────────────────────────────────── */
  "s17-implement_trie": `public class Trie {
    private static class Node {
        Node[] children = new Node[26];
        boolean isEnd;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            if (node.children[i] == null) node.children[i] = new Node();
            node = node.children[i];
        }
        node.isEnd = true;
    }

    public boolean search(String word) {
        Node node = walk(word);
        return node != null && node.isEnd;
    }

    public boolean startsWith(String prefix) {
        return walk(prefix) != null;
    }

    private Node walk(String s) {
        Node node = root;
        for (char c : s.toCharArray()) {
            node = node.children[c - 'a'];
            if (node == null) return null;
        }
        return node;
    }
}`,

  /* ── Step 18: Strings (hard) ──────────────────────────────────────────── */
  "s18-count_and_say": `public class Solution {
    public String countAndSay(int n) {
        String current = "1";
        for (int round = 1; round < n; round++) {
            StringBuilder next = new StringBuilder();
            for (int i = 0; i < current.length(); i++) {
                int count = 1;
                while (i + 1 < current.length() && current.charAt(i) == current.charAt(i + 1)) {
                    count++;
                    i++;
                }
                next.append(count).append(current.charAt(i));
            }
            current = next.toString();
        }
        return current;
    }
}`,
  "s18-min_number_bracket_reversal": `public class Solution {
    public int minReversals(String expr) {
        if (expr.length() % 2 != 0) return -1;
        int open = 0, reversals = 0;
        for (char c : expr.toCharArray()) {
            if (c == '{') open++;
            else if (open > 0) open--;
            else reversals++;
        }
        return reversals + open / 2;
    }
}`,
};
