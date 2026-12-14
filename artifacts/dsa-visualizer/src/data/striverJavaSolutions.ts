/**
 * Java solutions for every Striver A2Z sheet question (402/402), keyed by
 * the generated question id (see striverSheet.ts / gen-striver-sheet.mjs).
 * The reference C++ solution from the sheet repo is shown alongside on
 * each solution page.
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

  /* ── Step 4 (remaining): binary search on answers / 2D ────────────────── */
  "s4-find_smallest_divisor_threshold": `public class Solution {
    public int smallestDivisor(int[] nums, int threshold) {
        int lo = 1, hi = nums[0];
        for (int x : nums) hi = Math.max(hi, x);
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (sumDivided(nums, mid) <= threshold) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    private int sumDivided(int[] nums, int d) {
        long sum = 0;
        for (int x : nums) sum += (x + d - 1) / d;
        return (int) sum;
    }
}`,
  "s4-kth_element_of_2_sorted_arrays": `public class Solution {
    public static int kthElement(int[] a, int[] b, int k) {
        if (a.length > b.length) return kthElement(b, a, k);
        int lo = Math.max(0, k - b.length), hi = Math.min(k, a.length);
        while (lo <= hi) {
            int cutA = (lo + hi) / 2;
            int cutB = k - cutA;
            int leftA = cutA > 0 ? a[cutA - 1] : Integer.MIN_VALUE;
            int rightA = cutA < a.length ? a[cutA] : Integer.MAX_VALUE;
            int leftB = cutB > 0 ? b[cutB - 1] : Integer.MIN_VALUE;
            int rightB = cutB < b.length ? b[cutB] : Integer.MAX_VALUE;
            if (leftA <= rightB && leftB <= rightA) return Math.max(leftA, leftB);
            if (leftA > rightB) hi = cutA - 1;
            else lo = cutA + 1;
        }
        return -1;
    }
}`,
  "s4-median_2_sorted_arr": `public class Solution {
    public double findMedianSortedArrays(int[] a, int[] b) {
        if (a.length > b.length) return findMedianSortedArrays(b, a);
        int m = a.length, n = b.length, lo = 0, hi = m;
        while (lo <= hi) {
            int cutA = (lo + hi) / 2;
            int cutB = (m + n + 1) / 2 - cutA;
            int leftA = cutA == 0 ? Integer.MIN_VALUE : a[cutA - 1];
            int rightA = cutA == m ? Integer.MAX_VALUE : a[cutA];
            int leftB = cutB == 0 ? Integer.MIN_VALUE : b[cutB - 1];
            int rightB = cutB == n ? Integer.MAX_VALUE : b[cutB];
            if (leftA <= rightB && leftB <= rightA) {
                return (m + n) % 2 == 0
                    ? (Math.max(leftA, leftB) + Math.min(rightA, rightB)) / 2.0
                    : Math.max(leftA, leftB);
            }
            if (leftA > rightB) hi = cutA - 1;
            else lo = cutA + 1;
        }
        return 0.0;
    }
}`,
  "s4-minimize_max_dist_gas_station": `public class Solution {
    public static double minimiseMaxDistance(int[] stations, int k) {
        double lo = 0, hi = 0;
        for (int i = 1; i < stations.length; i++) hi = Math.max(hi, stations[i] - stations[i - 1]);
        while (hi - lo > 1e-6) {
            double mid = (lo + hi) / 2;
            if (segmentsNeeded(stations, mid) <= k) hi = mid;
            else lo = mid;
        }
        return hi;
    }

    private static int segmentsNeeded(int[] stations, double dist) {
        int needed = 0;
        for (int i = 1; i < stations.length; i++) {
            double gap = stations[i] - stations[i - 1];
            needed += (int) Math.ceil(gap / dist) - 1;
        }
        return needed;
    }
}`,
  "s4-nth_root_num": `public class Solution {
    public static int nthRoot(int n, int m) {
        int lo = 1, hi = m;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            long p = pow(mid, n);
            if (p == m) return mid;
            if (p < m) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }

    private static long pow(int base, int exp) {
        long result = 1;
        while (exp > 0) {
            if ((exp & 1) == 1) result *= base;
            base *= base;
            if (result > Integer.MAX_VALUE && exp > 1) return Long.MAX_VALUE;
            exp >>= 1;
        }
        return result;
    }
}`,
  "s4-find_peak_element_2": `public class Solution {
    public int[] findPeakGrid(int[][] mat) {
        int m = mat.length, n = mat[0].length, lo = 0, hi = n - 1;
        while (lo <= hi) {
            int col = (lo + hi) / 2;
            int row = 0;
            for (int i = 1; i < m; i++) if (mat[i][col] > mat[row][col]) row = i;
            int left = col > 0 ? mat[row][col - 1] : -1;
            int right = col < n - 1 ? mat[row][col + 1] : -1;
            if (mat[row][col] > left && mat[row][col] > right) return new int[]{row, col};
            if (left > mat[row][col]) hi = col - 1;
            else lo = col + 1;
        }
        return new int[]{-1, -1};
    }
}`,
  "s4-matrix_median": `public class Solution {
    public int matrixMedian(int[][] mat) {
        int lo = 1, hi = mat[0][mat[0].length - 1], need = (mat.length * mat[0].length + 1) / 2;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (countLessEqual(mat, mid) >= need) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    private int countLessEqual(int[][] mat, int mid) {
        int count = 0;
        for (int[] row : mat) {
            int lo = 0, hi = row.length;
            while (lo < hi) {
                int m = (lo + hi) / 2;
                if (row[m] <= mid) lo = m + 1;
                else hi = m;
            }
            count += lo;
        }
        return count;
    }
}`,

  /* ── Step 6: Linked lists ─────────────────────────────────────────────── */
  "s6-intro_ll": `import java.util.*;

// class ListNode { int val; ListNode next; }
public class Solution {
    public static ListNode buildList(int[] arr) {
        ListNode dummy = new ListNode(0);
        ListNode cur = dummy;
        for (int x : arr) {
            cur.next = new ListNode(x);
            cur = cur.next;
        }
        return dummy.next;
    }

    public static List<Integer> toList(ListNode head) {
        List<Integer> out = new ArrayList<>();
        for (ListNode c = head; c != null; c = c.next) out.add(c.val);
        return out;
    }
}`,
  "s6-intro_dll": `import java.util.*;

public class Solution {
    static class DNode {
        int val;
        DNode prev, next;
        DNode(int v) { val = v; }
    }

    public static DNode buildDll(int[] arr) {
        DNode head = null, tail = null;
        for (int x : arr) {
            DNode node = new DNode(x);
            if (head == null) {
                head = tail = node;
            } else {
                tail.next = node;
                node.prev = tail;
                tail = node;
            }
        }
        return head;
    }

    public static List<Integer> traverseForward(DNode head) {
        List<Integer> out = new ArrayList<>();
        for (DNode c = head; c != null; c = c.next) out.add(c.val);
        return out;
    }
}`,
  "s6-insert_head_ll": `// class ListNode { int val; ListNode next; }
public class Solution {
    public static ListNode insertAtHead(ListNode head, int val) {
        ListNode node = new ListNode(val);
        node.next = head;
        return node;
    }
}`,
  "s6-delete_node_ll": `// class ListNode { int val; ListNode next; }
// Deletes the given node (not the tail) without its predecessor.
public class Solution {
    public void deleteNode(ListNode node) {
        node.val = node.next.val;
        node.next = node.next.next;
    }
}`,
  "s6-middle_linked_list": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode middleNode(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }
}`,
  "s6-reverse_linked_list": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null, cur = head;
        while (cur != null) {
            ListNode next = cur.next;
            cur.next = prev;
            prev = cur;
            cur = next;
        }
        return prev;
    }
}`,
  "s6-reverse_ll_recursive": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode reverseListRecursive(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode newHead = reverseListRecursive(head.next);
        head.next.next = head;
        head.next = null;
        return newHead;
    }
}`,
  "s6-linked_list_cycle": `// class ListNode { int val; ListNode next; }
