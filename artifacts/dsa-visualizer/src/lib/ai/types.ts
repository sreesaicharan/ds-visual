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

export interface Variable {
  name: string;
  value: string | number | boolean | null;
  changed: boolean;
}

export interface StepState {
  arrays: ArrayState[];
  hashmaps: HashMapState[];
  linkedLists: LinkedListState[];
  trees: TreeState[];
  graphs: GraphState[];
  variables: Variable[];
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
  dryRun: DryRunStep[];
}

export class AnalysisError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "AnalysisError";
  }
}
