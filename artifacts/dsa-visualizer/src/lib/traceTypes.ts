/**
 * Shared types for real execution tracing (Python via Pyodide settrace,
 * Java via the subset interpreter in javaInterp.ts). Both engines emit
 * JSON-safe snapshots that traceResult.ts converts into AnalysisResults
 * feeding the existing visualizers.
 */

export type TraceLanguage = "python" | "java";

/** JSON-safe snapshot of one runtime value. */
export type TraceValue =
  | string
  | number
  | boolean
  | null
  | { kind: "array"; items: TraceValue[] }
  | { kind: "dict"; entries: Array<[string, TraceValue]> }
  | { kind: "set"; items: TraceValue[] }
  | { kind: "repr"; text: string };

export interface TraceFrameSnapshot {
  fn: string;
  line: number;
  locals: Record<string, TraceValue>;
}

export interface TraceSnapshotRaw {
  line: number;
  fn: string;
  locals: Record<string, TraceValue>;
  callStack: TraceFrameSnapshot[];
  returnValue?: TraceValue;
}

export interface TraceRunRequest {
  language: TraceLanguage;
  code: string;
  /** Entry function/method name; auto-detected when omitted. */
  functionName?: string;
  /** Arguments: a JSON object (by parameter name) or a positional array. */
  args: unknown;
  /** Lines fed to input() / Scanner. */
  stdin?: string;
  /** Max snapshots to record (lab runs set this low / skip recording). */
  maxSteps?: number;
  /** Record snapshots at all (false = count-only benchmark runs). */
  record?: boolean;
}

export interface TraceRunResult {
  snapshots: TraceSnapshotRaw[];
  stdout: string;
  error?: string;
  returnValue?: TraceValue;
  /** Total executed step events (statements / trace lines), even if capped. */
  totalSteps: number;
  entryName: string;
}