public class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }
}`,
  "s6-linked_list_cycle2": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode detectCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) break;
        }
        if (fast == null || fast.next == null) return null;
        slow = head;
        while (slow != fast) {
            slow = slow.next;
            fast = fast.next;
        }
        return slow;
    }
}`,
  "s6-length_loop_ll": `// class ListNode { int val; ListNode next; }
public class Solution {
    public static int loopLength(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                int len = 1;
                for (ListNode c = fast.next; c != fast; c = c.next) len++;
                return len;
            }
        }
        return 0;
    }
}`,
  "s6-odd_even_ll": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode oddEvenList(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode odd = head, evenHead = head.next, even = evenHead;
        while (even != null && even.next != null) {
            odd.next = even.next;
            odd = odd.next;
            even.next = odd.next;
            even = even.next;
        }
        odd.next = evenHead;
        return head;
    }
}`,
  "s6-remove_nth_node_from_endlist": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0);
        dummy.next = head;
        ListNode fast = dummy, slow = dummy;
        for (int i = 0; i <= n; i++) fast = fast.next;
        while (fast != null) {
            fast = fast.next;
            slow = slow.next;
        }
        slow.next = slow.next.next;
        return dummy.next;
    }
}`,
  "s6-add_2_numbers_ll": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0);
        ListNode cur = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int sum = carry
                + (l1 == null ? 0 : l1.val)
                + (l2 == null ? 0 : l2.val);
            carry = sum / 10;
            cur.next = new ListNode(sum % 10);
            cur = cur.next;
            if (l1 != null) l1 = l1.next;
            if (l2 != null) l2 = l2.next;
        }
        return dummy.next;
    }
}`,
  "s6-add_1_to_ll": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode addOne(ListNode head) {
        ListNode rev = reverse(head);
        int carry = 1;
        ListNode cur = rev, lastNonNine = null;
        while (cur != null) {
            int sum = cur.val + carry;
            cur.val = sum % 10;
            carry = sum / 10;
            if (cur.val != 9) lastNonNine = cur;
            cur = cur.next;
        }
        head = reverse(rev);
        if (carry > 0) {
            ListNode node = new ListNode(1);
            node.next = head;
            head = node;
        }
        return head;
    }

    private ListNode reverse(ListNode head) {
        ListNode prev = null, cur = head;
        while (cur != null) {
            ListNode next = cur.next;
            cur.next = prev;
            prev = cur;
            cur = next;
        }
        return prev;
    }
}`,
  "s6-delete_middle_node": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode deleteMiddle(ListNode head) {
        if (head == null || head.next == null) return null;
        ListNode slow = head, fast = head.next.next, prev = head;
        while (fast != null && fast.next != null) {
            prev = slow;
            slow = slow.next;
            fast = fast.next.next;
        }
        prev.next = slow.next;
        return head;
    }
}`,
  "s6-intersection_2_ll": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        ListNode a = headA, b = headB;
        while (a != b) {
            a = a == null ? headB : a.next;
            b = b == null ? headA : b.next;
        }
        return a;
    }
}`,
  "s6-palindrome_ll": `// class ListNode { int val; ListNode next; }
public class Solution {
    public boolean isPalindrome(ListNode head) {
        if (head == null || head.next == null) return true;
        ListNode slow = head, fast = head, prev = null;
        while (fast != null && fast.next != null) {
            prev = slow;
            slow = slow.next;
            fast = fast.next.next;
        }
        ListNode second = reverse(slow);
        ListNode first = head;
        boolean ok = true;
        ListNode c2 = second;
        while (c2 != null) {
            if (first.val != c2.val) {
                ok = false;
                break;
            }
            first = first.next;
            c2 = c2.next;
        }
        if (prev != null) prev.next = reverse(second);
        return ok;
    }

    private ListNode reverse(ListNode head) {
        ListNode p = null, c = head;
        while (c != null) {
            ListNode n = c.next;
            c.next = p;
            p = c;
            c = n;
        }
        return p;
    }
}`,
  "s6-sort_0_1_2_brute": `import java.util.*;

// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode sort012Brute(ListNode head) {
        List<Integer> vals = new ArrayList<>();
        for (ListNode c = head; c != null; c = c.next) vals.add(c.val);
        Collections.sort(vals);
        ListNode cur = head;
        for (int v : vals) {
            cur.val = v;
            cur = cur.next;
        }
        return head;
    }
}`,
  "s6-sort_0_1_2_optimised": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode sort012(ListNode head) {
        ListNode zeroHead = new ListNode(0), oneHead = new ListNode(0), twoHead = new ListNode(0);
        ListNode zero = zeroHead, one = oneHead, two = twoHead;
        for (ListNode c = head; c != null; c = c.next) {
            if (c.val == 0) {
                zero.next = c;
                zero = c;
            } else if (c.val == 1) {
                one.next = c;
                one = c;
            } else {
                two.next = c;
                two = c;
            }
        }
        zero.next = oneHead.next != null ? oneHead.next : twoHead.next;
        one.next = twoHead.next;
        two.next = null;
        return zeroHead.next != null ? zeroHead.next : oneHead.next != null ? oneHead.next : twoHead.next;
    }
}`,
  "s6-sort_list_better": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode slow = head, fast = head.next, prev = null;
        while (fast != null && fast.next != null) {
            prev = slow;
            slow = slow.next;
            fast = fast.next.next;
        }
        prev.next = null;
        return merge(sortList(head), sortList(slow));
    }

    private ListNode merge(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), cur = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) {
                cur.next = a;
                a = a.next;
            } else {
                cur.next = b;
                b = b.next;
            }
            cur = cur.next;
        }
        cur.next = a != null ? a : b;
        return dummy.next;
    }
}`,
  "s6-rotate_list": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode rotateRight(ListNode head, int k) {
        if (head == null || head.next == null || k == 0) return head;
        ListNode tail = head;
        int len = 1;
        while (tail.next != null) {
            tail = tail.next;
            len++;
        }
        k %= len;
        if (k == 0) return head;
        tail.next = head;
        ListNode cut = head;
        for (int i = 1; i < len - k; i++) cut = cut.next;
        ListNode newHead = cut.next;
        cut.next = null;
        return newHead;
    }
}`,
  "s6-reverse_nodes_k_group": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        ListNode dummy = new ListNode(0);
        dummy.next = head;
        ListNode groupPrev = dummy;
        while (true) {
            ListNode kth = groupPrev;
            for (int i = 0; i < k && kth != null; i++) kth = kth.next;
            if (kth == null) break;
            ListNode groupNext = kth.next;
            ListNode prev = groupNext, cur = groupPrev.next;
            while (cur != groupNext) {
                ListNode next = cur.next;
                cur.next = prev;
                prev = cur;
                cur = next;
            }
            ListNode tail = groupPrev.next;
            groupPrev.next = kth;
            groupPrev = tail;
        }
        return dummy.next;
    }
}`,
  "s6-reverse_ll_in_group_given_size": `// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode reverseKGroupRecursive(ListNode head, int k) {
        ListNode cur = head;
        for (int i = 0; i < k; i++) {
            if (cur == null) return head;
            cur = cur.next;
        }
        ListNode prev = reverseKGroupRecursive(cur, k);
        cur = head;
        for (int i = 0; i < k; i++) {
            ListNode next = cur.next;
            cur.next = prev;
            prev = cur;
            cur = next;
        }
        return prev;
    }
}`,
  "s6-copy_list_with_random_pointer": `import java.util.*;

// class RandomListNode { int val; RandomListNode next, random; }
public class Solution {
    public RandomListNode copyRandomList(RandomListNode head) {
        if (head == null) return null;
        Map<RandomListNode, RandomListNode> map = new HashMap<>();
        for (RandomListNode c = head; c != null; c = c.next) {
            map.put(c, new RandomListNode(c.val));
        }
        for (RandomListNode c = head; c != null; c = c.next) {
            map.get(c).next = map.get(c.next);
            map.get(c).random = map.get(c.random);
        }
        return map.get(head);
    }
}`,
  "s6-flatening_of_ll": `// class FlatNode { int val; FlatNode next, bottom; }
public class Solution {
    public FlatNode flatten(FlatNode root) {
        if (root == null || root.next == null) return root;
        return merge(root, flatten(root.next));
    }

    private FlatNode merge(FlatNode a, FlatNode b) {
        if (a == null) return b;
        if (b == null) return a;
        FlatNode result;
        if (a.val < b.val) {
            result = a;
            result.bottom = merge(a.bottom, b);
        } else {
            result = b;
            result.bottom = merge(a, b.bottom);
        }
        return result;
    }
}`,
  "s6-delete_all_occurences_target": `public class Solution {
    static class DNode {
        int val;
        DNode prev, next;
        DNode(int v) { val = v; }
    }

    public static DNode deleteAllOccurrences(DNode head, int target) {
        DNode cur = head;
        while (cur != null) {
            DNode next = cur.next;
            if (cur.val == target) {
                if (cur.prev != null) cur.prev.next = cur.next;
                else head = cur.next;
                if (cur.next != null) cur.next.prev = cur.prev;
            }
            cur = next;
        }
        return head;
    }
}`,
  "s6-remove_duplicates_sorted_dll": `public class Solution {
    static class DNode {
        int val;
        DNode prev, next;
        DNode(int v) { val = v; }
    }

    public static DNode removeDuplicates(DNode head) {
        for (DNode cur = head; cur != null; cur = cur.next) {
            while (cur.next != null && cur.next.val == cur.val) {
                DNode dup = cur.next;
                cur.next = dup.next;
                if (dup.next != null) dup.next.prev = cur;
            }
        }
        return head;
    }
}`,
  "s6-pair_with_sum_dll": `import java.util.*;

public class Solution {
    static class DNode {
        int val;
        DNode prev, next;
        DNode(int v) { val = v; }
    }

    public static List<List<Integer>> findPairs(DNode head, int target) {
        List<List<Integer>> result = new ArrayList<>();
        if (head == null) return result;
        DNode left = head, right = head;
        while (right.next != null) right = right.next;
        while (left != right && left.prev != right) {
            int sum = left.val + right.val;
            if (sum == target) {
                result.add(List.of(left.val, right.val));
                left = left.next;
                right = right.prev;
            } else if (sum < target) left = left.next;
            else right = right.prev;
        }
        return result;
    }
}`,

  /* ── Step 7 (remaining): recursion patterns ───────────────────────────── */
  "s7-count_good_numbers": `public class Solution {
    private static final long MOD = 1_000_000_007L;

    public int countGoodNumbers(long n) {
        long evenPositions = (n + 1) / 2;
        long oddPositions = n / 2;
        return (int) (pow(5, evenPositions) * pow(4, oddPositions) % MOD);
    }

    private long pow(long base, long exp) {
        long result = 1;
        while (exp > 0) {
            if ((exp & 1) == 1) result = result * base % MOD;
            base = base * base % MOD;
            exp >>= 1;
        }
        return result;
    }
}`,
  "s7-recusive_implement_stoi": `public class Solution {
    public int myAtoiRecursive(String s) {
        return parse(s.trim(), 0, 1, 0L);
    }

    private int parse(String s, int i, int sign, long value) {
        if (i >= s.length() || !Character.isDigit(s.charAt(i))) {
            return (int) (sign * value);
        }
        value = value * 10 + (s.charAt(i) - '0');
        if (sign * value > Integer.MAX_VALUE) return Integer.MAX_VALUE;
        if (sign * value < Integer.MIN_VALUE) return Integer.MIN_VALUE;
        return parse(s, i + 1, sign, value);
    }
}`,
  "s7-combination_sum2": `import java.util.*;

public class Solution {
    public List<List<Integer>> combinationSum2(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> out = new ArrayList<>();
        backtrack(candidates, 0, target, new ArrayList<>(), out);
        return out;
    }

    private void backtrack(int[] cand, int idx, int remain, List<Integer> cur, List<List<Integer>> out) {
        if (remain == 0) {
            out.add(new ArrayList<>(cur));
            return;
        }
        for (int i = idx; i < cand.length && cand[i] <= remain; i++) {
            if (i > idx && cand[i] == cand[i - 1]) continue;
            cur.add(cand[i]);
            backtrack(cand, i + 1, remain - cand[i], cur, out);
            cur.remove(cur.size() - 1);
        }
    }
}`,
  "s7-combination_sum_3": `import java.util.*;

public class Solution {
    public List<List<Integer>> combinationSum3(int k, int n) {
        List<List<Integer>> out = new ArrayList<>();
        backtrack(1, k, n, new ArrayList<>(), out);
        return out;
    }

    private void backtrack(int start, int k, int remain, List<Integer> cur, List<List<Integer>> out) {
        if (k == 0 && remain == 0) {
            out.add(new ArrayList<>(cur));
            return;
        }
        if (k == 0 || remain <= 0) return;
        for (int i = start; i <= 9; i++) {
            cur.add(i);
            backtrack(i + 1, k - 1, remain - i, cur, out);
            cur.remove(cur.size() - 1);
        }
    }
}`,
  "s7-count_all_subsequence_count_k": `public class Solution {
    public static int countSubsequencesWithSumK(int[] arr, int k) {
        return count(arr, 0, k);
    }

    private static int count(int[] arr, int idx, int remain) {
        if (idx == arr.length) return remain == 0 ? 1 : 0;
        int take = count(arr, idx + 1, remain - arr[idx]);
        int skip = count(arr, idx + 1, remain);
        return take + skip;
    }
}`,
  "s7-generate_binary_strings": `import java.util.*;

public class Solution {
    public static List<String> generateBinaryStrings(int n) {
        List<String> out = new ArrayList<>();
        build(n, "", out);
        return out;
    }

    private static void build(int remaining, String cur, List<String> out) {
        if (remaining == 0) {
            out.add(cur);
            return;
        }
        build(remaining - 1, cur + "0", out);
        if (cur.isEmpty() || cur.charAt(cur.length() - 1) != '1') {
            build(remaining - 1, cur + "1", out);
        }
    }
}`,
  "s7-letter_combination_phone_num": `import java.util.*;

public class Solution {
    private static final String[] KEYS = {
        "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"
    };

    public List<String> letterCombinations(String digits) {
        List<String> out = new ArrayList<>();
        if (!digits.isEmpty()) build(digits, 0, new StringBuilder(), out);
        return out;
    }

    private void build(String digits, int idx, StringBuilder cur, List<String> out) {
        if (idx == digits.length()) {
            out.add(cur.toString());
            return;
        }
        for (char c : KEYS[digits.charAt(idx) - '0'].toCharArray()) {
            cur.append(c);
            build(digits, idx + 1, cur, out);
            cur.deleteCharAt(cur.length() - 1);
        }
    }
}`,
  "s7-pattern_subsequencecopy": `import java.util.*;

public class Solution {
    public static List<List<Integer>> subsequences(int[] arr) {
        List<List<Integer>> out = new ArrayList<>();
        generate(0, arr, new ArrayList<>(), out);
        return out;
    }

    private static void generate(int idx, int[] arr, List<Integer> cur, List<List<Integer>> out) {
        if (idx == arr.length) {
            out.add(new ArrayList<>(cur));
            return;
        }
        cur.add(arr[idx]);
        generate(idx + 1, arr, cur, out);
        cur.remove(cur.size() - 1);
        generate(idx + 1, arr, cur, out);
    }
}`,
  "s7-sum_subsets_1": `import java.util.*;

public class Solution {
    public List<Integer> subsetSums(int[] arr) {
        List<Integer> out = new ArrayList<>();
        generate(0, arr, 0, out);
        return out;
    }

    private void generate(int idx, int[] arr, int sum, List<Integer> out) {
        if (idx == arr.length) {
            out.add(sum);
            return;
        }
        generate(idx + 1, arr, sum + arr[idx], out);
        generate(idx + 1, arr, sum, out);
    }
}`,
  "s7-sum_subsets_2": `import java.util.*;

public class Solution {
    public static List<Integer> subsetSumsSorted(int[] arr) {
        List<Integer> out = new ArrayList<>();
        generate(0, arr, 0, out);
        Collections.sort(out);
        return out;
    }

    private static void generate(int idx, int[] arr, int sum, List<Integer> out) {
        if (idx == arr.length) {
            out.add(sum);
            return;
        }
        generate(idx + 1, arr, sum + arr[idx], out);
        generate(idx + 1, arr, sum, out);
    }
}`,
  "s7-palindrome_partioning": `import java.util.*;

public class Solution {
    public List<List<String>> partition(String s) {
        List<List<String>> out = new ArrayList<>();
        backtrack(s, 0, new ArrayList<>(), out);
        return out;
    }

    private void backtrack(String s, int start, List<String> cur, List<List<String>> out) {
        if (start == s.length()) {
            out.add(new ArrayList<>(cur));
            return;
        }
        for (int end = start; end < s.length(); end++) {
            if (isPalindrome(s, start, end)) {
                cur.add(s.substring(start, end + 1));
                backtrack(s, end + 1, cur, out);
                cur.remove(cur.size() - 1);
            }
        }
    }

    private boolean isPalindrome(String s, int lo, int hi) {
        while (lo < hi) {
            if (s.charAt(lo++) != s.charAt(hi--)) return false;
        }
        return true;
    }
}`,
  "s7-rat_in_maze": `import java.util.*;

public class Solution {
    public static List<String> ratInMaze(int[][] maze) {
        List<String> out = new ArrayList<>();
        int n = maze.length;
        if (maze[0][0] == 1) {
            boolean[][] visited = new boolean[n][n];
            visited[0][0] = true;
            search(maze, 0, 0, "", visited, out);
        }
        Collections.sort(out);
        return out;
    }

    private static void search(int[][] maze, int r, int c, String path, boolean[][] vis, List<String> out) {
        int n = maze.length;
        if (r == n - 1 && c == n - 1) {
            out.add(path.isEmpty() ? "" : path);
            return;
        }
        int[] dr = {1, 0, 0, -1};
        int[] dc = {0, -1, 1, 0};
        String[] dir = {"D", "L", "R", "U"};
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nc >= 0 && nr < n && nc < n && maze[nr][nc] == 1 && !vis[nr][nc]) {
                vis[nr][nc] = true;
                search(maze, nr, nc, path + dir[k], vis, out);
                vis[nr][nc] = false;
            }
        }
    }
}`,
  "s7-sudoku_solver": `public class Solution {
    public void solveSudoku(char[][] board) {
        solve(board);
    }

    private boolean solve(char[][] board) {
        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                if (board[r][c] == '.') {
                    for (char d = '1'; d <= '9'; d++) {
                        if (isSafe(board, r, c, d)) {
                            board[r][c] = d;
                            if (solve(board)) return true;
                            board[r][c] = '.';
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    private boolean isSafe(char[][] board, int row, int col, char d) {
        for (int i = 0; i < 9; i++) {
            if (board[row][i] == d || board[i][col] == d) return false;
            int br = 3 * (row / 3) + i / 3, bc = 3 * (col / 3) + i % 3;
            if (board[br][bc] == d) return false;
        }
        return true;
    }
}`,
  "s7-word_search": `public class Solution {
    public boolean exist(char[][] board, String word) {
        int m = board.length, n = board[0].length;
        boolean[][] visited = new boolean[m][n];
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (search(board, word, i, j, 0, visited)) return true;
            }
        }
        return false;
    }

    private boolean search(char[][] board, String word, int r, int c, int idx, boolean[][] vis) {
        if (idx == word.length()) return true;
        if (r < 0 || c < 0 || r >= board.length || c >= board[0].length) return false;
        if (vis[r][c] || board[r][c] != word.charAt(idx)) return false;
        vis[r][c] = true;
        boolean found = search(board, word, r + 1, c, idx + 1, vis)
            || search(board, word, r - 1, c, idx + 1, vis)
            || search(board, word, r, c + 1, idx + 1, vis)
            || search(board, word, r, c - 1, idx + 1, vis);
        vis[r][c] = false;
        return found;
    }
}`,

  /* ── Step 8 (remaining): bits & maths ─────────────────────────────────── */
  "s8-divide_integer_without_operater": `public class Solution {
    public int divide(int dividend, int divisor) {
        if (dividend == Integer.MIN_VALUE && divisor == -1) return Integer.MAX_VALUE;
        boolean negative = (dividend < 0) != (divisor < 0);
        long a = Math.abs((long) dividend);
        long b = Math.abs((long) divisor);
        long result = 0;
        while (a >= b) {
            long temp = b, count = 1;
            while (a >= (temp << 1)) {
                temp <<= 1;
                count <<= 1;
            }
            a -= temp;
            result += count;
        }
        return (int) (negative ? -result : result);
    }
}`,
  "s8-pow_x_n": `public class Solution {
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
  "s8-prime_factorization_num": `import java.util.*;

public class Solution {
    public static List<Integer> primeFactors(int n) {
        List<Integer> factors = new ArrayList<>();
        for (int p = 2; p * p <= n; p++) {
            while (n % p == 0) {
                factors.add(p);
                n /= p;
            }
        }
        if (n > 1) factors.add(n);
        return factors;
    }
}`,
  "s8-prime_factorization_seive_way": `import java.util.*;

public class Solution {
    public static int[] smallestPrimeFactorSieve(int n) {
        int[] spf = new int[n + 1];
        for (int i = 2; i <= n; i++) {
            if (spf[i] == 0) {
                spf[i] = i;
                if ((long) i * i <= n) {
                    for (long j = (long) i * i; j <= n; j += i) {
                        if (spf[j] == 0) spf[j] = i;
                    }
                }
            }
        }
        spf[1] = 1;
        return spf;
    }

    public static List<Integer> factorize(int n, int[] spf) {
        List<Integer> factors = new ArrayList<>();
        while (n > 1) {
            factors.add(spf[n]);
            n /= spf[n];
        }
        return factors;
    }
}`,

  /* ── Step 9 (remaining): stack/queue implementations & conversions ────── */
  "s9-stack_using_arr": `public class Solution {
    static class StackArr {
        private final int[] data;
        private int top = -1;

        StackArr(int capacity) {
            data = new int[capacity];
        }

        void push(int x) {
            data[++top] = x;
        }

        int pop() {
            return data[top--];
        }

        int peek() {
            return data[top];
        }

        boolean isEmpty() {
            return top < 0;
        }
    }
}`,
  "s9-stack_using_linked_list": `public class Solution {
    static class StackLL {
        private static class Node {
            int val;
            Node next;
            Node(int v) { val = v; }
        }

        private Node top;

        void push(int x) {
            Node node = new Node(x);
            node.next = top;
            top = node;
        }

        int pop() {
            int v = top.val;
            top = top.next;
            return v;
        }

        int peek() {
            return top.val;
        }

        boolean isEmpty() {
            return top == null;
        }
    }
}`,
  "s9-queue_using_linked_list": `public class Solution {
    static class QueueLL {
        private static class Node {
            int val;
            Node next;
            Node(int v) { val = v; }
        }

        private Node head, tail;

        void offer(int x) {
            Node node = new Node(x);
            if (tail == null) {
                head = tail = node;
            } else {
                tail.next = node;
                tail = node;
            }
        }

        int poll() {
            int v = head.val;
            head = head.next;
            if (head == null) tail = null;
            return v;
        }

        int peek() {
            return head.val;
        }

        boolean isEmpty() {
            return head == null;
        }
    }
}`,
  "s9-queue_using_stack": `import java.util.*;

public class Solution {
    static class MyQueue {
        private final Deque<Integer> in = new ArrayDeque<>();
        private final Deque<Integer> out = new ArrayDeque<>();

        public void push(int x) {
            in.push(x);
        }

        public int pop() {
            shift();
            return out.pop();
        }

        public int peek() {
            shift();
            return out.peek();
        }

        public boolean empty() {
            return in.isEmpty() && out.isEmpty();
        }

        private void shift() {
            if (out.isEmpty()) {
                while (!in.isEmpty()) out.push(in.pop());
            }
        }
    }
}`,
  "s9-stack_using_queue": `import java.util.*;

public class Solution {
    static class MyStack {
        private final Queue<Integer> q = new ArrayDeque<>();

        public void push(int x) {
            q.offer(x);
            for (int i = 0; i < q.size() - 1; i++) q.offer(q.poll());
        }

        public int pop() {
            return q.poll();
        }

        public int top() {
            return q.peek();
        }

        public boolean empty() {
            return q.isEmpty();
        }
    }
}`,
  "s9-infix_to_prefix": `import java.util.*;

