export interface ArrayCell {
  value: string | number;
  highlighted: boolean;
  color?: string;
}

export interface NamedPointer {
  name: string;
  index: number;
  color: string;
}

export interface ArrayState {
  name: string;
  cells: ArrayCell[];
  pointers: NamedPointer[];
}

export interface HashMapEntry {
  key: string;
  value: string | number;
  highlighted: boolean;
  color?: string;
}

export interface HashMapState {
  name: string;
  entries: HashMapEntry[];
}

export interface LinkedListNode {
  id: string;
  value: string | number;
  highlighted: boolean;
  color?: string;
}

export interface LinkedListPointer {
  name: string;
  nodeId: string;
  color: string;
}

export interface LinkedListState {
  name: string;
  nodes: LinkedListNode[];
  pointers: LinkedListPointer[];
  isDoubly?: boolean;
}

export interface TreeNode {
  id: string;
  value: string | number;
  highlighted: boolean;
  color?: string;
  children: string[];
}

export interface TreeState {
  name: string;
  nodes: TreeNode[];
  root: string;
  visitedNodes: string[];
}

export interface GraphNode {
  id: string;
  value: string | number;
  highlighted: boolean;
  color?: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  highlighted: boolean;
  directed: boolean;
  weight?: string | number;
}

export interface GraphState {
  name: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  visitedNodes: string[];
  directed?: boolean;
}

export interface MatrixCell {
  value: string | number;
  highlighted: boolean;
  color?: string;
  visited?: boolean;
}

export interface MatrixPointer {
  name: string;
  row: number;
  col: number;
  color: string;
}

export interface MatrixState {
  name: string;
  cells: MatrixCell[][];
  pointers: MatrixPointer[];
}

export interface StackItem {
  value: string | number;
  highlighted: boolean;
  color?: string;
}

export interface StackState {
  name: string;
  items: StackItem[];
  lastAction?: string;
}

export interface QueueItem {
  value: string | number;
  highlighted: boolean;
  color?: string;
}

export interface QueueState {
  name: string;
  items: QueueItem[];
  lastAction?: string;
}

export interface SimilarProblem {
  title: string;
  pattern: string;
  difficulty: string;
  why: string;
}

export interface Variable {
  name: string;
  value: string | number | boolean | null;
  changed: boolean;
}

/** One frame of the live call stack (from real execution tracing). */
export interface TraceFrame {
  fn: string;
  line: number;
  locals: Variable[];
}

export interface StepState {
  arrays: ArrayState[];
  hashmaps: HashMapState[];
  linkedLists: LinkedListState[];
  trees: TreeState[];
  graphs: GraphState[];
  matrices: MatrixState[];
  stacks: StackState[];
  queues: QueueState[];
  variables: Variable[];
  /** Live call stack from execution tracing (absent for AI-generated steps). */
  callStack?: TraceFrame[];
}

export interface DryRunStep {
  stepNumber: number;
  description: string;
  codeLineStart: number;
  codeLineEnd: number;
  state: StepState;
}

export interface Complexity {
  time: string;
  space: string;
  explanation: string;
  /** Phase 8: one-line reasons (optional — absent in older sessions). */
  timeWhy?: string;
  spaceWhy?: string;
}

export interface AnalysisResult {
  pattern: string;
  patternExplanation: string;
  intuition: string;
  complexity: Complexity;
  keyInsights: string[];
  commonMistakes: string[];
  edgeCases: string[];
  memoryHook: string;
  code: string;
  javaCode: string;
  cppCode: string;
  similarProblems: SimilarProblem[];
  dryRun: DryRunStep[];
  /** Phase 8: which approach this dry-run uses (absent in older sessions). */
  approach?: "brute" | "optimal";
  /** Phase 8B: present on /api/analyze-alt responses. */
  comparison?: { keyIdea: string; tradeoff: string };
}

export class AnalysisError extends Error {
  readonly status?: number;
  readonly retryAfter?: number;
  readonly code?: string;

  constructor(
    message: string,
    public readonly cause?: unknown,
    options?: { status?: number; retryAfter?: number; code?: string },
  ) {
    super(message);
    this.name = "AnalysisError";
    this.status = options?.status;
    this.retryAfter = options?.retryAfter;
    this.code = options?.code;
  }
}
