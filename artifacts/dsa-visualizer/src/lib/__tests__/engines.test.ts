import { describe, expect, it } from "vitest";
import { runJavaMain, runJavaTrace } from "../javaInterp";
import { traceResultToAnalysis } from "../traceResult";
import { buildQuestionHtml, buildResultHtml, detectVisualKind } from "../htmlVisual";
import { countProgress, revisionDueIds } from "../striverProgress";
import type { StriverQuestionRef } from "../../data/striverSheet";
import type { AnalysisResult } from "../ai/types";

const JAVA_TWO_SUM = `import java.util.*;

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

const JAVA_FIB = `public class Solution {
    public int fib(int n) {
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2);
    }
}`;

const JAVA_HELLO = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.nextLine();
        System.out.println("Hello, " + name + "!");
        int sum = 0;
        for (int i = 1; i <= 5; i++) sum += i;
        System.out.println("sum = " + sum);
    }
}`;

describe("Java interpreter tracing", () => {
  it("traces twoSum and returns the pair", () => {
    const run = runJavaTrace({
      language: "java",
      code: JAVA_TWO_SUM,
      functionName: "twoSum",
      args: { nums: [2, 7, 11, 15], target: 9 },
    });
    expect(run.error).toBeUndefined();
    expect(run.entryName).toBe("twoSum");
    expect(run.snapshots.length).toBeGreaterThan(3);
    expect(run.returnValue).toEqual({ kind: "array", items: [0, 1] });
  });

  it("records a deep call stack for recursion", () => {
    const run = runJavaTrace({
      language: "java",
      code: JAVA_FIB,
      functionName: "fib",
      args: { n: 6 },
    });
    expect(run.error).toBeUndefined();
    expect(run.returnValue).toBe(8);
    const maxDepth = Math.max(...run.snapshots.map((s) => s.callStack.length));
    expect(maxDepth).toBeGreaterThanOrEqual(5);
  });

  it("runs main() with Scanner stdin and captures stdout", () => {
    const res = runJavaMain(JAVA_HELLO, "World\n");
    expect(res.error).toBeUndefined();
    expect(res.stdout).toContain("Hello, World!");
    expect(res.stdout).toContain("sum = 15");
  });

  it("rejects unsupported constructs with a line-numbered error", () => {
    const bad = `public class Solution {
    public int f(int x) {
        switch (x) {
            default: return 0;
        }
    }
}`;
    const res = runJavaMain(bad, "");
    expect(res.error).toBeTruthy();
    expect(res.error).toMatch(/switch|Line \d+/i);
  });
});

describe("traceResultToAnalysis", () => {
  it("converts snapshots into steps with variables, arrays, and change diffs", () => {
    const analysis = traceResultToAnalysis(
      {
        snapshots: [
          {
            line: 2,
            fn: "twoSum",
            locals: { nums: { kind: "array", items: [2, 7] }, target: 9 },
            callStack: [],
          },
          {
            line: 3,
            fn: "twoSum",
            locals: {
              nums: { kind: "array", items: [2, 7] },
              target: 9,
              i: 0,
              complement: 7,
            },
            callStack: [],
          },
        ],
        stdout: "",
        totalSteps: 2,
        entryName: "twoSum",
      },
      "python",
      "def twoSum(nums, target):\n    pass",
    );
    expect(analysis.dryRun).toHaveLength(2);
    expect(analysis.dryRun[0].state.arrays[0]?.name).toBe("nums");
    expect(analysis.dryRun[0].state.arrays[0]?.cells).toHaveLength(2);
    expect(analysis.dryRun[1].description).toContain("changed");
    expect(analysis.code).toContain("def twoSum");
  });
});

function fakeQuestion(overrides: Partial<StriverQuestionRef>): StriverQuestionRef {
  return {
    id: "s15-dijkstra",
    title: "Dijkstra",
    repoPath: "Step 15 Graphslander/dijkstra.cpp",
    stepId: "step-15",
    stepTitle: "Graphs",
    topicId: "t",
    topicTitle: "Shortest Path",
    index: 300,
    ...overrides,
  };
}

describe("standalone HTML visualizations", () => {
  it("detects graph kind and emits a self-contained document", () => {
    const q = fakeQuestion({});
    expect(detectVisualKind(q)).toBe("graph");
    const { filename, html } = buildQuestionHtml(q);
    expect(filename).toBe("s15-dijkstra.html");
    expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain("renderGraph");
    expect(html).toContain('id="stage"');
  });

  it("detects binary-search kind from the step", () => {
    const q = fakeQuestion({
      id: "s4-search_insert_position",
      title: "Search Insert Position",
      stepId: "step-4",
      stepTitle: "Binary Search",
    });
    expect(detectVisualKind(q)).toBe("binary-search");
  });

  it("embeds a full AnalysisResult for replay anywhere", () => {
    const result: AnalysisResult = {
      pattern: "Hashing",
      patternExplanation: "",
      intuition: "",
      complexity: { time: "O(n)", space: "O(n)", explanation: "" },
      keyInsights: [],
      commonMistakes: [],
      edgeCases: [],
      memoryHook: "",
      code: "def containsDuplicate(nums):\n    return False",
      javaCode: "",
      cppCode: "",
      similarProblems: [],
      dryRun: [
        {
          stepNumber: 1,
          description: "Initialize an empty set 'seen'.",
          codeLineStart: 2,
          codeLineEnd: 2,
          state: {
            arrays: [
              {
                name: "nums",
                cells: [
                  { value: 1, highlighted: false },
                  { value: 1, highlighted: true },
                ],
                pointers: [{ name: "i", index: 1, color: "#fbbf24" }],
              },
            ],
            hashmaps: [],
            linkedLists: [],
            trees: [],
            graphs: [],
            matrices: [],
            stacks: [],
            queues: [],
            variables: [{ name: "target", value: 9, changed: false }],
          },
        },
      ],
    };
    const { filename, html } = buildResultHtml(result, { title: "Contains Duplicate" });
    expect(filename).toBe("contains-duplicate.html");
    expect(html).toContain("renderArrays");
    expect(html).toContain("Initialize an empty set 'seen'.");
    expect(html).toContain("containsDuplicate");
  });
});

describe("striver progress counting", () => {
  it("counts done/attempted/todo over an id list", () => {
    const counts = countProgress(
      { a: { s: "done", t: 10 }, b: { s: "attempted", t: 20 }, c: { s: "done", t: 30 } },
      ["a", "b", "c", "d"],
    );
    expect(counts).toEqual({ total: 4, done: 2, attempted: 1, todo: 1 });
  });

  it("flags spaced-repetition due ids (attempted 7d+, done 30d+, legacy attempted)", () => {
    const now = 100 * 86_400_000;
    const due = revisionDueIds(
      {
        recentAttempt: { s: "attempted", t: now - 2 * 86_400_000 },
        staleAttempt: { s: "attempted", t: now - 10 * 86_400_000 },
        legacyAttempt: { s: "attempted", t: 0 },
        freshDone: { s: "done", t: now - 5 * 86_400_000 },
        staleDone: { s: "done", t: now - 45 * 86_400_000 },
      },
      ["recentAttempt", "staleAttempt", "legacyAttempt", "freshDone", "staleDone", "todo"],
      now,
    );
    expect(due).toEqual(["staleAttempt", "legacyAttempt", "staleDone"]);
  });
});