public class Solution {
    public static String infixToPrefix(String expr) {
        String reversed = new StringBuilder(expr).reverse().toString().replaceAll("[()]", m -> m.group().equals("(") ? ")" : "(");
        StringBuilder out = new StringBuilder();
        Deque<Character> ops = new ArrayDeque<>();
        for (char c : reversed.toCharArray()) {
            if (Character.isLetterOrDigit(c)) out.append(c);
            else if (c == '(') ops.push(c);
            else if (c == ')') {
                while (!ops.isEmpty() && ops.peek() != '(') out.append(ops.pop());
                ops.pop();
            } else {
                while (!ops.isEmpty() && precedence(ops.peek()) > precedence(c)) out.append(ops.pop());
                ops.push(c);
            }
        }
        while (!ops.isEmpty()) out.append(ops.pop());
        return out.reverse().toString();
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
  "s9-prefix_to_infix": `import java.util.*;

public class Solution {
    public static String prefixToInfix(String expr) {
        Deque<String> st = new ArrayDeque<>();
        for (int i = expr.length() - 1; i >= 0; i--) {
            char c = expr.charAt(i);
            if (Character.isLetterOrDigit(c)) {
                st.push(String.valueOf(c));
            } else {
                String a = st.pop(), b = st.pop();
                st.push("(" + a + c + b + ")");
            }
        }
        return st.pop();
    }
}`,
  "s9-postfix_to_infix": `import java.util.*;

public class Solution {
    public static String postToInfix(String expr) {
        Deque<String> st = new ArrayDeque<>();
        for (char c : expr.toCharArray()) {
            if (Character.isLetterOrDigit(c)) {
                st.push(String.valueOf(c));
            } else {
                String b = st.pop(), a = st.pop();
                st.push("(" + a + c + b + ")");
            }
        }
        return st.pop();
    }
}`,
  "s9-postfix_to_prefix": `import java.util.*;

public class Solution {
    public static String postToPrefix(String expr) {
        Deque<String> st = new ArrayDeque<>();
        for (char c : expr.toCharArray()) {
            if (Character.isLetterOrDigit(c)) {
                st.push(String.valueOf(c));
            } else {
                String b = st.pop(), a = st.pop();
                st.push(c + a + b);
            }
        }
        return st.pop();
    }
}`,
  "s9-prefix_to_postfix": `import java.util.*;

public class Solution {
    public static String preToPostfix(String expr) {
        Deque<String> st = new ArrayDeque<>();
        for (int i = expr.length() - 1; i >= 0; i--) {
            char c = expr.charAt(i);
            if (Character.isLetterOrDigit(c)) {
                st.push(String.valueOf(c));
            } else {
                String a = st.pop(), b = st.pop();
                st.push(a + b + c);
            }
        }
        return st.pop();
    }
}`,
  "s9-asteroids_collision": `import java.util.*;

public class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        Deque<Integer> st = new ArrayDeque<>();
        for (int a : asteroids) {
            boolean alive = true;
            while (alive && !st.isEmpty() && a < 0 && st.peek() > 0) {
                int top = st.peek();
                if (top == -a) {
                    alive = false;
                    st.pop();
                } else if (Math.abs(top) < Math.abs(a)) {
                    st.pop();
                } else {
                    alive = false;
                }
            }
            if (alive) st.push(a);
        }
        return st.stream().mapToInt(Integer::intValue).toArray();
    }
}`,
  "s9-maximal_rectangle": `import java.util.*;

public class Solution {
    public int maximalRectangle(char[][] matrix) {
        if (matrix.length == 0) return 0;
        int[] heights = new int[matrix[0].length];
        int best = 0;
        for (char[] row : matrix) {
            for (int j = 0; j < row.length; j++) {
                heights[j] = row[j] == '1' ? heights[j] + 1 : 0;
            }
            best = Math.max(best, largestRectangle(heights));
        }
        return best;
    }

    private int largestRectangle(int[] heights) {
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
  "s9-num_next_greater_element": `import java.util.*;

public class Solution {
    // Count, for each index, how many elements to its right are greater.
    public static int[] countGreaterToRight(int[] arr) {
        int n = arr.length;
        int[] result = new int[n];
        for (int i = 0; i < n; i++) {
            int count = 0;
            for (int j = i + 1; j < n; j++) {
                if (arr[j] > arr[i]) count++;
            }
            result[i] = count;
        }
        return result;
    }
}`,
  "s9-sum_subarray_ranges": `import java.util.*;

public class Solution {
    public long subArrayRanges(int[] nums) {
        return sumSubarrayMaxs(nums) - sumSubarrayMins(nums);
    }

    private long sumSubarrayMaxs(int[] arr) {
        return contribute(arr, true);
    }

    private long sumSubarrayMins(int[] arr) {
        return contribute(arr, false);
    }

    // Sum over all subarrays of (max - min) via per-element contributions.
    private long contribute(int[] arr, boolean isMax) {
        int n = arr.length;
        int[] left = new int[n], right = new int[n];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && (isMax ? arr[st.peek()] <= arr[i] : arr[st.peek()] >= arr[i])) st.pop();
            left[i] = st.isEmpty() ? i + 1 : i - st.peek();
            st.push(i);
        }
        st.clear();
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && (isMax ? arr[st.peek()] < arr[i] : arr[st.peek()] > arr[i])) st.pop();
            right[i] = st.isEmpty() ? n - i : st.peek() - i;
            st.push(i);
        }
        long total = 0;
        for (int i = 0; i < n; i++) total += (long) arr[i] * left[i] * right[i];
        return total;
    }
}`,
  "s9-lru_cache": `import java.util.*;

public class LRUCache {
    private final int capacity;
    private final LinkedHashMap<Integer, Integer> map;

    public LRUCache(int capacity) {
        this.capacity = capacity;
        this.map = new LinkedHashMap<>(capacity, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) {
                return size() > LRUCache.this.capacity;
            }
        };
    }

    public int get(int key) {
        return map.getOrDefault(key, -1);
    }

    public void put(int key, int value) {
        map.put(key, value);
    }
}`,
  "s9-lfu_cache": `import java.util.*;

public class LFUCache {
    private int minFreq = 0;
    private final int capacity;
    private final Map<Integer, Integer> keyToVal = new HashMap<>();
    private final Map<Integer, Integer> keyToFreq = new HashMap<>();
    private final Map<Integer, LinkedHashSet<Integer>> freqToKeys = new HashMap<>();

    public LFUCache(int capacity) {
        this.capacity = capacity;
    }

    public int get(int key) {
        if (!keyToVal.containsKey(key)) return -1;
        touch(key);
        return keyToVal.get(key);
    }

    public void put(int key, int value) {
        if (capacity == 0) return;
        if (keyToVal.containsKey(key)) {
            keyToVal.put(key, value);
            touch(key);
            return;
        }
        if (keyToVal.size() == capacity) {
            LinkedHashSet<Integer> minSet = freqToKeys.get(minFreq);
            int evict = minSet.iterator().next();
            minSet.remove(evict);
            keyToVal.remove(evict);
            keyToFreq.remove(evict);
        }
        keyToVal.put(key, value);
        keyToFreq.put(key, 1);
        freqToKeys.computeIfAbsent(1, k -> new LinkedHashSet<>()).add(key);
        minFreq = 1;
    }

    private void touch(int key) {
        int freq = keyToFreq.get(key);
        freqToKeys.get(freq).remove(key);
        if (freqToKeys.get(freq).isEmpty() && minFreq == freq) minFreq++;
        int nextFreq = freq + 1;
        freqToKeys.computeIfAbsent(nextFreq, k -> new LinkedHashSet<>()).add(key);
        keyToFreq.put(key, nextFreq);
    }
}`,

  /* ── Step 10 (remaining): sliding window / two pointers ───────────────── */
  "s10-binary_subarray_with_sum": `import java.util.*;

public class Solution {
    public int numSubarraysWithSum(int[] nums, int goal) {
        return atMost(nums, goal) - atMost(nums, goal - 1);
    }

    private int atMost(int[] nums, int goal) {
        if (goal < 0) return 0;
        int left = 0, sum = 0, count = 0;
        for (int right = 0; right < nums.length; right++) {
            sum += nums[right];
            while (sum > goal) sum -= nums[left++];
            count += right - left + 1;
        }
        return count;
    }
}`,
  "s10-count_no_strings": `import java.util.*;

public class Solution {
    public int countSubstringsWithKDistinct(String s, int k) {
        return atMost(s, k) - atMost(s, k - 1);
    }

    private int atMost(String s, int k) {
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
  "s10-subarray_with_k_different_integers": `import java.util.*;

public class Solution {
    public int subarraysWithKDistinct(int[] nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }

    private int atMost(int[] nums, int k) {
        if (k < 0) return 0;
        Map<Integer, Integer> freq = new HashMap<>();
        int left = 0, count = 0;
        for (int right = 0; right < nums.length; right++) {
            freq.merge(nums[right], 1, Integer::sum);
            while (freq.size() > k) {
                int x = nums[left++];
                freq.put(x, freq.get(x) - 1);
                if (freq.get(x) == 0) freq.remove(x);
            }
            count += right - left + 1;
        }
        return count;
    }
}`,
  "s10-longest_substring_with_k_distinct_char": `import java.util.*;

public class Solution {
    public int lengthOfLongestSubstringKDistinct(String s, int k) {
        if (k == 0) return 0;
        Map<Character, Integer> freq = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            freq.merge(s.charAt(right), 1, Integer::sum);
            while (freq.size() > k) {
                char c = s.charAt(left++);
                freq.put(c, freq.get(c) - 1);
                if (freq.get(c) == 0) freq.remove(c);
            }
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
  "s10-min_window_subsequence": `public class Solution {
    public String minWindow(String s, String t) {
        int m = s.length(), n = t.length(), bestLen = Integer.MAX_VALUE, bestStart = -1;
        for (int start = 0; start < m; start++) {
            if (s.charAt(start) != t.charAt(0)) continue;
            int tIdx = 0, sIdx = start;
            while (sIdx < m && tIdx < n) {
                if (s.charAt(sIdx) == t.charAt(tIdx)) tIdx++;
                sIdx++;
            }
            if (tIdx == n) {
                int end = sIdx - 1;
                int tBack = n - 1;
                sIdx = end;
                while (tBack >= 0) {
                    if (s.charAt(sIdx) == t.charAt(tBack)) tBack--;
                    sIdx--;
                }
                int windowStart = sIdx + 1;
                if (end - windowStart + 1 < bestLen) {
                    bestLen = end - windowStart + 1;
                    bestStart = windowStart;
                }
            }
        }
        return bestStart == -1 ? "" : s.substring(bestStart, bestStart + bestLen);
    }
}`,
  "s10-maxpoints": `public class Solution {
    public int maxPoints(int[][] points) {
        int n = points.length;
        if (n <= 2) return n;
        int best = 0;
        for (int i = 0; i < n; i++) {
            java.util.Map<String, Integer> slopes = new java.util.HashMap<>();
            int same = 1, localBest = 0;
            for (int j = i + 1; j < n; j++) {
                int dx = points[j][0] - points[i][0];
                int dy = points[j][1] - points[i][1];
                if (dx == 0 && dy == 0) {
                    same++;
                    continue;
                }
                int g = gcd(Math.abs(dx), Math.abs(dy));
                dx /= g;
                dy /= g;
                String key = dx + "," + dy;
                int cnt = slopes.getOrDefault(key, 0) + 1;
                slopes.put(key, cnt);
                localBest = Math.max(localBest, cnt);
            }
            best = Math.max(best, localBest + same);
        }
        return best;
    }

    private int gcd(int a, int b) {
        return b == 0 ? a : gcd(b, a % b);
    }
}`,

  /* ── Step 11 (remaining): heaps ───────────────────────────────────────── */
  "s11-check_arr_isheap": `public class Solution {
    public static boolean isHeap(int[] arr) {
        for (int i = 0; i < arr.length; i++) {
            int left = 2 * i + 1, right = 2 * i + 2;
            if (left < arr.length && arr[left] > arr[i]) return false;
            if (right < arr.length && arr[right] > arr[i]) return false;
        }
        return true;
    }
}`,
  "s11-min_heap": `import java.util.*;

public class Solution {
    static class MinHeap {
        private final List<Integer> heap = new ArrayList<>();

        public void insert(int val) {
            heap.add(val);
            int i = heap.size() - 1;
            while (i > 0 && heap.get(i) < heap.get((i - 1) / 2)) {
                swap(i, (i - 1) / 2);
                i = (i - 1) / 2;
            }
        }

        public int extractMin() {
            int min = heap.get(0);
            int last = heap.remove(heap.size() - 1);
            if (!heap.isEmpty()) {
                heap.set(0, last);
                siftDown(0);
            }
            return min;
        }

        public int peek() {
            return heap.get(0);
        }

        public boolean isEmpty() {
            return heap.isEmpty();
        }

        private void siftDown(int i) {
            while (true) {
                int smallest = i, l = 2 * i + 1, r = 2 * i + 2;
                if (l < heap.size() && heap.get(l) < heap.get(smallest)) smallest = l;
                if (r < heap.size() && heap.get(r) < heap.get(smallest)) smallest = r;
                if (smallest == i) return;
                swap(i, smallest);
                i = smallest;
            }
        }

        private void swap(int a, int b) {
            int t = heap.get(a);
            heap.set(a, heap.get(b));
            heap.set(b, t);
        }
    }
}`,
  "s11-minheap_to_maxheap": `public class Solution {
    // Rearranges arr in place into a max-heap (bottom-up heapify).
    public static void toMaxHeap(int[] arr) {
        for (int i = arr.length / 2 - 1; i >= 0; i--) siftDown(arr, i);
    }

    private static void siftDown(int[] arr, int i) {
        while (true) {
            int largest = i, l = 2 * i + 1, r = 2 * i + 2;
            if (l < arr.length && arr[l] > arr[largest]) largest = l;
            if (r < arr.length && arr[r] > arr[largest]) largest = r;
            if (largest == i) return;
            int t = arr[i]; arr[i] = arr[largest]; arr[largest] = t;
            i = largest;
        }
    }
}`,
  "s11-hand_straights": `import java.util.*;

public class Solution {
    public boolean isNStraightHand(int[] hand, int groupSize) {
        if (hand.length % groupSize != 0) return false;
        TreeMap<Integer, Integer> counts = new TreeMap<>();
        for (int x : hand) counts.merge(x, 1, Integer::sum);
        while (!counts.isEmpty()) {
            int start = counts.firstKey();
            for (int k = 0; k < groupSize; k++) {
                int x = start + k;
                if (!counts.containsKey(x)) return false;
                counts.put(x, counts.get(x) - 1);
                if (counts.get(x) == 0) counts.remove(x);
            }
        }
        return true;
    }
}`,
  "s11-merge_k_sorted_list": `import java.util.*;

// class ListNode { int val; ListNode next; }
public class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> pq = new PriorityQueue<>(Comparator.comparingInt(n -> n.val));
        for (ListNode node : lists) {
            if (node != null) pq.offer(node);
        }
        ListNode dummy = new ListNode(0), cur = dummy;
        while (!pq.isEmpty()) {
            ListNode node = pq.poll();
            cur.next = node;
            cur = node;
            if (node.next != null) pq.offer(node.next);
        }
        return dummy.next;
    }
}`,
  "s11-replace_elem_by_rank": `import java.util.*;

public class Solution {
    public static int[] replaceWithRanks(int[] arr) {
        int[] sorted = arr.clone();
        Arrays.sort(sorted);
        Map<Integer, Integer> rank = new HashMap<>();
        int r = 1;
        for (int x : sorted) {
            if (!rank.containsKey(x)) rank.put(x, r++);
        }
        int[] result = new int[arr.length];
        for (int i = 0; i < arr.length; i++) result[i] = rank.get(arr[i]);
        return result;
    }
}`,
  "s11-design_twitter": `import java.util.*;

public class Twitter {
    private static class Tweet {
        int id, time;
        Tweet(int id, int time) {
            this.id = id;
            this.time = time;
        }
    }

    private final Map<Integer, List<Tweet>> tweets = new HashMap<>();
    private final Map<Integer, Set<Integer>> following = new HashMap<>();
    private int timer = 0;

    public void postTweet(int userId, int tweetId) {
        tweets.computeIfAbsent(userId, k -> new ArrayList<>()).add(new Tweet(tweetId, timer++));
    }

    public List<Integer> getNewsFeed(int userId) {
        List<Integer> authors = new ArrayList<>(following.getOrDefault(userId, Set.of()));
        authors.add(userId);
        PriorityQueue<Tweet> pq = new PriorityQueue<>((a, b) -> b.time - a.time);
        for (int author : authors) {
            for (Tweet t : tweets.getOrDefault(author, List.of())) pq.offer(t);
        }
        List<Integer> feed = new ArrayList<>();
        while (!pq.isEmpty() && feed.size() < 10) feed.add(pq.poll().id);
        return feed;
    }

    public void follow(int followerId, int followeeId) {
        following.computeIfAbsent(followerId, k -> new HashSet<>()).add(followeeId);
    }

    public void unfollow(int followerId, int followeeId) {
        Set<Integer> set = following.get(followerId);
        if (set != null) set.remove(followeeId);
    }
}`,
  "s11-kth_largest_element_stream": `import java.util.*;

