import { describe, expect, it } from "vitest";
import {
  buildSheetProblemText,
  dailySheetQuestion,
  extractJavaSignature,
} from "../sheetExamples";

const JAVA = `import java.util.*;

public class Solution {
    public static int[] twoSum(int[] nums, int target) {
        return new int[] {0, 1};
    }
}`;

describe("extractJavaSignature", () => {
  it("finds the first non-main public method signature", () => {
    expect(extractJavaSignature(JAVA)).toBe(
      "public static int[] twoSum(int[] nums, int target)",
    );
  });

  it("returns null when the solution is main-only", () => {
    const mainOnly = `public class Solution {
    public static void main(String[] args) {
        System.out.println("hi");
    }
}`;
    expect(extractJavaSignature(mainOnly)).toBeNull();
  });

  it("returns null for code without public methods", () => {
    expect(extractJavaSignature("class Foo {}")).toBeNull();
  });
});

describe("buildSheetProblemText", () => {
  const q = {
    title: "Trapping Rain Water",
    topicTitle: "Stack and Queues",
    stepTitle: "Stack and Queues",
  };

  it("starts with the exact sheet title and names topic + step", () => {
    const text = buildSheetProblemText(q);
    expect(text.split("\n")[0]).toBe("Trapping Rain Water");
    expect(text).toContain("Stack and Queues");
    expect(text).toContain("Striver's A2Z DSA sheet");
  });

  it("appends the Java signature when a solution is provided", () => {
    const text = buildSheetProblemText(q, JAVA);
    expect(text).toContain("public static int[] twoSum(int[] nums, int target)");
  });

  it("omits the signature block without Java code", () => {
    expect(buildSheetProblemText(q)).not.toContain("Java signature");
    expect(buildSheetProblemText(q, null)).not.toContain("Java signature");
  });
});

describe("dailySheetQuestion", () => {
  const sheet = Array.from({ length: 402 }, (_, i) => i);

  it("is deterministic for the same date", () => {
    const d = new Date(2026, 11, 14);
    expect(dailySheetQuestion(sheet, d)).toBe(dailySheetQuestion(sheet, d));
  });

  it("always returns a member of the list", () => {
    for (let day = 1; day <= 28; day++) {
      const pick = dailySheetQuestion(sheet, new Date(2026, 1, day));
      expect(pick).toBeGreaterThanOrEqual(0);
      expect(pick).toBeLessThan(402);
    }
  });

  it("returns undefined for an empty list", () => {
    expect(dailySheetQuestion([], new Date())).toBeUndefined();
  });
});