public class KthLargest {
    private final int k;
    private final PriorityQueue<Integer> minHeap = new PriorityQueue<>();

    public KthLargest(int k, int[] nums) {
        this.k = k;
        for (int x : nums) add(x);
    }

    public int add(int val) {
        minHeap.offer(val);
        if (minHeap.size() > k) minHeap.poll();
        return minHeap.peek();
    }
}`,
  "s11-maximum_combination_sum": `import java.util.*;

public class Solution {
    // Top K maximum sum combinations from two sorted arrays (descending).
    public List<Integer> kMaximumSumCombinations(int[] a, int[] b, int k) {
        Arrays.sort(a);
        Arrays.sort(b);
        int n = a.length;
        PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> Integer.compare(y[0], x[0]));
        Set<Long> seen = new HashSet<>();
        pq.offer(new int[]{a[n - 1] + b[n - 1], n - 1, n - 1});
        seen.add((long) (n - 1) * n + (n - 1));
        List<Integer> result = new ArrayList<>();
        while (!pq.isEmpty() && result.size() < k) {
            int[] cur = pq.poll();
            result.add(cur[0]);
            int i = cur[1], j = cur[2];
            if (i > 0) {
                long key = (long) (i - 1) * n + j;
                if (seen.add(key)) pq.offer(new int[]{a[i - 1] + b[j], i - 1, j});
            }
            if (j > 0) {
                long key = (long) i * n + (j - 1);
                if (seen.add(key)) pq.offer(new int[]{a[i] + b[j - 1], i, j - 1});
            }
        }
        return result;
    }
}`,
  "s11-minimum_costs_to_connect_sticks": `import java.util.*;

public class Solution {
    public int minimumCost(int[] sticks) {
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int s : sticks) pq.offer(s);
        int total = 0;
        while (pq.size() > 1) {
            int sum = pq.poll() + pq.poll();
            total += sum;
            pq.offer(sum);
        }
        return total;
    }
}`,

  /* ── Step 12 (remaining): greedy ──────────────────────────────────────── */
  "s12-min_num_coins": `public class Solution {
    public static int minCoins(int amount) {
        int[] denominations = {1000, 500, 100, 50, 20, 10, 5, 2, 1};
        int coins = 0;
        for (int d : denominations) {
            coins += amount / d;
            amount %= d;
        }
        return coins;
    }
}`,
  "s12-insert_intervals": `import java.util.*;

public class Solution {
    public int[][] insert(int[][] intervals, int[] newInterval) {
        List<int[]> result = new ArrayList<>();
        int i = 0;
        while (i < intervals.length && intervals[i][1] < newInterval[0]) {
            result.add(intervals[i++]);
        }
        while (i < intervals.length && intervals[i][0] <= newInterval[1]) {
            newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
            newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
            i++;
        }
        result.add(newInterval);
        while (i < intervals.length) result.add(intervals[i++]);
        return result.toArray(new int[0][]);
    }
}`,
  "s12-max_meetings": `import java.util.*;

public class Solution {
    public static int maxMeetings(int[] start, int[] end) {
        int n = start.length;
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) idx[i] = i;
        Arrays.sort(idx, Comparator.comparingInt(i -> end[i]));
        int count = 0, lastEnd = -1;
        for (int i : idx) {
            if (start[i] > lastEnd) {
                count++;
                lastEnd = end[i];
            }
        }
        return count;
    }
}`,
  "s12-merge_intervals": `import java.util.*;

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
  "s12-minimum_num_platforms_required_railway": `import java.util.*;

public class Solution {
    public static int minPlatforms(int[] arrivals, int[] departures) {
        Arrays.sort(arrivals);
        Arrays.sort(departures);
        int platforms = 0, maxNeeded = 0, i = 0, j = 0;
        while (i < arrivals.length) {
            if (arrivals[i] <= departures[j]) {
                platforms++;
                i++;
            } else {
                platforms--;
                j++;
            }
            maxNeeded = Math.max(maxNeeded, platforms);
        }
        return maxNeeded;
    }
}`,
  "s12-shortest_job_first": `import java.util.*;

public class Solution {
    // Average waiting time for SJF (non-preemptive, all arriving at time 0).
    public static double averageWaitingTime(int[] burstTimes) {
        Arrays.sort(burstTimes);
        long waiting = 0, current = 0;
        for (int bt : burstTimes) {
            waiting += current;
            current += bt;
        }
        return (double) waiting / burstTimes.length;
    }
}`,

  /* ── Step 14 (remaining): BST practice ────────────────────────────────── */
  "s14-min_max_bst": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public int[] minMaxBST(TreeNode root) {
        TreeNode min = root, max = root;
        while (min.left != null) min = min.left;
        while (max.right != null) max = max.right;
        return new int[]{min.val, max.val};
    }
}`,
  "s14-bst_search_iterator": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class BSTIterator {
    private final Deque<TreeNode> stack = new ArrayDeque<>();

    public BSTIterator(TreeNode root) {
        pushLeft(root);
    }

    public int next() {
        TreeNode node = stack.pop();
        pushLeft(node.right);
        return node.val;
    }

    public boolean hasNext() {
        return !stack.isEmpty();
    }

    private void pushLeft(TreeNode node) {
        while (node != null) {
            stack.push(node);
            node = node.left;
        }
    }
}`,
  "s14-create_bst_from_preorder": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    private int idx;

    public TreeNode bstFromPreorder(int[] preorder) {
        idx = 0;
        return build(preorder, Integer.MIN_VALUE, Integer.MAX_VALUE);
    }

    private TreeNode build(int[] preorder, int low, int high) {
        if (idx == preorder.length) return null;
        int val = preorder[idx];
        if (val < low || val > high) return null;
        idx++;
        TreeNode node = new TreeNode(val);
        node.left = build(preorder, low, val);
        node.right = build(preorder, val, high);
        return node;
    }
}`,
  "s14-largest_bst_binary_tree": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    private static class Info {
        boolean isBst = true;
        int min = Integer.MAX_VALUE, max = Integer.MIN_VALUE, size = 0;
    }

    private int best;

    public int largestBstSubtree(TreeNode root) {
        best = 0;
        dfs(root);
        return best;
    }

    private Info dfs(TreeNode node) {
        Info info = new Info();
        if (node == null) return info;
        Info left = dfs(node.left);
        Info right = dfs(node.right);
        if (!left.isBst || !right.isBst || node.val <= left.max || node.val >= right.min) {
            info.isBst = false;
            return info;
        }
        info.min = Math.min(left.min, node.val);
        info.max = Math.max(right.max, node.val);
        info.size = left.size + right.size + 1;
        best = Math.max(best, info.size);
        return info;
    }
}`,
  "s14-predecessor_successor_bst": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public int[] predecessorSuccessor(TreeNode root, int key) {
        int predecessor = -1, successor = -1;
        Deque<TreeNode> st = new ArrayDeque<>();
        TreeNode cur = root;
        while (cur != null || !st.isEmpty()) {
            while (cur != null) {
                st.push(cur);
                cur = cur.left;
            }
            cur = st.pop();
            if (cur.val < key) predecessor = cur.val;
            else if (cur.val > key && successor == -1) successor = cur.val;
            cur = cur.right;
        }
        return new int[]{predecessor, successor};
    }
}`,
  "s14-revcover_bst": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
// Boundary traversal in reverse cover order: right boundary top-down,
// then leaves left-to-right, then left boundary bottom-up.
public class Solution {
    public List<Integer> boundaryTraversal(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        if (root == null) return result;
        result.add(root.val);
        collectRight(root.right, result);
        collectLeaves(root, result);
        Deque<Integer> leftBoundary = new ArrayDeque<>();
        collectLeft(root.left, leftBoundary);
        result.addAll(leftBoundary);
        return result;
    }

    private void collectRight(TreeNode node, List<Integer> out) {
        while (node != null) {
            if (!isLeaf(node)) out.add(node.val);
            node = node.right != null ? node.right : node.left;
        }
    }

    private void collectLeft(TreeNode node, Deque<Integer> stack) {
        while (node != null) {
            if (!isLeaf(node)) stack.push(node.val);
            node = node.left != null ? node.left : node.right;
        }
    }

    private void collectLeaves(TreeNode node, List<Integer> out) {
        if (node == null) return;
        if (isLeaf(node)) {
            out.add(node.val);
            return;
        }
        collectLeaves(node.left, out);
        collectLeaves(node.right, out);
    }

    private boolean isLeaf(TreeNode node) {
        return node.left == null && node.right == null;
    }
}`,
  "s14-two_sum_4": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public boolean findTarget(TreeNode root, int k) {
        Set<Integer> seen = new HashSet<>();
        return search(root, k, seen);
    }

    private boolean search(TreeNode node, int k, Set<Integer> seen) {
        if (node == null) return false;
        if (seen.contains(k - node.val)) return true;
        seen.add(node.val);
        return search(node.left, k, seen) || search(node.right, k, seen);
    }
}`,

  /* ── Step 17 (remaining): tries ───────────────────────────────────────── */
  "s17-implement_trie2": `public class Trie {
    private static class Node {
        Node[] children = new Node[26];
        int endCount;
        int prefixCount;
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            if (node.children[i] == null) node.children[i] = new Node();
            node = node.children[i];
            node.prefixCount++;
        }
        node.endCount++;
    }

    public boolean search(String word) {
        return countWordsEqualTo(word) > 0;
    }

    public int countWordsEqualTo(String word) {
        Node node = walk(word);
        return node == null ? 0 : node.endCount;
    }

    public int countWordsStartingWith(String prefix) {
        Node node = walk(prefix);
        return node == null ? 0 : node.prefixCount;
    }

    public void erase(String word) {
        Node node = root;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            node = node.children[i];
            node.prefixCount--;
        }
        node.endCount--;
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
  "s17-longes_word_with_all_prefixes": `import java.util.*;

public class Solution {
    private static class Node {
        Node[] children = new Node[26];
        boolean isEnd;
    }

    public static String longestWordWithAllPrefixes(String[] words) {
        Node root = new Node();
        for (String w : words) {
            Node node = root;
            for (char c : w.toCharArray()) {
                int i = c - 'a';
                if (node.children[i] == null) node.children[i] = new Node();
                node = node.children[i];
            }
            node.isEnd = true;
        }
        String best = "";
        StringBuilder cur = new StringBuilder();
        Queue<Node> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            Node node = q.poll();
            for (int i = 0; i < 26; i++) {
                Node child = node.children[i];
                if (child != null && child.isEnd) {
                    cur.append((char) ('a' + i));
                    if (cur.length() > best.length()) best = cur.toString();
                    q.offer(child);
                    cur.deleteCharAt(cur.length() - 1);
                }
            }
        }
        return best;
    }
}`,
  "s17-max_xor_with_element_from_arr": `import java.util.*;

public class Solution {
    private static class Node {
        Node[] children = new Node[2];
    }

    public int[] maximizeXor(int[] nums, int[][] queries) {
        int[][] qs = new int[queries.length][3];
        for (int i = 0; i < queries.length; i++) {
            qs[i] = new int[]{queries[i][0], queries[i][1], i};
        }
        Arrays.sort(qs, Comparator.comparingInt(a -> a[1]));
        Arrays.sort(nums);
        int[] ans = new int[queries.length];
        Node root = new Node();
        int p = 0;
        for (int[] q : qs) {
            while (p < nums.length && nums[p] <= q[1]) {
                insert(root, nums[p]);
                p++;
            }
            ans[q[2]] = p == 0 ? -1 : maxXor(root, q[0]);
        }
        return ans;
    }

    private void insert(Node root, int x) {
        Node node = root;
        for (int b = 31; b >= 0; b--) {
            int bit = (x >> b) & 1;
            if (node.children[bit] == null) node.children[bit] = new Node();
            node = node.children[bit];
        }
    }

    private int maxXor(Node root, int x) {
        Node node = root;
        int result = 0;
        for (int b = 31; b >= 0; b--) {
            int bit = (x >> b) & 1;
            if (node.children[bit ^ 1] != null) {
                result |= (1 << b);
                node = node.children[bit ^ 1];
            } else {
                node = node.children[bit];
            }
        }
        return result;
    }
}`,
  "s17-maximize_xor_of_2_nums": `public class Solution {
    private static class Node {
        Node[] children = new Node[2];
    }

    public int findMaximumXOR(int[] nums) {
        Node root = new Node();
        for (int x : nums) insert(root, x);
        int best = 0;
        for (int x : nums) best = Math.max(best, query(root, x));
        return best;
    }

    private void insert(Node root, int x) {
        Node node = root;
        for (int b = 31; b >= 0; b--) {
            int bit = (x >> b) & 1;
            if (node.children[bit] == null) node.children[bit] = new Node();
            node = node.children[bit];
        }
    }

    private int query(Node root, int x) {
        Node node = root;
        int result = 0;
        for (int b = 31; b >= 0; b--) {
            int bit = (x >> b) & 1;
            if (node.children[bit ^ 1] != null) {
                result |= (1 << b);
                node = node.children[bit ^ 1];
            } else {
                node = node.children[bit];
            }
        }
        return result;
    }
}`,
  "s17-no_of_distinct_substrings_in_string": `public class Solution {
    private static class Node {
        Node[] children = new Node[26];
    }

    public static int countDistinctSubstrings(String s) {
        Node root = new Node();
        int count = 0;
        for (int i = 0; i < s.length(); i++) {
            Node node = root;
            for (int j = i; j < s.length(); j++) {
                int c = s.charAt(j) - 'a';
                if (node.children[c] == null) {
                    node.children[c] = new Node();
                    count++;
                }
                node = node.children[c];
            }
        }
        return count;
    }
}`,

  /* ── Step 13 (remaining): binary trees ────────────────────────────────── */
  "s13-all_traversals": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
// All three traversals in one iterative pass with a (node, state) stack.
public class Solution {
    public static int[][] allTraversals(TreeNode root) {
        List<Integer> pre = new ArrayList<>(), in = new ArrayList<>(), post = new ArrayList<>();
        if (root == null) return new int[3][0];
        Deque<Object[]> st = new ArrayDeque<>();
        st.push(new Object[]{root, 0});
        while (!st.isEmpty()) {
            Object[] top = st.pop();
            TreeNode node = (TreeNode) top[0];
            int state = (Integer) top[1];
            if (state == 0) {
                pre.add(node.val);
                st.push(new Object[]{node, 1});
                if (node.left != null) st.push(new Object[]{node.left, 0});
            } else if (state == 1) {
                in.add(node.val);
                st.push(new Object[]{node, 2});
                if (node.right != null) st.push(new Object[]{node.right, 0});
            } else {
                post.add(node.val);
            }
        }
        return new int[][]{
            pre.stream().mapToInt(Integer::intValue).toArray(),
            in.stream().mapToInt(Integer::intValue).toArray(),
            post.stream().mapToInt(Integer::intValue).toArray()
        };
    }
}`,
  "s13-iterative_postorder": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<Integer> postorderTraversal(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        if (root == null) return result;
        Deque<TreeNode> st1 = new ArrayDeque<>(), st2 = new ArrayDeque<>();
        st1.push(root);
        while (!st1.isEmpty()) {
            TreeNode node = st1.pop();
            st2.push(node);
            if (node.left != null) st1.push(node.left);
            if (node.right != null) st1.push(node.right);
        }
        while (!st2.isEmpty()) result.add(st2.pop().val);
        return result;
    }
}`,
  "s13-iterative_postorder_1_stack": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<Integer> postorderTraversal(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        if (root == null) return result;
        Deque<TreeNode> st = new ArrayDeque<>();
        TreeNode cur = root, lastVisited = null;
        while (cur != null || !st.isEmpty()) {
            while (cur != null) {
                st.push(cur);
                cur = cur.left;
            }
            TreeNode peek = st.peek();
            if (peek.right != null && peek.right != lastVisited) {
                cur = peek.right;
            } else {
                result.add(peek.val);
                lastVisited = st.pop();
            }
        }
        return result;
    }
}`,
  "s13-bottom_view": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<Integer> bottomView(TreeNode root) {
        TreeMap<Integer, Integer> bottom = new TreeMap<>();
        if (root == null) return List.of();
        record Pair(TreeNode node, int hd) {}
        Queue<Pair> q = new ArrayDeque<>();
        q.offer(new Pair(root, 0));
        while (!q.isEmpty()) {
            Pair cur = q.poll();
            bottom.put(cur.hd, cur.node.val);
            if (cur.node.left != null) q.offer(new Pair(cur.node.left, cur.hd - 1));
            if (cur.node.right != null) q.offer(new Pair(cur.node.right, cur.hd + 1));
        }
        return new ArrayList<>(bottom.values());
    }
}`,
  "s13-boundry_traversal": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<Integer> boundaryTraversal(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        if (root == null) return result;
        if (!isLeaf(root)) result.add(root.val);
        collectLeft(root.left, result);
        collectLeaves(root, result);
        Deque<Integer> rightBoundary = new ArrayDeque<>();
        collectRight(root.right, rightBoundary);
        result.addAll(rightBoundary);
        return result;
    }

    private void collectLeft(TreeNode node, List<Integer> out) {
        while (node != null) {
            if (!isLeaf(node)) out.add(node.val);
            node = node.left != null ? node.left : node.right;
        }
    }

    private void collectRight(TreeNode node, Deque<Integer> stack) {
        while (node != null) {
            if (!isLeaf(node)) stack.push(node.val);
            node = node.right != null ? node.right : node.left;
        }
    }

    private void collectLeaves(TreeNode node, List<Integer> out) {
        if (node == null) return;
        if (isLeaf(node)) {
            out.add(node.val);
            return;
        }
        collectLeaves(node.left, out);
        collectLeaves(node.right, out);
    }

    private boolean isLeaf(TreeNode node) {
        return node.left == null && node.right == null;
    }
}`,
  "s13-mirror": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public TreeNode mirrorTree(TreeNode root) {
        if (root == null) return null;
        TreeNode tmp = root.left;
        root.left = mirrorTree(root.right);
        root.right = mirrorTree(tmp);
        return root;
    }
}`,
  "s13-vertical_order_traversal": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<List<Integer>> verticalTraversal(TreeNode root) {
        TreeMap<Integer, List<Integer>> columns = new TreeMap<>();
        if (root == null) return List.of();
        record Pair(TreeNode node, int hd) {}
        Queue<Pair> q = new ArrayDeque<>();
        q.offer(new Pair(root, 0));
        while (!q.isEmpty()) {
            int size = q.size();
            Map<Integer, List<Integer>> level = new TreeMap<>();
            for (int i = 0; i < size; i++) {
                Pair cur = q.poll();
                level.computeIfAbsent(cur.hd, k -> new ArrayList<>()).add(cur.node.val);
                if (cur.node.left != null) q.offer(new Pair(cur.node.left, cur.hd - 1));
                if (cur.node.right != null) q.offer(new Pair(cur.node.right, cur.hd + 1));
            }
            for (var e : level.entrySet()) {
                Collections.sort(e.getValue());
                columns.computeIfAbsent(e.getKey(), k -> new ArrayList<>()).addAll(e.getValue());
            }
        }
        return new ArrayList<>(columns.values());
    }
}`,
  "s13-children_sum_property": `// class TreeNode { int val; TreeNode left, right; }
// Makes every node equal the sum of its children (by incrementing nodes).
public class Solution {
    public void childrenSumProperty(TreeNode root) {
        if (root == null) return;
        int childSum = 0;
        if (root.left != null) childSum += root.left.val;
        if (root.right != null) childSum += root.right.val;
        if (childSum >= root.val) {
            root.val = childSum;
        } else {
            if (root.left != null) root.left.val = root.val;
            if (root.right != null && root.left == null) root.right.val = root.val;
        }
        childrenSumProperty(root.left);
        childrenSumProperty(root.right);
        int rebuilt = 0;
        if (root.left != null) rebuilt += root.left.val;
        if (root.right != null) rebuilt += root.right.val;
        if (root.left != null || root.right != null) root.val = rebuilt;
    }
}`,
  "s13-construct_tree_from_postorder_inorder": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    private int postIdx;
    private Map<Integer, Integer> inorderPos;

    public TreeNode buildTree(int[] inorder, int[] postorder) {
        inorderPos = new HashMap<>();
        for (int i = 0; i < inorder.length; i++) inorderPos.put(inorder[i], i);
        postIdx = postorder.length - 1;
        return build(postorder, 0, inorder.length - 1);
    }

    private TreeNode build(int[] postorder, int lo, int hi) {
        if (lo > hi) return null;
        TreeNode root = new TreeNode(postorder[postIdx--]);
        int mid = inorderPos.get(root.val);
        root.right = build(postorder, mid + 1, hi);
        root.left = build(postorder, lo, mid - 1);
        return root;
    }
}`,
  "s13-count_complete_tree_nodes": `// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public int countNodes(TreeNode root) {
        if (root == null) return 0;
        int leftHeight = height(root.left);
        int rightHeight = height(root.right);
        if (leftHeight == rightHeight) {
            return (1 << (leftHeight + 1)) - 1;
        }
        return 1 + countNodes(root.left) + countNodes(root.right);
    }

    private int height(TreeNode node) {
        int h = 0;
        while (node != null) {
            h++;
            node = node.left;
        }
        return h;
    }
}`,
  "s13-distance_k": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
        Map<TreeNode, TreeNode> parent = new HashMap<>();
        buildParents(root, null, parent);
        List<Integer> result = new ArrayList<>();
        Queue<TreeNode> q = new ArrayDeque<>();
        Set<TreeNode> visited = new HashSet<>();
        q.offer(target);
        visited.add(target);
        int dist = 0;
        while (!q.isEmpty()) {
            if (dist == k) {
                while (!q.isEmpty()) result.add(q.poll().val);
                return result;
            }
            dist++;
            for (int i = q.size(); i > 0; i--) {
                TreeNode cur = q.poll();
                for (TreeNode nb : new TreeNode[]{cur.left, cur.right, parent.get(cur)}) {
                    if (nb != null && visited.add(nb)) q.offer(nb);
                }
            }
        }
        return result;
    }

    private void buildParents(TreeNode node, TreeNode par, Map<TreeNode, TreeNode> map) {
        if (node == null) return;
        map.put(node, par);
        buildParents(node.left, node, map);
        buildParents(node.right, node, map);
    }
}`,
  "s13-flatten_tree_to_linked_list": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; } (right doubles as next)
public class Solution {
    public void flatten(TreeNode root) {
        TreeNode cur = root;
        while (cur != null) {
            if (cur.left != null) {
                TreeNode pred = cur.left;
                while (pred.right != null) pred = pred.right;
                pred.right = cur.right;
                cur.right = cur.left;
                cur.left = null;
            }
            cur = cur.right;
        }
    }
}`,
  "s13-minimum_time_burn_tree": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public int minTimeToBurn(TreeNode root, int targetVal) {
        Map<TreeNode, TreeNode> parent = new HashMap<>();
        TreeNode target = null;
        Deque<TreeNode> stack = new ArrayDeque<>();
        stack.push(root);
        parent.put(root, null);
        while (!stack.isEmpty()) {
            TreeNode cur = stack.pop();
            if (cur.val == targetVal) target = cur;
            if (cur.left != null) {
                parent.put(cur.left, cur);
                stack.push(cur.left);
            }
            if (cur.right != null) {
                parent.put(cur.right, cur);
                stack.push(cur.right);
            }
        }
        int time = 0;
        Queue<TreeNode> q = new ArrayDeque<>();
        Set<TreeNode> visited = new HashSet<>();
        q.offer(target);
        visited.add(target);
        while (!q.isEmpty()) {
            int size = q.size();
            boolean burnedAny = false;
            for (int i = 0; i < size; i++) {
                TreeNode cur = q.poll();
                for (TreeNode nb : new TreeNode[]{cur.left, cur.right, parent.get(cur)}) {
                    if (nb != null && visited.add(nb)) {
                        q.offer(nb);
                        burnedAny = true;
                    }
                }
            }
            if (burnedAny) time++;
        }
        return time;
    }
}`,
  "s13-root_to_leaf_path": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public List<List<Integer>> rootToLeafPaths(TreeNode root) {
        List<List<Integer>> result = new ArrayList<>();
        collect(root, new ArrayList<>(), result);
        return result;
    }

    private void collect(TreeNode node, List<Integer> cur, List<List<Integer>> out) {
        if (node == null) return;
        cur.add(node.val);
        if (node.left == null && node.right == null) {
            out.add(new ArrayList<>(cur));
        } else {
            collect(node.left, cur, out);
            collect(node.right, cur, out);
        }
        cur.remove(cur.size() - 1);
    }
}`,
  "s13-serialize_desirialize_binary_tree": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public String serialize(TreeNode root) {
        if (root == null) return "";
        StringBuilder sb = new StringBuilder();
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            TreeNode node = q.poll();
            if (node == null) {
                sb.append("null,");
                continue;
            }
            sb.append(node.val).append(",");
            q.offer(node.left);
            q.offer(node.right);
        }
        return sb.toString();
    }

    public TreeNode deserialize(String data) {
        if (data.isEmpty()) return null;
        String[] values = data.split(",");
        TreeNode root = new TreeNode(Integer.parseInt(values[0]));
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        for (int i = 1; i < values.length; i++) {
            TreeNode parent = q.poll();
            if (!values[i].equals("null")) {
                parent.left = new TreeNode(Integer.parseInt(values[i]));
                q.offer(parent.left);
            }
            if (++i < values.length && !values[i].equals("null")) {
                parent.right = new TreeNode(Integer.parseInt(values[i]));
                q.offer(parent.right);
            }
        }
        return root;
    }
}`,
  "s13-width_binary_tree": `import java.util.*;

// class TreeNode { int val; TreeNode left, right; }
public class Solution {
    public int widthOfBinaryTree(TreeNode root) {
        if (root == null) return 0;
        record Pair(TreeNode node, long idx) {}
        Queue<Pair> q = new ArrayDeque<>();
        q.offer(new Pair(root, 0));
        int best = 0;
        while (!q.isEmpty()) {
            int size = q.size();
            long first = q.peek().idx;
            long last = first;
            for (int i = 0; i < size; i++) {
                Pair cur = q.poll();
                last = cur.idx;
                if (cur.node.left != null) q.offer(new Pair(cur.node.left, 2 * cur.idx));
                if (cur.node.right != null) q.offer(new Pair(cur.node.right, 2 * cur.idx + 1));
            }
            best = Math.max(best, (int) (last - first + 1));
        }
        return best;
    }
}`,

  /* ── Step 15 (remaining): graphs ──────────────────────────────────────── */
  "s15-connected_components": `import java.util.*;

public class Solution {
    public int countComponents(int n, List<List<Integer>> adj) {
        boolean[] visited = new boolean[n];
        int components = 0;
        for (int i = 0; i < n; i++) {
            if (!visited[i]) {
                components++;
                dfs(i, adj, visited);
            }
        }
        return components;
    }

    private void dfs(int u, List<List<Integer>> adj, boolean[] visited) {
        visited[u] = true;
        for (int v : adj.get(u)) {
            if (!visited[v]) dfs(v, adj, visited);
        }
    }
}`,
  "s15-01_matrix": `import java.util.*;

public class Solution {
    public int[][] updateMatrix(int[][] mat) {
        int m = mat.length, n = mat[0].length;
        int[][] dist = new int[m][n];
        Queue<int[]> q = new ArrayDeque<>();
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (mat[i][j] == 0) q.offer(new int[]{i, j});
                else dist[i][j] = -1;
            }
        }
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            for (int[] d : dirs) {
                int r = cur[0] + d[0], c = cur[1] + d[1];
                if (r >= 0 && c >= 0 && r < m && c < n && dist[r][c] == -1) {
                    dist[r][c] = dist[cur[0]][cur[1]] + 1;
                    q.offer(new int[]{r, c});
                }
            }
        }
        return dist;
    }
}`,
  "s15-course_scheduler2": `import java.util.*;

public class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        int[] indeg = new int[numCourses];
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        for (int[] p : prerequisites) {
            adj.get(p[1]).add(p[0]);
            indeg[p[0]]++;
        }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.offer(i);
        int[] order = new int[numCourses];
        int idx = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            order[idx++] = u;
            for (int v : adj.get(u)) {
                if (--indeg[v] == 0) q.offer(v);
            }
        }
        return idx == numCourses ? order : new int[0];
    }
}`,
  "s15-detect_cycle_undirected_graph": `import java.util.*;

public class Solution {
    public boolean hasCycle(int n, List<List<Integer>> adj) {
        boolean[] visited = new boolean[n];
        for (int i = 0; i < n; i++) {
            if (!visited[i] && bfsCycle(i, adj, visited)) return true;
        }
        return false;
    }

    private boolean bfsCycle(int src, List<List<Integer>> adj, boolean[] visited) {
        Queue<int[]> q = new ArrayDeque<>();
        q.offer(new int[]{src, -1});
        visited[src] = true;
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int u = cur[0], parent = cur[1];
            for (int v : adj.get(u)) {
                if (!visited[v]) {
                    visited[v] = true;
                    q.offer(new int[]{v, u});
                } else if (v != parent) {
                    return true;
                }
            }
        }
        return false;
    }
}`,
  "s15-graph_bipartite": `import java.util.*;

public class Solution {
    public boolean isBipartite(int[][] graph) {
        int n = graph.length;
        int[] color = new int[n];
        Arrays.fill(color, -1);
        for (int i = 0; i < n; i++) {
            if (color[i] != -1) continue;
            Queue<Integer> q = new ArrayDeque<>();
            q.offer(i);
            color[i] = 0;
            while (!q.isEmpty()) {
                int u = q.poll();
                for (int v : graph[u]) {
                    if (color[v] == -1) {
                        color[v] = color[u] ^ 1;
                        q.offer(v);
                    } else if (color[v] == color[u]) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
}`,
  "s15-no_enclaves": `public class Solution {
    public int numEnclaves(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        for (int i = 0; i < m; i++) {
            sink(grid, i, 0);
            sink(grid, i, n - 1);
        }
        for (int j = 0; j < n; j++) {
            sink(grid, 0, j);
            sink(grid, m - 1, j);
        }
        int count = 0;
        for (int[] row : grid) {
            for (int cell : row) {
                if (cell == 1) count++;
            }
        }
        return count;
    }

    private void sink(int[][] grid, int i, int j) {
        if (i < 0 || j < 0 || i >= grid.length || j >= grid[0].length || grid[i][j] != 1) return;
        grid[i][j] = 0;
        sink(grid, i + 1, j);
        sink(grid, i - 1, j);
        sink(grid, i, j + 1);
        sink(grid, i, j - 1);
    }
}`,
  "s15-no_province": `public class Solution {
    public int findCircleNum(int[][] isConnected) {
        int n = isConnected.length;
        boolean[] visited = new boolean[n];
        int provinces = 0;
        for (int i = 0; i < n; i++) {
            if (!visited[i]) {
                provinces++;
                dfs(isConnected, i, visited);
            }
        }
        return provinces;
    }

    private void dfs(int[][] graph, int u, boolean[] visited) {
        visited[u] = true;
        for (int v = 0; v < graph.length; v++) {
            if (graph[u][v] == 1 && !visited[v]) dfs(graph, v, visited);
        }
    }
}`,
  "s15-surrounded_regions": `public class Solution {
    public void solve(char[][] board) {
        int m = board.length, n = board[0].length;
        for (int i = 0; i < m; i++) {
            markSafe(board, i, 0);
            markSafe(board, i, n - 1);
        }
        for (int j = 0; j < n; j++) {
            markSafe(board, 0, j);
            markSafe(board, m - 1, j);
        }
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (board[i][j] == 'O') board[i][j] = 'X';
                else if (board[i][j] == 'S') board[i][j] = 'O';
            }
        }
    }

    private void markSafe(char[][] board, int i, int j) {
        if (i < 0 || j < 0 || i >= board.length || j >= board[0].length || board[i][j] != 'O') return;
        board[i][j] = 'S';
        markSafe(board, i + 1, j);
        markSafe(board, i - 1, j);
        markSafe(board, i, j + 1);
        markSafe(board, i, j - 1);
    }
}`,
  "s15-word_ladder": `import java.util.*;

public class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        Set<String> wordSet = new HashSet<>(wordList);
        if (!wordSet.contains(endWord)) return 0;
        Queue<String> q = new ArrayDeque<>();
        q.offer(beginWord);
        int level = 1;
        while (!q.isEmpty()) {
            for (int s = q.size(); s > 0; s--) {
                String word = q.poll();
                if (word.equals(endWord)) return level;
                char[] chars = word.toCharArray();
                for (int i = 0; i < chars.length; i++) {
                    char original = chars[i];
                    for (char c = 'a'; c <= 'z'; c++) {
                        if (c == original) continue;
                        chars[i] = c;
                        String next = new String(chars);
                        if (wordSet.remove(next)) q.offer(next);
                    }
                    chars[i] = original;
                }
            }
            level++;
        }
        return 0;
    }
}`,
  "s15-word_ladder2": `import java.util.*;

public class Solution {
    public List<List<String>> findLadders(String beginWord, String endWord, List<String> wordList) {
        Set<String> wordSet = new HashSet<>(wordList);
        List<List<String>> result = new ArrayList<>();
        if (!wordSet.contains(endWord)) return result;
        Map<String, List<String>> parents = new HashMap<>();
        Queue<String> q = new ArrayDeque<>();
        q.offer(beginWord);
        Set<String> visited = new HashSet<>();
        visited.add(beginWord);
        boolean found = false;
        while (!q.isEmpty() && !found) {
            Set<String> levelWords = new HashSet<>();
            for (int s = q.size(); s > 0; s--) {
                String word = q.poll();
                char[] chars = word.toCharArray();
                for (int i = 0; i < chars.length; i++) {
                    char original = chars[i];
                    for (char c = 'a'; c <= 'z'; c++) {
                        if (c == original) continue;
                        chars[i] = c;
                        String next = new String(chars);
                        if (next.equals(endWord)) found = true;
                        if (wordSet.contains(next) && !visited.contains(next)) {
                            levelWords.add(next);
                            parents.computeIfAbsent(next, k -> new ArrayList<>()).add(word);
                        }
                    }
                    chars[i] = original;
                }
            }
            visited.addAll(levelWords);
            q.addAll(levelWords);
        }
        if (found) {
            List<String> path = new ArrayList<>();
            path.add(endWord);
            buildPaths(endWord, beginWord, parents, path, result);
        }
        return result;
    }

    private void buildPaths(String word, String begin, Map<String, List<String>> parents, List<String> path, List<List<String>> out) {
        if (word.equals(begin)) {
            List<String> copy = new ArrayList<>(path);
            Collections.reverse(copy);
            out.add(copy);
            return;
        }
        for (String parent : parents.getOrDefault(word, List.of())) {
            path.add(parent);
            buildPaths(parent, begin, parents, path, out);
            path.remove(path.size() - 1);
        }
    }
}`,
  "s15-alien_dict": `import java.util.*;

public class Solution {
    public String alienOrder(String[] words) {
        Map<Character, Set<Character>> adj = new HashMap<>();
        Map<Character, Integer> indeg = new HashMap<>();
        for (String w : words) {
            for (char c : w.toCharArray()) indeg.putIfAbsent(c, 0);
        }
        for (int i = 0; i < words.length - 1; i++) {
            String a = words[i], b = words[i + 1];
            int len = Math.min(a.length(), b.length());
            boolean differs = false;
            for (int j = 0; j < len; j++) {
                if (a.charAt(j) != b.charAt(j)) {
                    char u = a.charAt(j), v = b.charAt(j);
                    if (adj.computeIfAbsent(u, k -> new HashSet<>()).add(v)) {
                        indeg.put(v, indeg.getOrDefault(v, 0) + 1);
                    }
                    differs = true;
                    break;
                }
            }
            if (!differs && a.length() > b.length()) return "";
        }
        Queue<Character> q = new ArrayDeque<>();
        for (var e : indeg.entrySet()) if (e.getValue() == 0) q.offer(e.getKey());
        StringBuilder sb = new StringBuilder();
        while (!q.isEmpty()) {
            char u = q.poll();
            sb.append(u);
            for (char v : adj.getOrDefault(u, Set.of())) {
                indeg.put(v, indeg.get(v) - 1);
                if (indeg.get(v) == 0) q.offer(v);
            }
        }
        return sb.length() == indeg.size() ? sb.toString() : "";
    }
}`,
  "s15-find_eventual_safestate": `import java.util.*;

public class Solution {
    public List<Integer> eventualSafeNodes(int[][] graph) {
        int n = graph.length;
        List<List<Integer>> reverse = new ArrayList<>();
        int[] outdeg = new int[n];
        for (int i = 0; i < n; i++) reverse.add(new ArrayList<>());
        for (int u = 0; u < n; u++) {
            outdeg[u] = graph[u].length;
            for (int v : graph[u]) reverse.get(v).add(u);
        }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (outdeg[i] == 0) q.offer(i);
        boolean[] safe = new boolean[n];
        while (!q.isEmpty()) {
            int u = q.poll();
            safe[u] = true;
            for (int pre : reverse.get(u)) {
                if (--outdeg[pre] == 0) q.offer(pre);
            }
        }
        List<Integer> result = new ArrayList<>();
        for (int i = 0; i < n; i++) if (safe[i]) result.add(i);
        return result;
    }
}`,
  "s15-topo_sort_kahn": `import java.util.*;

public class Solution {
    public List<Integer> topoSortKahn(int n, List<List<Integer>> adj) {
        int[] indeg = new int[n];
        for (List<Integer> edges : adj) {
            for (int v : edges) indeg[v]++;
        }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
        List<Integer> order = new ArrayList<>();
        while (!q.isEmpty()) {
            int u = q.poll();
            order.add(u);
            for (int v : adj.get(u)) {
                if (--indeg[v] == 0) q.offer(v);
            }
        }
        return order;
    }
}`,
  "s15-topo_sort": `import java.util.*;

public class Solution {
    public List<Integer> topoSortDfs(int n, List<List<Integer>> adj) {
        boolean[] visited = new boolean[n];
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            if (!visited[i]) dfs(i, adj, visited, stack);
        }
        List<Integer> order = new ArrayList<>(stack);
        return order;
    }

    private void dfs(int u, List<List<Integer>> adj, boolean[] visited, Deque<Integer> stack) {
        visited[u] = true;
        for (int v : adj.get(u)) {
            if (!visited[v]) dfs(v, adj, visited, stack);
        }
        stack.push(u);
    }
}`,
  "s15-bellman_ford": `import java.util.*;

public class Solution {
    // edges: {u, v, w} directed. Returns distances, or {-1} if a negative cycle is reachable.
    public int[] bellmanFord(int n, int[][] edges, int src) {
        final int INF = (int) 1e9;
        int[] dist = new int[n];
        Arrays.fill(dist, INF);
        dist[src] = 0;
        for (int i = 0; i < n - 1; i++) {
            boolean updated = false;
            for (int[] e : edges) {
                if (dist[e[0]] != INF && dist[e[1]] > dist[e[0]] + e[2]) {
                    dist[e[1]] = dist[e[0]] + e[2];
                    updated = true;
                }
            }
            if (!updated) break;
        }
        for (int[] e : edges) {
            if (dist[e[0]] != INF && dist[e[1]] > dist[e[0]] + e[2]) return new int[]{-1};
        }
        return dist;
    }
}`,
  "s15-cheapest_flight_k_stop": `import java.util.*;

public class Solution {
    public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        final int INF = (int) 1e9;
        int[] dist = new int[n];
        Arrays.fill(dist, INF);
        dist[src] = 0;
        for (int i = 0; i <= k; i++) {
            int[] next = dist.clone();
            for (int[] f : flights) {
                if (dist[f[0]] != INF) {
                    next[f[1]] = Math.min(next[f[1]], dist[f[0]] + f[2]);
                }
            }
            dist = next;
        }
        return dist[dst] == INF ? -1 : dist[dst];
    }
}`,
  "s15-city_smallest_neighbour_at_threshold": `public class Solution {
    public int findTheCity(int n, int[][] edges, int distanceThreshold) {
        final int INF = (int) 1e9;
        int[][] dist = new int[n][n];
        for (int i = 0; i < n; i++) {
            java.util.Arrays.fill(dist[i], INF);
            dist[i][i] = 0;
        }
        for (int[] e : edges) {
            dist[e[0]][e[1]] = e[2];
            dist[e[1]][e[0]] = e[2];
        }
        for (int via = 0; via < n; via++)
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    if (dist[i][via] != INF && dist[via][j] != INF) {
                        dist[i][j] = Math.min(dist[i][j], dist[i][via] + dist[via][j]);
                    }
        int bestCity = 0, bestCount = Integer.MAX_VALUE;
        for (int i = 0; i < n; i++) {
            int count = 0;
            for (int j = 0; j < n; j++) {
                if (dist[i][j] <= distanceThreshold) count++;
            }
            if (count <= bestCount) {
                bestCount = count;
                bestCity = i;
            }
        }
        return bestCity;
    }
}`,
  "s15-floyd_warshall": `public class Solution {
    public void floydWarshall(int[][] dist) {
        int n = dist.length;
        for (int via = 0; via < n; via++) {
            for (int i = 0; i < n; i++) {
                for (int j = 0; j < n; j++) {
                    if (dist[i][via] != -1 && dist[via][j] != -1) {
                        int nd = dist[i][via] + dist[via][j];
                        if (dist[i][j] == -1 || nd < dist[i][j]) dist[i][j] = nd;
                    }
                }
            }
        }
    }
}`,
  "s15-min_multiplication_to_reach_end": `import java.util.*;

public class Solution {
    // Minimum multiplications (mod 100000) to reach end from start.
    public int minimumMultiplications(int[] arr, int start, int end) {
        if (start == end) return 0;
        final int MOD = 100000;
        int[] dist = new int[MOD];
        Arrays.fill(dist, -1);
        Queue<Integer> q = new ArrayDeque<>();
        q.offer(start);
        dist[start] = 0;
        while (!q.isEmpty()) {
            int cur = q.poll();
            for (int m : arr) {
                int nxt = (cur * m) % MOD;
                if (dist[nxt] == -1) {
                    dist[nxt] = dist[cur] + 1;
                    if (nxt == end) return dist[nxt];
                    q.offer(nxt);
                }
            }
        }
        return -1;
    }
}`,
  "s15-no_of_ways_to_arrive_destination": `import java.util.*;

public class Solution {
    public int countPaths(int n, int[][] roads) {
        List<int[]>[] adj = new List[n];
        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();
        for (int[] e : roads) {
            adj[e[0]].add(new int[]{e[1], e[2]});
            adj[e[1]].add(new int[]{e[0], e[2]});
        }
        final int MOD = 1_000_000_007;
        long[] dist = new long[n];
        int[] ways = new int[n];
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[0] = 0;
        ways[0] = 1;
        PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(a -> a[1]));
        pq.offer(new long[]{0, 0});
        while (!pq.isEmpty()) {
            long[] cur = pq.poll();
            int u = (int) cur[0];
            long d = cur[1];
            if (d > dist[u]) continue;
            for (int[] e : adj[u]) {
                long nd = d + e[1];
                if (nd < dist[e[1]]) {
                    dist[e[1]] = nd;
                    ways[e[1]] = ways[u];
                    pq.offer(new long[]{e[1], nd});
                } else if (nd == dist[e[1]]) {
                    ways[e[1]] = (ways[e[1]] + ways[u]) % MOD;
                }
            }
        }
        return ways[n - 1];
    }
}`,
  "s15-path_min_effort": `import java.util.*;

public class Solution {
    public int minimumEffortPath(int[][] heights) {
        int m = heights.length, n = heights[0].length;
        int[][] dist = new int[m][n];
        for (int[] row : dist) Arrays.fill(row, Integer.MAX_VALUE);
        dist[0][0] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[2]));
        pq.offer(new int[]{0, 0, 0});
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int r = cur[0], c = cur[1], effort = cur[2];
            if (effort > dist[r][c]) continue;
            if (r == m - 1 && c == n - 1) return effort;
            for (int[] d : dirs) {
                int nr = r + d[0], nc = c + d[1];
                if (nr < 0 || nc < 0 || nr >= m || nc >= n) continue;
                int ne = Math.max(effort, Math.abs(heights[nr][nc] - heights[r][c]));
                if (ne < dist[nr][nc]) {
                    dist[nr][nc] = ne;
                    pq.offer(new int[]{nr, nc, ne});
                }
            }
        }
        return dist[m - 1][n - 1];
    }
}`,
  "s15-shortest_path_undirected_graph_unit_dist": `import java.util.*;

public class Solution {
    public int[] shortestPath(int n, List<List<Integer>> adj, int src) {
        int[] dist = new int[n];
        Arrays.fill(dist, -1);
        Queue<Integer> q = new ArrayDeque<>();
        q.offer(src);
        dist[src] = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : adj.get(u)) {
                if (dist[v] == -1) {
                    dist[v] = dist[u] + 1;
                    q.offer(v);
                }
            }
        }
        return dist;
    }
}`,
  "s15-accounts_merged": `import java.util.*;

public class Solution {
    public List<List<String>> accountsMerge(List<List<String>> accounts) {
        Map<String, Integer> emailToId = new HashMap<>();
        DisjointSet dsu = new DisjointSet(accounts.size());
        for (int i = 0; i < accounts.size(); i++) {
            for (int j = 1; j < accounts.get(i).size(); j++) {
                String email = accounts.get(i).get(j);
                Integer prev = emailToId.putIfAbsent(email, i);
                if (prev != null) dsu.union(i, prev);
            }
        }
        Map<Integer, List<String>> merged = new HashMap<>();
        Map<Integer, String> names = new HashMap<>();
        for (int i = 0; i < accounts.size(); i++) {
            int root = dsu.find(i);
            names.put(root, accounts.get(i).get(0));
            merged.computeIfAbsent(root, k -> new ArrayList<>())
                .addAll(accounts.get(i).subList(1, accounts.get(i).size()));
        }
        List<List<String>> result = new ArrayList<>();
        for (var e : merged.entrySet()) {
            List<String> emails = new ArrayList<>(new TreeSet<>(e.getValue()));
            List<String> account = new ArrayList<>();
            account.add(names.get(e.getKey()));
            account.addAll(emails);
            result.add(account);
        }
        return result;
    }

    private static class DisjointSet {
        private final int[] parent;
        DisjointSet(int n) {
            parent = new int[n];
            for (int i = 0; i < n; i++) parent[i] = i;
        }
        int find(int x) {
            if (parent[x] != x) parent[x] = find(parent[x]);
            return parent[x];
        }
        void union(int a, int b) {
            int ra = find(a), rb = find(b);
            if (ra != rb) parent[ra] = rb;
        }
    }
}`,
  "s15-kruskal": `import java.util.*;

public class Solution {
    // edges {u, v, w}; returns MST total weight.
    public int kruskalMST(int n, int[][] edges) {
        Arrays.sort(edges, Comparator.comparingInt(e -> e[2]));
        DisjointSet dsu = new DisjointSet(n);
        int total = 0, taken = 0;
        for (int[] e : edges) {
            if (dsu.union(e[0], e[1])) {
                total += e[2];
                if (++taken == n - 1) break;
            }
        }
        return taken == n - 1 ? total : -1;
    }

    private static class DisjointSet {
        private final int[] parent;
        private final int[] rank;
        DisjointSet(int n) {
            parent = new int[n];
            rank = new int[n];
            for (int i = 0; i < n; i++) parent[i] = i;
        }
        int find(int x) {
            if (parent[x] != x) parent[x] = find(parent[x]);
            return parent[x];
        }
        boolean union(int a, int b) {
            int ra = find(a), rb = find(b);
            if (ra == rb) return false;
            if (rank[ra] < rank[rb]) {
                int t = ra; ra = rb; rb = t;
            }
            parent[rb] = ra;
            if (rank[ra] == rank[rb]) rank[ra]++;
            return true;
        }
    }
}`,
  "s15-making_large_island": `import java.util.*;

public class Solution {
    public int largestIsland(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int[][] comp = new int[m][n];
        Map<Integer, Integer> sizes = new HashMap<>();
        int compId = 2;
        int best = 0;
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (grid[i][j] == 1 && comp[i][j] == 0) {
                    int size = dfs(grid, comp, i, j, compId, dirs);
                    sizes.put(compId, size);
                    best = Math.max(best, size);
                    compId++;
                }
            }
        }
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (grid[i][j] != 0) continue;
                Set<Integer> neighbors = new HashSet<>();
                int total = 1;
                for (int[] d : dirs) {
                    int r = i + d[0], c = j + d[1];
                    if (r >= 0 && c >= 0 && r < m && c < n && comp[r][c] >= 2) {
                        neighbors.add(comp[r][c]);
                    }
                }
                for (int id : neighbors) total += sizes.getOrDefault(id, 0);
                best = Math.max(best, total);
            }
        }
        return best;
    }

    private int dfs(int[][] grid, int[][] comp, int i, int j, int id, int[][] dirs) {
        if (i < 0 || j < 0 || i >= grid.length || j >= grid[0].length) return 0;
        if (grid[i][j] == 0 || comp[i][j] != 0) return 0;
        comp[i][j] = id;
        int size = 1;
        for (int[] d : dirs) size += dfs(grid, comp, i + d[0], j + d[1], id, dirs);
        return size;
    }
}`,
  "s15-most_stone_removed_same_row_col": `import java.util.*;

public class Solution {
    public int removeStones(int[][] stones) {
        Map<Integer, Integer> rowParent = new HashMap<>();
        Map<Integer, Integer> colParent = new HashMap<>();
        Set<Integer> rows = new HashSet<>(), cols = new HashSet<>();
        for (int[] s : stones) {
            rows.add(s[0]);
            cols.add(s[1] + 100000);
            union(rowParent, colParent, s[0], s[1] + 100000);
        }
        Set<Integer> roots = new HashSet<>();
        for (int[] s : stones) roots.add(find(rowParent, colParent, s[0]));
        return stones.length - roots.size();
    }

    private int find(Map<Integer, Integer> rp, Map<Integer, Integer> cp, int x) {
        Map<Integer, Integer> parent = x >= 100000 ? cp : rp;
        int root = x;
        while (parent.getOrDefault(root, root) != root) root = parent.get(root);
        return root;
    }

    private void union(Map<Integer, Integer> rp, Map<Integer, Integer> cp, int a, int b) {
        int ra = find(rp, cp, a), rb = find(rp, cp, b);
        if (ra == rb) return;
        Map<Integer, Integer> parent = ra >= 100000 ? cp : rp;
        parent.put(ra, rb);
    }
}`,
  "s15-no_of_islands_2": `import java.util.*;

public class Solution {
    public List<Integer> numIslands2(int m, int n, int[][] positions) {
        DisjointSet dsu = new DisjointSet(m * n);
        boolean[][] land = new boolean[m][n];
        List<Integer> result = new ArrayList<>();
        int islands = 0;
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        for (int[] p : positions) {
            int r = p[0], c = p[1];
            if (!land[r][c]) {
                land[r][c] = true;
                islands++;
                int id = r * n + c;
                for (int[] d : dirs) {
                    int nr = r + d[0], nc = c + d[1];
                    if (nr >= 0 && nc >= 0 && nr < m && nc < n && land[nr][nc]) {
                        if (dsu.union(id, nr * n + nc)) islands--;
                    }
                }
            }
            result.add(islands);
        }
        return result;
    }

    private static class DisjointSet {
        private final int[] parent;
        DisjointSet(int n) {
            parent = new int[n];
            for (int i = 0; i < n; i++) parent[i] = i;
        }
        int find(int x) {
            if (parent[x] != x) parent[x] = find(parent[x]);
            return parent[x];
        }
        boolean union(int a, int b) {
            int ra = find(a), rb = find(b);
            if (ra == rb) return false;
            parent[ra] = rb;
            return true;
        }
    }
}`,
  "s15-operations_to_make_network_connected": `public class Solution {
    public int makeConnected(int n, int[][] connections) {
        if (connections.length < n - 1) return -1;
        DisjointSet dsu = new DisjointSet(n);
        int extra = 0;
        for (int[] e : connections) {
            if (!dsu.union(e[0], e[1])) extra++;
        }
        int components = 0;
        for (int i = 0; i < n; i++) if (dsu.find(i) == i) components++;
        return components - 1 <= extra ? components - 1 : -1;
    }

    private static class DisjointSet {
        private final int[] parent;
        DisjointSet(int n) {
            parent = new int[n];
            for (int i = 0; i < n; i++) parent[i] = i;
        }
        int find(int x) {
            if (parent[x] != x) parent[x] = find(parent[x]);
            return parent[x];
        }
        boolean union(int a, int b) {
            int ra = find(a), rb = find(b);
            if (ra == rb) return false;
            parent[ra] = rb;
            return true;
        }
    }
}`,
  "s15-articulation_points": `import java.util.*;

public class Solution {
    private int timer;
    private final List<Integer> points = new ArrayList<>();

    public List<Integer> articulationPoints(int n, List<List<Integer>> adj) {
        int[] disc = new int[n], low = new int[n];
        Arrays.fill(disc, -1);
        for (int i = 0; i < n; i++) {
            if (disc[i] == -1) dfs(i, -1, adj, disc, low);
        }
        Collections.sort(points);
        return points;
    }

    private void dfs(int u, int parent, List<List<Integer>> adj, int[] disc, int[] low) {
        timer++;
        disc[u] = low[u] = timer;
        int children = 0;
        for (int v : adj.get(u)) {
            if (disc[v] == -1) {
                children++;
                dfs(v, u, adj, disc, low);
                low[u] = Math.min(low[u], low[v]);
                if (parent != -1 && low[v] >= disc[u]) addPoint(u);
                if (parent == -1 && children > 1) addPoint(u);
            } else if (v != parent) {
                low[u] = Math.min(low[u], disc[v]);
            }
        }
    }

    private void addPoint(int u) {
        if (!points.contains(u)) points.add(u);
    }
}`,
  "s15-critical_connections_network": `import java.util.*;

public class Solution {
    private int timer;
    private final List<List<Integer>> bridges = new ArrayList<>();

    public List<List<Integer>> criticalConnections(int n, List<List<Integer>> connections) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (List<Integer> e : connections) {
            adj.get(e.get(0)).add(e.get(1));
            adj.get(e.get(1)).add(e.get(0));
        }
        int[] disc = new int[n], low = new int[n];
        Arrays.fill(disc, -1);
        for (int i = 0; i < n; i++) {
            if (disc[i] == -1) dfs(i, -1, adj, disc, low);
        }
        return bridges;
    }

    private void dfs(int u, int parent, List<List<Integer>> adj, int[] disc, int[] low) {
        timer++;
        disc[u] = low[u] = timer;
        for (int v : adj.get(u)) {
            if (disc[v] == -1) {
                dfs(v, u, adj, disc, low);
                low[u] = Math.min(low[u], low[v]);
                if (low[v] > disc[u]) bridges.add(List.of(u, v));
            } else if (v != parent) {
                low[u] = Math.min(low[u], disc[v]);
            }
        }
    }
}`,
  "s15-kosarju_algo": `import java.util.*;

public class Solution {
    // Kosaraju: finish-order pass, then components on the reversed graph.
    public List<List<Integer>> stronglyConnectedComponents(int n, List<List<Integer>> adj) {
        List<List<Integer>> rev = new ArrayList<>();
        for (int i = 0; i < n; i++) rev.add(new ArrayList<>());
        for (int u = 0; u < n; u++) {
            for (int v : adj.get(u)) rev.get(v).add(u);
        }
        boolean[] visited = new boolean[n];
        Deque<Integer> order = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            if (!visited[i]) dfsOrder(i, adj, visited, order);
        }
        Arrays.fill(visited, false);
        List<List<Integer>> components = new ArrayList<>();
        while (!order.isEmpty()) {
            int u = order.pop();
            if (!visited[u]) {
                List<Integer> comp = new ArrayList<>();
                dfsCollect(u, rev, visited, comp);
                components.add(comp);
            }
        }
        return components;
    }

    private void dfsOrder(int u, List<List<Integer>> adj, boolean[] visited, Deque<Integer> order) {
        visited[u] = true;
        for (int v : adj.get(u)) {
            if (!visited[v]) dfsOrder(v, adj, visited, order);
        }
        order.push(u);
    }

    private void dfsCollect(int u, List<List<Integer>> rev, boolean[] visited, List<Integer> comp) {
        visited[u] = true;
        comp.add(u);
        for (int v : rev.get(u)) {
            if (!visited[v]) dfsCollect(v, rev, visited, comp);
        }
    }
}`,

  /* ── Step 16 (remaining): DP fundamentals → subsequences ──────────────── */
  "s16-frog_jump_k_distance": `import java.util.*;

public class Solution {
    public static int frogJumpK(int[] height, int k) {
        int n = height.length;
        int[] dp = new int[n];
        Arrays.fill(dp, Integer.MAX_VALUE);
        dp[0] = 0;
        for (int i = 1; i < n; i++) {
            for (int j = 1; j <= k && i - j >= 0; j++) {
                dp[i] = Math.min(dp[i], dp[i - j] + Math.abs(height[i] - height[i - j]));
            }
        }
        return dp[n - 1];
    }
}`,
  "s16-ninja_training": `public class Solution {
    public static int ninjaTraining(int[][] points) {
        int n = points.length;
        int[] prev = points[0].clone();
        for (int day = 1; day < n; day++) {
            int[] cur = new int[3];
            for (int task = 0; task < 3; task++) {
                int best = 0;
                for (int last = 0; last < 3; last++) {
                    if (last != task) best = Math.max(best, prev[last]);
                }
                cur[task] = best + points[day][task];
            }
            prev = cur;
        }
        return Math.max(prev[0], Math.max(prev[1], prev[2]));
    }
}`,
  "s16-triangle": `import java.util.*;

public class Solution {
    public int minimumTotal(List<List<Integer>> triangle) {
        int n = triangle.size();
        int[] dp = new int[n];
        for (int j = 0; j < n; j++) dp[j] = triangle.get(n - 1).get(j);
        for (int row = n - 2; row >= 0; row--) {
            for (int col = 0; col <= row; col++) {
                dp[col] = triangle.get(row).get(col) + Math.min(dp[col], dp[col + 1]);
            }
        }
        return dp[0];
    }
}`,
  "s16-unique_path2": `public class Solution {
    public int uniquePathsWithObstacles(int[][] obstacleGrid) {
        int m = obstacleGrid.length, n = obstacleGrid[0].length;
        if (obstacleGrid[0][0] == 1 || obstacleGrid[m - 1][n - 1] == 1) return 0;
        int[] dp = new int[n];
        dp[0] = 1;
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (obstacleGrid[i][j] == 1) dp[j] = 0;
                else if (j > 0) dp[j] += dp[j - 1];
            }
        }
        return dp[n - 1];
    }
}`,
  "s16-cherry_pickup": `import java.util.*;

// Cherry Pickup I (falling path from top-left, down/right, back to start reversed).
public class Solution {
    public int cherryPickup(int[][] grid) {
        int n = grid.length;
        int[][] dp = new int[n][n];
        for (int[] row : dp) Arrays.fill(row, Integer.MIN_VALUE / 2);
        dp[0][0] = grid[0][0];
        for (int step = 1; step < 2 * n - 1; step++) {
            int[][] next = new int[n][n];
            for (int[] row : next) Arrays.fill(row, Integer.MIN_VALUE / 2);
            for (int x1 = Math.max(0, step - (n - 1)); x1 <= Math.min(n - 1, step); x1++) {
                int y1 = step - x1;
                for (int x2 = Math.max(0, step - (n - 1)); x2 <= Math.min(n - 1, step); x2++) {
                    int y2 = step - x2;
                    if (grid[x1][y1] == -1 || grid[x2][y2] == -1) continue;
                    int best = Integer.MIN_VALUE / 2;
                    int[][] dirs = {{-1, 0}, {0, -1}};
                    for (int[] d1 : dirs) for (int[] d2 : dirs) {
                        int px1 = x1 + d1[0], py1 = y1 + d1[1];
                        int px2 = x2 + d2[0], py2 = y2 + d2[1];
                        if (px1 < 0 || py1 < 0 || px2 < 0 || py2 < 0) continue;
                        best = Math.max(best, dp[px1][py2]);
                    }
                    int add = grid[x1][y1] + (x1 == x2 && y1 == y2 ? 0 : grid[x2][y2]);
                    next[x1][x2] = best + add;
                }
            }
            dp = next;
        }
        return Math.max(0, dp[n - 1][n - 1]);
    }
}`,
  "s16-ninja_friends": `import java.util.*;

// Cherry Pickup II (two persons walk down collecting max points).
public class Solution {
    public int maximumChocolates(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int[][] prev = new int[n][n];
        for (int j = 0; j < n; j++) prev[j] = Integer.MIN_VALUE / 2;
        prev[0][n - 1] = grid[0][0] + grid[0][n - 1];
        if (n == 1) prev[0][0] = grid[0][0];
        for (int row = 1; row < m; row++) {
            int[][] cur = new int[n][n];
            for (int[] r : cur) Arrays.fill(r, Integer.MIN_VALUE / 2);
            for (int c1 = 0; c1 < n; c1++) {
                for (int c2 = 0; c2 < n; c2++) {
                    int best = Integer.MIN_VALUE / 2;
                    for (int dc1 = -1; dc1 <= 1; dc1++) {
                        for (int dc2 = -1; dc2 <= 1; dc2++) {
                            int pc1 = c1 + dc1, pc2 = c2 + dc2;
                            if (pc1 < 0 || pc1 >= n || pc2 < 0 || pc2 >= n) continue;
                            best = Math.max(best, prev[pc1][pc2]);
                        }
                    }
                    int add = grid[row][c1] + (c1 == c2 ? 0 : grid[row][c2]);
                    cur[c1][c2] = best + add;
                }
            }
            prev = cur;
        }
        int answer = 0;
        for (int[] row : prev) {
            for (int v : row) answer = Math.max(answer, v);
        }
        return answer;
    }
}`,
  "s16-assign_cookies": `import java.util.*;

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
  "s16-coin_change2": `public class Solution {
    public int change(int amount, int[] coins) {
        int[] dp = new int[amount + 1];
        dp[0] = 1;
        for (int coin : coins) {
            for (int x = coin; x <= amount; x++) dp[x] += dp[x - coin];
        }
        return dp[amount];
    }
}`,
  "s16-count_subset_sum_k": `public class Solution {
    public static int countSubsetsWithSumK(int[] arr, int k) {
        int[] dp = new int[k + 1];
        dp[0] = 1;
        for (int x : arr) {
            for (int s = k; s >= x; s--) dp[s] += dp[s - x];
        }
        return dp[k];
    }
}`,
  "s16-count_partition_given_diff": `public class Solution {
    public static int countPartitionsWithDiff(int[] arr, int diff) {
        int total = 0;
        for (int x : arr) total += x;
        if ((total + diff) % 2 != 0 || total < diff) return 0;
        int target = (total + diff) / 2;
        int[] dp = new int[target + 1];
        dp[0] = 1;
        for (int x : arr) {
            for (int s = target; s >= x; s--) dp[s] += dp[s - x];
        }
        return dp[target];
    }
}`,
  "s16-partition_equal_subset_sum": `import java.util.*;

public class Solution {
    public boolean canPartition(int[] nums) {
        int total = 0;
        for (int x : nums) total += x;
        if (total % 2 != 0) return false;
        return subsetSum(nums, total / 2);
    }

    private boolean subsetSum(int[] arr, int target) {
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
  "s16-partition_array_into_2_minimize_sum_difference": `import java.util.*;

public class Solution {
    public int minimumDifference(int[] nums) {
        int total = 0;
        for (int x : nums) total += x;
        boolean[] dp = new boolean[total + 1];
        dp[0] = true;
        for (int x : nums) {
            for (int s = total; s >= x; s--) {
                if (dp[s - x]) dp[s] = true;
            }
        }
        int best = total;
        for (int s = 0; s <= total / 2; s++) {
            if (dp[s]) best = Math.min(best, total - 2 * s);
        }
        return best;
    }
}`,
  "s16-target_sum": `import java.util.*;

public class Solution {
    public int findTargetSumWays(int[] nums, int target) {
        int total = 0;
        for (int x : nums) total += x;
        if (Math.abs(target) > total || (total + target) % 2 != 0) return 0;
        int need = (total + target) / 2;
        int[] dp = new int[need + 1];
        dp[0] = 1;
        for (int x : nums) {
            for (int s = need; s >= x; s--) dp[s] += dp[s - x];
        }
        return dp[need];
    }
}`,
  "s16-rod_cutting": `public class Solution {
    public static int rodCutting(int[] prices) {
        int n = prices.length;
        int[] dp = new int[n + 1];
        for (int len = 1; len <= n; len++) {
            for (int cut = 1; cut <= len; cut++) {
                dp[len] = Math.max(dp[len], prices[cut - 1] + dp[len - cut]);
            }
        }
        return dp[n];
    }
}`,

  /* ── Step 16 (remaining): DP on strings ───────────────────────────────── */
  "s16-delete_operations_from_two_strings": `public class Solution {
    public int minDistance(String word1, String word2) {
        int lcs = longestCommonSubsequenceLength(word1, word2);
        return (word1.length() - lcs) + (word2.length() - lcs);
    }

    private int longestCommonSubsequenceLength(String a, String b) {
        int[] prev = new int[b.length() + 1], cur = new int[b.length() + 1];
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                cur[j] = a.charAt(i - 1) == b.charAt(j - 1)
                    ? prev[j - 1] + 1
                    : Math.max(prev[j], cur[j - 1]);
            }
            int[] t = prev; prev = cur; cur = t;
        }
        return prev[b.length()];
    }
}`,
  "s16-distinct_subsequences": `import java.util.*;

public class Solution {
    public int numDistinct(String s, String t) {
        int m = s.length(), n = t.length();
        int[] dp = new int[n + 1];
        dp[0] = 1;
        for (int i = 1; i <= m; i++) {
            for (int j = Math.min(i, n); j >= 1; j--) {
                if (s.charAt(i - 1) == t.charAt(j - 1)) dp[j] += dp[j - 1];
            }
        }
        return dp[n];
    }
}`,
  "s16-longest_common_substring": `public class Solution {
    public int longestCommonSubstringLength(String a, String b) {
        int[] prev = new int[b.length() + 1], cur = new int[b.length() + 1];
        int best = 0;
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                cur[j] = a.charAt(i - 1) == b.charAt(j - 1) ? prev[j - 1] + 1 : 0;
                best = Math.max(best, cur[j]);
            }
            int[] t = prev; prev = cur; cur = t;
        }
        return best;
    }
}`,
  "s16-print_longest_common_substring": `public class Solution {
    public static String longestCommonSubstring(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        int bestLen = 0, bestEnd = 0;
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) {
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                    if (dp[i][j] > bestLen) {
                        bestLen = dp[i][j];
                        bestEnd = i;
                    }
                }
            }
        }
        return a.substring(bestEnd - bestLen, bestEnd);
    }
}`,
  "s16-longest_palindrome_subsequence": `public class Solution {
    public int longestPalindromeSubseq(String s) {
        String reversed = new StringBuilder(s).reverse().toString();
        return lcs(s, reversed);
    }

    private int lcs(String a, String b) {
        int[] prev = new int[b.length() + 1], cur = new int[b.length() + 1];
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                cur[j] = a.charAt(i - 1) == b.charAt(j - 1)
                    ? prev[j - 1] + 1
                    : Math.max(prev[j], cur[j - 1]);
            }
            int[] t = prev; prev = cur; cur = t;
        }
        return prev[b.length()];
    }
}`,
  "s16-minimum_insertion_steps_to_make_string_palindrome": `public class Solution {
    public int minInsertions(String s) {
        String reversed = new StringBuilder(s).reverse().toString();
        return s.length() - lcs(s, reversed);
    }

    private int lcs(String a, String b) {
        int[] prev = new int[b.length() + 1], cur = new int[b.length() + 1];
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                cur[j] = a.charAt(i - 1) == b.charAt(j - 1)
                    ? prev[j - 1] + 1
                    : Math.max(prev[j], cur[j - 1]);
            }
            int[] t = prev; prev = cur; cur = t;
        }
        return prev[b.length()];
    }
}`,
  "s16-shortest_common_supersequence": `public class Solution {
    public String shortestCommonSupersequence(String str1, String str2) {
        int m = str1.length(), n = str2.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                dp[i][j] = str1.charAt(i - 1) == str2.charAt(j - 1)
                    ? dp[i - 1][j - 1] + 1
                    : Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
        StringBuilder sb = new StringBuilder();
        int i = m, j = n;
        while (i > 0 && j > 0) {
            if (str1.charAt(i - 1) == str2.charAt(j - 1)) {
                sb.append(str1.charAt(i - 1));
                i--;
                j--;
            } else if (dp[i - 1][j] > dp[i][j - 1]) {
                sb.append(str1.charAt(i - 1));
                i--;
            } else {
                sb.append(str2.charAt(j - 1));
                j--;
            }
        }
        while (i > 0) sb.append(str1.charAt(--i));
        while (j > 0) sb.append(str2.charAt(--j));
        return sb.reverse().toString();
    }
}`,
  "s16-wildcard_matching": `public class Solution {
    public boolean isMatch(String s, String p) {
        int m = s.length(), n = p.length();
        boolean[][] dp = new boolean[m + 1][n + 1];
        dp[0][0] = true;
        for (int j = 1; j <= n; j++) {
            if (p.charAt(j - 1) == '*') dp[0][j] = dp[0][j - 1];
        }
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                char pc = p.charAt(j - 1);
                if (pc == '*') {
                    dp[i][j] = dp[i][j - 1] || dp[i - 1][j];
                } else if (pc == '?' || pc == s.charAt(i - 1)) {
                    dp[i][j] = dp[i - 1][j - 1];
                }
            }
        }
        return dp[m][n];
    }
}`,

  /* ── Step 16 (remaining): stocks, LIS, MCM, squares ───────────────────── */
  "s16-best_time_to_buy_and_sell_stock_2": `public class Solution {
    public int maxProfit(int[] prices) {
        int profit = 0;
        for (int i = 1; i < prices.length; i++) {
            if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1];
        }
        return profit;
    }
}`,
  "s16-best_time_to_buy_and_sell_stocks_3": `public class Solution {
    public int maxProfit(int[] prices) {
        int buy1 = Integer.MIN_VALUE / 2, sell1 = 0, buy2 = Integer.MIN_VALUE / 2, sell2 = 0;
        for (int p : prices) {
            buy1 = Math.max(buy1, -p);
            sell1 = Math.max(sell1, buy1 + p);
            buy2 = Math.max(buy2, sell1 - p);
            sell2 = Math.max(sell2, buy2 + p);
        }
        return sell2;
    }
}`,
  "s16-best_time_to_buy_and_sell_stocks_4": `import java.util.*;

public class Solution {
    public int maxProfit(int k, int[] prices) {
        if (prices.length == 0) return 0;
        int[] buy = new int[k];
        int[] sell = new int[k];
        Arrays.fill(buy, Integer.MIN_VALUE / 2);
        for (int p : prices) {
            for (int t = 0; t < k; t++) {
                int prevSell = t == 0 ? 0 : sell[t - 1];
                buy[t] = Math.max(buy[t], prevSell - p);
                sell[t] = Math.max(sell[t], buy[t] + p);
            }
        }
        return sell[k - 1];
    }
}`,
  "s16-best_time_to_buy_and_sell_stocks_5_with_cooldown": `public class Solution {
    public int maxProfit(int[] prices) {
        int hold = Integer.MIN_VALUE / 2, sold = 0, rest = 0;
        for (int p : prices) {
            int prevSold = sold;
            sold = hold + p;
            hold = Math.max(hold, rest - p);
            rest = Math.max(rest, prevSold);
        }
        return Math.max(sold, rest);
    }
}`,
  "s16-best_time_to_buy_and_sell_stocks_6_with_transaction_fee": `public class Solution {
    public int maxProfit(int[] prices, int fee) {
        int cash = 0, hold = Integer.MIN_VALUE / 2;
        for (int p : prices) {
            int prevCash = cash;
            cash = Math.max(cash, hold + p);
            hold = Math.max(hold, prevCash - p - fee);
        }
        return cash;
    }
}`,
  "s16-largest_divisible_subset": `import java.util.*;

public class Solution {
    public List<Integer> largestDivisibleSubset(int[] nums) {
        Arrays.sort(nums);
        int n = nums.length;
        int[] dp = new int[n];
        int[] prev = new int[n];
        Arrays.fill(dp, 1);
        Arrays.fill(prev, -1);
        int bestIdx = 0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[i] % nums[j] == 0 && dp[j] + 1 > dp[i]) {
                    dp[i] = dp[j] + 1;
                    prev[i] = j;
                }
            }
            if (dp[i] > dp[bestIdx]) bestIdx = i;
        }
        List<Integer> result = new ArrayList<>();
        for (int i = bestIdx; i != -1; i = prev[i]) result.add(nums[i]);
        Collections.reverse(result);
        return result;
    }
}`,
  "s16-largest_string_chain": `import java.util.*;

public class Solution {
    public int longestStrChain(String[] words) {
        Arrays.sort(words, Comparator.comparingInt(String::length));
        Map<String, Integer> dp = new HashMap<>();
        int best = 0;
        for (String w : words) {
            int cur = 1;
            for (int i = 0; i < w.length(); i++) {
                String pred = w.substring(0, i) + w.substring(i + 1);
                cur = Math.max(cur, dp.getOrDefault(pred, 0) + 1);
            }
            dp.put(w, cur);
            best = Math.max(best, cur);
        }
        return best;
    }
}`,
  "s16-lis_binary_search": `import java.util.*;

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
  "s16-longest_bitonic_subsequence": `public class Solution {
    public int longestBitonicSubsequence(int[] nums) {
        int n = nums.length;
        int[] lis = new int[n];
        int[] lds = new int[n];
        java.util.Arrays.fill(lis, 1);
        java.util.Arrays.fill(lds, 1);
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[j] < nums[i]) lis[i] = Math.max(lis[i], lis[j] + 1);
            }
        }
        int best = 0;
        for (int i = n - 1; i >= 0; i--) {
            for (int j = n - 1; j > i; j--) {
                if (nums[j] < nums[i]) lds[i] = Math.max(lds[i], lds[j] + 1);
            }
            if (lis[i] > 1 && lds[i] > 1) best = Math.max(best, lis[i] + lds[i] - 1);
        }
        return best;
    }
}`,
  "s16-number_longest_increasing_subsequence": `import java.util.*;

public class Solution {
    public int findNumberOfLIS(int[] nums) {
        int n = nums.length;
        int[] len = new int[n];
        int[] cnt = new int[n];
        Arrays.fill(len, 1);
        Arrays.fill(cnt, 1);
        int best = 1;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[j] < nums[i]) {
                    if (len[j] + 1 > len[i]) {
                        len[i] = len[j] + 1;
                        cnt[i] = cnt[j];
                    } else if (len[j] + 1 == len[i]) {
                        cnt[i] += cnt[j];
                    }
                }
            }
            best = Math.max(best, len[i]);
        }
        int total = 0;
        for (int i = 0; i < n; i++) {
            if (len[i] == best) total += cnt[i];
        }
        return total;
    }
}`,
  "s16-print_longest_increasing_subsequence": `import java.util.*;

public class Solution {
    public static List<Integer> longestIncreasingSubsequence(int[] nums) {
        int n = nums.length;
        int[] dp = new int[n];
        int[] prev = new int[n];
        Arrays.fill(dp, 1);
        Arrays.fill(prev, -1);
        int bestIdx = 0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
                    dp[i] = dp[j] + 1;
                    prev[i] = j;
                }
            }
            if (dp[i] > dp[bestIdx]) bestIdx = i;
        }
        List<Integer> result = new ArrayList<>();
        for (int i = bestIdx; i != -1; i = prev[i]) result.add(nums[i]);
        Collections.reverse(result);
        return result;
    }
}`,
  "s16-mcm": `import java.util.*;

public class Solution {
    private final Map<String, Integer> memo = new HashMap<>();

    public int minCost(int[] arr) {
        return solve(arr, 1, arr.length - 1);
    }

    private int solve(int[] arr, int i, int j) {
        if (i >= j) return 0;
        String key = i + "," + j;
        if (memo.containsKey(key)) return memo.get(key);
        int best = Integer.MAX_VALUE;
        for (int k = i; k < j; k++) {
            int cost = solve(arr, i, k) + solve(arr, k + 1, j)
                + arr[i - 1] * arr[k] * arr[j];
            best = Math.min(best, cost);
        }
        memo.put(key, best);
        return best;
    }
}`,
  "s16-mcm_bottomup": `public class Solution {
    public int minCostBottomUp(int[] arr) {
        int n = arr.length;
        int[][] dp = new int[n][n];
        for (int len = 2; len < n; len++) {
            for (int i = 1; i + len - 1 < n; i++) {
                int j = i + len - 1;
                int best = Integer.MAX_VALUE;
                for (int k = i; k < j; k++) {
                    int cost = dp[i][k] + dp[k + 1][j] + arr[i - 1] * arr[k] * arr[j];
                    best = Math.min(best, cost);
                }
                dp[i][j] = best;
            }
        }
        return dp[1][n - 1];
    }
}`,
  "s16-burst_ballons": `public class Solution {
    public int maxCoins(int[] nums) {
        int n = nums.length;
        int[] a = new int[n + 2];
        System.arraycopy(nums, 0, a, 1, n);
        a[0] = a[n + 1] = 1;
        int[][] dp = new int[n + 2][n + 2];
        for (int len = 2; len < n + 2; len++) {
            for (int left = 0; left + len - 1 < n + 2; left++) {
                int right = left + len - 1;
                for (int k = left + 1; k < right; k++) {
                    dp[left][right] = Math.max(dp[left][right],
                        dp[left][k] + dp[k][right] + a[left] * a[k] * a[right]);
                }
            }
        }
        return dp[0][n + 1];
    }
}`,
  "s16-min_cost_cut_sticks": `import java.util.*;

public class Solution {
    public int minCost(int n, int[] cuts) {
        Arrays.sort(cuts);
        int m = cuts.length + 2;
        int[] c = new int[m];
        c[0] = 0;
        c[m - 1] = n;
        System.arraycopy(cuts, 0, c, 1, cuts.length);
        int[][] dp = new int[m][m];
        for (int len = 2; len < m; len++) {
            for (int i = 0; i + len - 1 < m; i++) {
                int j = i + len - 1;
                int best = Integer.MAX_VALUE;
                for (int k = i + 1; k < j; k++) {
                    best = Math.min(best, dp[i][k] + dp[k][j] + (c[j] - c[i]));
                }
                dp[i][j] = best;
            }
        }
        return dp[0][m - 1];
    }
}`,
  "s16-palindrome_partioning2": `public class Solution {
    public int minCut(String s) {
        int n = s.length();
        boolean[][] isPal = new boolean[n][n];
        for (int len = 1; len <= n; len++) {
            for (int i = 0; i + len - 1 < n; i++) {
                int j = i + len - 1;
                isPal[i][j] = s.charAt(i) == s.charAt(j) && (len <= 2 || isPal[i + 1][j - 1]);
            }
        }
        int[] dp = new int[n];
        for (int i = 0; i < n; i++) {
            if (isPal[0][i]) {
                dp[i] = 0;
                continue;
            }
            dp[i] = i;
            for (int j = 1; j <= i; j++) {
                if (isPal[j][i]) dp[i] = Math.min(dp[i], dp[j - 1] + 1);
            }
        }
        return dp[n - 1];
    }
}`,
  "s16-parsing_boolean_expression": `import java.util.*;

public class Solution {
    private int idx;

    public boolean parseBoolExpr(String expression) {
        idx = 0;
        return parse(expression.toCharArray());
    }

    private boolean parse(char[] e) {
        char c = e[idx++];
        if (c == 't') return true;
        if (c == 'f') return false;
        if (c == '!') {
            idx++; // '('
            boolean inside = parse(e);
            idx++; // ')'
            return !inside;
        }
        idx++; // '('
        boolean isAnd = c == '&';
        boolean result = isAnd;
        while (e[idx] != ')') {
            boolean val = parse(e);
            result = isAnd ? (result && val) : (result || val);
            if (e[idx] == ',') idx++;
        }
        idx++; // ')'
        return result;
    }
}`,
  "s16-partition_array_max_sum": `public class Solution {
    public int maxSumAfterPartitioning(int[] arr, int k) {
        int n = arr.length;
        int[] dp = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            int maxVal = 0;
            for (int j = i; j > Math.max(0, i - k); j--) {
                maxVal = Math.max(maxVal, arr[j - 1]);
                dp[i] = Math.max(dp[i], dp[j - 1] + maxVal * (i - j + 1));
            }
        }
        return dp[n];
    }
}`,
  "s16-count_square_submatrices_with_allones": `public class Solution {
    public int countSquares(int[][] mat) {
        int m = mat.length, n = mat[0].length;
        int[][] dp = new int[m][n];
        int total = 0;
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (mat[i][j] == 1) {
                    dp[i][j] = (i == 0 || j == 0)
                        ? 1
                        : 1 + Math.min(dp[i - 1][j], Math.min(dp[i][j - 1], dp[i - 1][j - 1]));
                    total += dp[i][j];
                }
            }
        }
        return total;
    }
}`,
  "s16-maximal_rectangles": `import java.util.*;

public class Solution {
    public int maximalRectangle(char[][] matrix) {
        if (matrix.length == 0) return 0;
        int[] heights = new int[matrix[0].length];
        int best = 0;
        for (char[] row : matrix) {
            for (int j = 0; j < row.length; j++) {
                heights[j] = row[j] == '1' ? heights[j] + 1 : 0;
            }
            best = Math.max(best, largestRectangle(heights));
        }
        return best;
    }

    private int largestRectangle(int[] heights) {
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
};
