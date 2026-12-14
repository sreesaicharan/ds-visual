/**
 * Minimal Java-subset interpreter with execution tracing.
 *
 * Browsers have no JVM with locals inspection, so Java traces are produced
 * by interpreting a practical subset of Java directly: classes with static
 * methods/fields, primitive/String/array/List/Map/HashMap variables,
 * if/for/while/do-while/try-catch, method calls + recursion, ternary,
 * casts, System.out, Scanner over stdin. Unsupported constructs raise a
 * clear error naming the line instead of failing silently.
 */
import type { TraceRunRequest, TraceRunResult, TraceSnapshotRaw, TraceValue } from "./traceTypes";

/* ── Runtime wrapper values ─────────────────────────────────────────────── */

class JavaArrayList {
  items: unknown[] = [];
}
class JavaHashSet {
  items: unknown[] = [];
}
class JavaHashMap {
  entries: Array<[unknown, unknown]> = [];
}
class JavaStringBuilder {
  text = "";
}
class JavaScanner {
  pos = 0;
  constructor(public source: string) {}
}

/* ── Value helpers ─────────────────────────────────────────────────_______ */

function valueToTrace(v: unknown): TraceValue {
  if (v === null || v === undefined) return null;
  if (typeof v === "number" || typeof v === "boolean" || typeof v === "string") return v;
  if (v instanceof JavaArrayList) return { kind: "array", items: v.items.slice(0, 200).map(valueToTrace) };
  if (v instanceof JavaHashSet) return { kind: "set", items: v.items.slice(0, 200).map(valueToTrace) };
  if (v instanceof JavaHashMap) {
    return {
      kind: "dict",
      entries: v.entries.slice(0, 100).map(([k, val]) => [javaStr(k), valueToTrace(val)]),
    };
  }
  if (Array.isArray(v)) return { kind: "array", items: v.slice(0, 200).map(valueToTrace) };
  if (v instanceof JavaStringBuilder) return { kind: "repr", text: v.text.slice(0, 200) };
  if (v instanceof JavaScanner) return { kind: "repr", text: "Scanner" };
  if (typeof v === "object") {
    const rec = v as Record<string, unknown>;
    if (typeof rec.__class === "string") return { kind: "repr", text: rec.__class };
    if (rec.__this) return { kind: "repr", text: "this" };
    if (rec.__out) return { kind: "repr", text: "System.out" };
    if (rec.__in) return { kind: "repr", text: "System.in" };
    return {
      kind: "dict",
      entries: Object.entries(rec).slice(0, 50).map(([k, val]) => [k, valueToTrace(val)]),
    };
  }
  return { kind: "repr", text: String(v).slice(0, 120) };
}

function javaStr(v: unknown): string {
  if (v === null || v === undefined) return "null";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "number") return Number.isInteger(v) ? String(Math.trunc(v)) : String(v);
  if (typeof v === "string") return v;
  if (Array.isArray(v) || v instanceof JavaArrayList) {
    const items = Array.isArray(v) ? v : v.items;
    return `[${items.map(javaStr).join(", ")}]`;
  }
  if (v instanceof JavaHashSet) return `[${v.items.map(javaStr).join(", ")}]`;
  if (v instanceof JavaHashMap) {
    return `{${v.entries.map(([k, val]) => `${javaStr(k)}=${javaStr(val)}`).join(", ")}}`;
  }
  if (v instanceof JavaStringBuilder) return v.text;
  return String(v);
}

function javaEquals(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((x, i) => javaEquals(x, b[i]));
  }
  return a === b;
}

const LIST_TYPES = new Set(["List", "ArrayList", "LinkedList", "Collection", "Arrays"]);
const MAP_TYPES = new Set(["Map", "HashMap", "LinkedHashMap", "TreeMap"]);
const SET_TYPES = new Set(["Set", "HashSet", "LinkedHashSet", "TreeSet"]);

function defaultValue(type: string, dims: number): unknown {
  if (dims > 0) return [];
  switch (type) {
    case "int":
    case "long":
    case "short":
    case "byte":
    case "double":
    case "float":
      return 0;
    case "boolean":
      return false;
    case "char":
      return "";
    default:
      return null;
  }
}

function convertValue(v: unknown, type: string, dims: number): unknown {
  if (dims > 0) {
    if (v === null || v === undefined) return [];
    const arr = Array.isArray(v) ? v : v instanceof JavaArrayList ? v.items : [v];
    return arr.map((x) => convertValue(x, type, dims - 1));
  }
  switch (type) {
    case "int":
    case "Integer":
      return v == null ? 0 : Number(v) | 0;
    case "long":
    case "Long":
      return v == null ? 0 : Math.trunc(Number(v));
    case "double":
    case "Double":
    case "float":
    case "Float":
      return v == null ? 0 : Number(v);
    case "boolean":
    case "Boolean":
      return Boolean(v);
    case "char":
    case "Character":
      return v == null ? "" : String(v).charAt(0);
    case "String":
      return v == null ? null : typeof v === "string" ? v : javaStr(v);
    default:
      if (LIST_TYPES.has(type)) {
        if (v instanceof JavaArrayList) return v;
        const list = new JavaArrayList();
        list.items = Array.isArray(v) ? [...v] : v instanceof JavaHashSet ? [...v.items] : v == null ? [] : [v];
        return list;
      }
      if (SET_TYPES.has(type)) {
        if (v instanceof JavaHashSet) return v;
        const set = new JavaHashSet();
        set.items = Array.isArray(v) ? [...v] : v == null ? [] : [v];
        return set;
      }
      if (MAP_TYPES.has(type)) {
        if (v instanceof JavaHashMap) return v;
        const map = new JavaHashMap();
        if (v && typeof v === "object" && !Array.isArray(v)) {
          map.entries = Object.entries(v as Record<string, unknown>);
        }
        return map;
      }
      return v ?? null;
  }
}

/* ── Lexer ──────────────────────────────────────────────────────────────── */

interface Token {
  t: "num" | "str" | "id" | "op" | "eof";
  v: string;
  line: number;
  num?: number;
}

const OPS3 = ["...", "<<=", ">>=", ">>>"];
const OPS2 = ["++", "--", "+=", "-=", "*=", "/=", "%=", "==", "!=", "<=", ">=", "&&", "||", "<<", ">>", "->"];
const OPS1 = "+-*/%<>=!?:.,;()[]{}&|^~";

function tokenize(code: string): Token[] {
  const toks: Token[] = [];
  let i = 0;
  let line = 1;
  const push = (t: Token["t"], v: string, num?: number) => toks.push({ t, v, line, num });
  while (i < code.length) {
    const c = code[i];
    if (c === "\n") {
      line++;
      i++;
      continue;
    }
    if (c === " " || c === "\t" || c === "\r") {
      i++;
      continue;
    }
    if (c === "/" && code[i + 1] === "/") {
      while (i < code.length && code[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && code[i + 1] === "*") {
      i += 2;
      while (i < code.length && !(code[i] === "*" && code[i + 1] === "/")) {
        if (code[i] === "\n") line++;
        i++;
      }
      i += 2;
      continue;
    }
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(code[i + 1] ?? ""))) {
      let j = i;
      let seenDot = false;
      while (j < code.length && /[0-9a-zA-Z_.]/.test(code[j])) {
        if (code[j] === ".") {
          if (seenDot || !/[0-9]/.test(code[j + 1] ?? "")) break;
          seenDot = true;
        }
        j++;
      }
      const raw = code.slice(i, j).replace(/_/g, "").replace(/[lLfFdD]$/, "");
      push("num", raw, Number(raw));
      i = j;
      continue;
    }
    if (c === '"' || c === "'") {
      const quote = c;
      let j = i + 1;
      let out = "";
      while (j < code.length && code[j] !== quote) {
        if (code[j] === "\\") {
          const e = code[j + 1] ?? "";
          if (e === "n") out += "\n";
          else if (e === "t") out += "\t";
          else if (e === "r") out += "\r";
          else if (e === "u") {
            out += String.fromCharCode(parseInt(code.slice(j + 2, j + 6), 16) || 0);
            j += 4;
          } else out += e;
          j += 2;
        } else {
          if (code[j] === "\n") line++;
          out += code[j];
          j++;
        }
      }
      push("str", out);
      i = j + 1;
      continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i;
      while (j < code.length && /[A-Za-z0-9_$]/.test(code[j])) j++;
      push("id", code.slice(i, j));
      i = j;
      continue;
    }
    const three = code.slice(i, i + 3);
    const two = code.slice(i, i + 2);
    if (OPS3.includes(three)) {
      push("op", three);
      i += 3;
      continue;
    }
    if (OPS2.includes(two)) {
      push("op", two);
      i += 2;
      continue;
    }
    push("op", c);
    i++;
  }
  toks.push({ t: "eof", v: "", line });
  return toks;
}

/* ── Parser ─────────────────────────────────────────────────────────────── */

// Internal AST nodes are intentionally loose (kind-tagged) for compactness.
/* eslint-disable @typescript-eslint/no-explicit-any */
type N = any;

interface MethodDecl {
  name: string;
  returnType: string;
  returnDims: number;
  params: Array<{ name: string; type: string; dims: number }>;
  body: N[];
  isStatic: boolean;
  isPublic: boolean;
  line: number;
}
interface FieldDecl {
  name: string;
  type: string;
  dims: number;
  init: N | null;
}

const MODIFIERS = new Set([
  "public", "private", "protected", "static", "final", "abstract",
  "synchronized", "native", "transient", "volatile", "strictfp", "default",
]);
const PRIMITIVES = new Set(["int", "long", "double", "float", "boolean", "char", "short", "byte", "void"]);
const ASSIGN_OPS = new Set(["=", "+=", "-=", "*=", "/=", "%="]);

class Parser {
  private pos = 0;
  classNames = new Set<string>();

  constructor(private toks: Token[]) {}

  private peek(k = 0): Token {
    return this.toks[Math.min(this.pos + k, this.toks.length - 1)];
  }
  private next(): Token {
    return this.toks[this.pos++];
  }
  private at(v: string): boolean {
    return this.peek().v === v && this.peek().t !== "eof";
  }
  private match(v: string): boolean {
    if (this.at(v)) {
      this.pos++;
      return true;
    }
    return false;
  }
  private expect(v: string): Token {
    const t = this.next();
    if (t.v !== v) throw new Error(`Line ${t.line}: expected "${v}" but found "${t.v || "end of input"}"`);
    return t;
  }
  private expectId(): Token {
    const t = this.next();
    if (t.t !== "id") throw new Error(`Line ${t.line}: expected a name but found "${t.v}"`);
    return t;
  }
  private skipAnnotations(): void {
    while (this.at("@")) {
      this.next();
      this.expectId();
      while (this.at(".")) {
        this.next();
        this.expectId();
      }
      if (this.at("(")) this.skipBalanced("(", ")");
    }
  }
  private skipBalanced(open: string, close: string): void {
    if (!this.match(open)) return;
    let depth = 1;
    while (depth > 0 && this.peek().t !== "eof") {
      const t = this.next();
      if (t.v === open) depth++;
      else if (t.v === close) depth--;
    }
  }
  private parseModifiers(): Set<string> {
    const mods = new Set<string>();
    for (;;) {
      this.skipAnnotations();
      const t = this.peek();
      if (t.t === "id" && MODIFIERS.has(t.v)) {
        mods.add(t.v);
        this.next();
      } else break;
    }
    return mods;
  }
  /** Parses a type: qualified name, optional generics, array dims. */
  private parseType(): { name: string; dims: number } {
    this.skipAnnotations();
    let name = this.expectId().v;
    while (this.at(".")) {
      this.next();
      name = this.expectId().v;
    }
    if (this.at("<")) this.skipBalanced("<", ">");
    let dims = 0;
    while (this.at("[")) {
      this.next();
      this.expect("]");
      dims++;
    }
    if (this.at("...")) {
      this.next();
      dims++;
    }
    return { name, dims };
  }

  parseProgram(): { methods: MethodDecl[]; fields: FieldDecl[] } {
    const methods: MethodDecl[] = [];
    const fields: FieldDecl[] = [];
    while (this.peek().t !== "eof") {
      if (this.match(";")) continue;
      const kw0 = this.peek().v;
      if (kw0 === "package" || kw0 === "import") {
        while (!this.at(";") && this.peek().t !== "eof") this.next();
        this.match(";");
        continue;
      }
      this.parseModifiers();
      const kw = this.peek().v;
      if (kw === "class" || kw === "interface" || kw === "enum" || kw === "record") {
        this.next();
        const cname = this.expectId();
        this.classNames.add(cname.v);
        while (!this.at("{") && this.peek().t !== "eof") this.next();
        this.expect("{");
        this.parseMembers(methods, fields, "}");
        this.expect("}");
      } else {
        this.parseMember(methods, fields);
      }
    }
    return { methods, fields };
  }

  private parseMembers(methods: MethodDecl[], fields: FieldDecl[], end: string): void {
    while (!this.at(end) && this.peek().t !== "eof") {
      if (this.match(";")) continue;
      this.parseModifiers();
      const kw = this.peek().v;
      if ((kw === "class" || kw === "interface" || kw === "enum") && this.peek(1).t === "id") {
        this.next();
        this.classNames.add(this.expectId().v);
        while (!this.at("{") && this.peek().t !== "eof") this.next();
        this.expect("{");
        this.parseMembers(methods, fields, "}");
        this.expect("}");
        continue;
      }
      this.parseMember(methods, fields);
    }
  }

  private parseMember(methods: MethodDecl[], fields: FieldDecl[]): void {
    const mods = this.parseModifiers();
    if (this.at("{")) {
      // static initializer block
      const body = this.parseBlock();
      methods.push({
        name: "__static__", returnType: "void", returnDims: 0, params: [], body,
        isStatic: true, isPublic: false, line: 1,
      });
      return;
    }
    const startLine = this.peek().line;
    const type = this.parseType();
    // Constructor: Type-name directly followed by '('
    if (this.at("(")) {
      const params = this.parseParams();
      const body = this.at("{") ? this.parseBlock() : (this.expect(";"), []);
      methods.push({
        name: type.name, returnType: "void", returnDims: 0, params, body,
        isStatic: false, isPublic: mods.has("public"), line: startLine,
      });
      return;
    }
    const first = this.expectId();
    if (this.at("(")) {
      const params = this.parseParams();
      if (this.match(";")) {
        return; // abstract/native declaration
      }
      const body = this.parseBlock();
      methods.push({
        name: first.v, returnType: type.name, returnDims: type.dims, params, body,
        isStatic: mods.has("static"), isPublic: mods.has("public"), line: startLine,
      });
      return;
    }
    // Field(s)
    let nameTok = first;
    for (;;) {
      let dims = type.dims;
      while (this.at("[")) {
        this.next();
        this.expect("]");
        dims++;
      }
      let init: N = null;
      if (this.match("=")) init = this.parseExpr();
      fields.push({ name: nameTok.v, type: type.name, dims, init });
      if (!this.match(",")) break;
      nameTok = this.expectId();
    }
    this.expect(";");
  }

  private parseParams(): MethodDecl["params"] {
    this.expect("(");
    const params: MethodDecl["params"] = [];
    if (this.match(")")) return params;
    for (;;) {
      this.parseModifiers();
      const type = this.parseType();
      const name = this.expectId();
      let dims = type.dims;
      while (this.at("[")) {
        this.next();
        this.expect("]");
        dims++;
      }
      params.push({ name: name.v, type: type.name, dims });
      if (!this.match(",")) break;
    }
    this.expect(")");
    return params;
  }

  private parseBlock(): N[] {
    this.expect("{");
    const body: N[] = [];
    while (!this.at("}") && this.peek().t !== "eof") body.push(this.parseStmt());
    this.expect("}");
    return body;
  }

  /** Lookahead: does a type + name + declarator follow? (restores on fail) */
  private looksLikeDecl(): boolean {
    const save = this.pos;
    try {
      this.skipAnnotations();
      const type = this.parseType();
      const nameable = PRIMITIVES.has(type.name) || /^[A-Z]/.test(type.name) || MAP_TYPES.has(type.name) || LIST_TYPES.has(type.name) || type.dims > 0;
      if (!nameable) return false;
      if (this.peek().t !== "id") return false;
      this.next();
      const after = this.peek().v;
      return after === "=" || after === ";" || after === "," || after === "[" || after === ":";
    } catch {
      return false;
    } finally {
      this.pos = save;
    }
  }

  private parseVarDecl(expectSemi: boolean): N {
    const line = this.peek().line;
    const type = this.parseType();
    const decls: N[] = [];
    for (;;) {
      const nameTok = this.expectId();
      let dims = type.dims;
      while (this.at("[")) {
        this.next();
        this.expect("]");
        dims++;
      }
      let init: N = null;
      if (this.match("=")) init = this.parseExpr();
      decls.push({ name: nameTok.v, dims, init, line });
      if (!this.match(",")) break;
    }
    if (expectSemi) this.expect(";");
    return { kind: "decl", type: type.name, dims: type.dims, decls, line };
  }

  private parseStmt(): N {
    const t = this.peek();
    const line = t.line;
    if (this.match("{")) {
      const body: N[] = [];
      while (!this.at("}") && this.peek().t !== "eof") body.push(this.parseStmt());
      this.expect("}");
      return { kind: "block", body, line };
    }
    if (this.match(";")) return { kind: "block", body: [], line };
    if (t.v === "if") {
      this.next();
      this.expect("(");
      const cond = this.parseExpr();
      this.expect(")");
      const then = this.parseStmt();
      const els = this.match("else") ? this.parseStmt() : null;
      return { kind: "if", cond, then, els, line };
    }
    if (t.v === "for") {
      this.next();
      this.expect("(");
      let init: N = null;
      if (!this.at(";") && !this.at(":")) {
        // Enhanced-for lookahead: Type name ':' expr
        const save = this.pos;
        let enhanced: N = null;
        try {
          const ty = this.parseType();
          const nm = this.expectId();
          if (this.at(":")) {
            this.next();
            const iter = this.parseExpr();
            enhanced = { kind: "foreach", type: ty.name, dims: ty.dims, name: nm.v, iter, line };
          }
        } catch {
          enhanced = null;
        }
        if (enhanced) {
          this.expect(")");
          return { ...enhanced, body: this.parseStmt() };
        }
        this.pos = save;
        init = this.looksLikeDecl() ? this.parseVarDecl(true) : { kind: "exprs", items: this.parseExprList(";"), line };
        if (init.kind === "exprs") this.expect(";");
      } else if (this.match(";")) {
        init = null;
      }
      const cond = this.at(";") ? null : this.parseExpr();
      this.expect(";");
      const update: N[] = this.at(")") ? [] : this.parseExprList(")");
      this.expect(")");
      return { kind: "for", init, cond, update, body: this.parseStmt(), line };
    }
    if (t.v === "while") {
      this.next();
      this.expect("(");
      const cond = this.parseExpr();
      this.expect(")");
      return { kind: "while", cond, body: this.parseStmt(), line };
    }
    if (t.v === "do") {
      this.next();
      const body = this.parseStmt();
      this.expectId(); // while
      this.expect("(");
      const cond = this.parseExpr();
      this.expect(")");
      this.expect(";");
      return { kind: "do", cond, body, line };
    }
    if (t.v === "return") {
      this.next();
      const value = this.at(";") ? null : this.parseExpr();
      this.expect(";");
      return { kind: "return", value, line };
    }
    if (t.v === "break" || t.v === "continue") {
      this.next();
      if (this.peek().t === "id") this.next(); // optional label
      this.expect(";");
      return { kind: t.v, line };
    }
    if (t.v === "try") {
      this.next();
      const body = this.parseStmt();
      const catches: N[] = [];
      let finallyBody: N = null;
      while (this.at("catch")) {
        this.next();
        this.expect("(");
        // exception type + name — discard the type tokens
        while (!this.at(")") && this.peek().t !== "eof") this.next();
        this.expect(")");
        catches.push(this.parseStmt());
      }
      if (this.match("finally")) finallyBody = this.parseStmt();
      return { kind: "try", body, catches, finallyBody, line };
    }
    if (t.v === "switch") throw new Error(`Line ${line}: switch statements are not supported by the Java tracer`);
    if (this.looksLikeDecl()) return this.parseVarDecl(true);
    const expr = this.parseExpr();
    this.expect(";");
    return { kind: "expr", expr, line };
  }

  private parseExprList(end: string): N[] {
    const items: N[] = [];
    if (this.at(end)) return items;
    for (;;) {
      items.push(this.parseExpr());
      if (!this.match(",")) break;
    }
    return items;
  }

  parseExpr(): N {
    return this.parseAssign();
  }

  private parseAssign(): N {
    const left = this.parseTernary();
    const t = this.peek();
    if (t.t === "op" && ASSIGN_OPS.has(t.v)) {
      this.next();
      const value = this.parseAssign();
      return { kind: "assign", op: t.v, target: left, value, line: t.line };
    }
    return left;
  }

  private parseTernary(): N {
    const cond = this.parseBinary(1);
    if (this.match("?")) {
      const line = cond.line ?? this.peek().line;
      const a = this.parseExpr();
      this.expect(":");
      const b = this.parseTernary();
      return { kind: "ternary", cond, a, b, line };
    }
    return cond;
  }

  private parseBinary(minPrec: number): N {
    const BINPREC: Record<string, number> = {
      "||": 1, "&&": 2, "|": 3, "^": 4, "&": 5,
      "==": 6, "!=": 6,
      "<": 7, ">": 7, "<=": 7, ">=": 7, "instanceof": 7,
      "<<": 8, ">>": 8, ">>>": 8,
      "+": 9, "-": 9,
      "*": 10, "/": 10, "%": 10,
    };
    let left = this.parseUnary();
    for (;;) {
      const t = this.peek();
      const prec = BINPREC[t.v];
      if (prec === undefined || prec < minPrec) break;
      this.next();
      if (t.v === "instanceof") {
        const ty = this.parseType();
        left = { kind: "instanceof", target: left, typeName: ty.name, line: t.line };
        continue;
      }
      const right = this.parseBinary(prec + 1);
      left = { kind: "binary", op: t.v, left, right, line: t.line };
    }
    return left;
  }

  private parseUnary(): N {
    const t = this.peek();
    if (t.t === "op" && ["!", "~", "-", "+", "++", "--"].includes(t.v)) {
      this.next();
      if (t.v === "++" || t.v === "--") return { kind: "pre", op: t.v, arg: this.parseUnary(), line: t.line };
      return { kind: "unary", op: t.v, arg: this.parseUnary(), line: t.line };
    }
    // Cast: '(' type ')' unary — only when a type clearly follows.
    if (t.v === "(") {
      const save = this.pos;
      this.next();
      try {
        const ty = this.parseType();
        if (this.match(")")) {
          return { kind: "cast", type: ty.name, dims: ty.dims, arg: this.parseUnary(), line: t.line };
        }
      } catch {
        /* not a cast */
      }
      this.pos = save;
    }
    return this.parsePostfix();
  }

  private parsePostfix(): N {
    let e = this.parsePrimary();
    for (;;) {
      const t = this.peek();
      if (t.v === "[") {
        this.next();
        const index = this.parseExpr();
        this.expect("]");
        e = { kind: "index", object: e, index, line: t.line };
        continue;
      }
      if (t.v === ".") {
        this.next();
        if (this.at("<")) this.skipBalanced("<", ">");
        const nameTok = this.expectId();
        if (this.match("(")) {
          const args = this.parseArgListRest();
          e = { kind: "call", object: e, name: nameTok.v, args, line: nameTok.line };
        } else {
          e = { kind: "member", object: e, name: nameTok.v, line: nameTok.line };
        }
        continue;
      }
      if (t.v === "(" && e.kind === "var") {
        this.next();
        const args = this.parseArgListRest();
        e = { kind: "call", object: null, name: e.name, args, line: e.line };
        continue;
      }
      if (t.v === "++" || t.v === "--") {
        this.next();
        e = { kind: "post", op: t.v, arg: e, line: t.line };
        continue;
      }
      break;
    }
    return e;
  }

  private parseArgListRest(): N[] {
    const args: N[] = [];
    if (this.match(")")) return args;
    for (;;) {
      args.push(this.parseExpr());
      if (!this.match(",")) break;
    }
    this.expect(")");
    return args;
  }

  private parsePrimary(): N {
    const t = this.next();
    if (t.t === "num") return { kind: "lit", value: t.num ?? 0, line: t.line };
    if (t.t === "str") return { kind: "lit", value: t.v, line: t.line };
    if (t.v === "(") {
      const e = this.parseExpr();
      this.expect(")");
      return e;
    }
    if (t.v === "{") {
      const items: N[] = [];
      if (!this.at("}")) {
        for (;;) {
          items.push(this.parseExpr());
          if (!this.match(",")) break;
        }
      }
      this.expect("}");
      return { kind: "arrayInit", items, line: t.line };
    }
    if (t.t === "id") {
      if (t.v === "true") return { kind: "lit", value: true, line: t.line };
      if (t.v === "false") return { kind: "lit", value: false, line: t.line };
      if (t.v === "null") return { kind: "lit", value: null, line: t.line };
      if (t.v === "new") return this.parseNew(t.line);
      return { kind: "var", name: t.v, line: t.line };
    }
    throw new Error(`Line ${t.line}: unexpected token "${t.v}"`);
  }

  private parseNew(line: number): N {
    // Type name without trailing dims consumed as creation brackets.
    let name = this.expectId().v;
    while (this.at(".")) {
      this.next();
      name = this.expectId().v;
    }
    if (this.at("<")) this.skipBalanced("<", ">");
    if (this.at("[")) {
      this.next();
      if (this.match("]")) {
        // new int[] { ... }
        const init = this.parsePrimary();
        return { kind: "newArrayInit", typeName: name, items: init.items ?? [], line };
      }
      const size = this.parseExpr();
      this.expect("]");
      let extra = 0;
      while (this.at("[")) {
        this.next();
        this.expect("]");
        extra++;
      }
      return { kind: "newArray", typeName: name, size, dims: 1 + extra, line };
    }
    if (this.match("(")) {
      const args = this.parseArgListRest();
      return { kind: "new", typeName: name, args, line };
    }
    return { kind: "new", typeName: name, args: [], line };
  }
}

/* ── Interpreter ────────────────────────────────────────────────────────── */

class ReturnSignal {
  constructor(public value: unknown) {}
}
class BreakSignal {}
class ContinueSignal {}

interface Frame {
  fn: string;
  locals: Map<string, unknown>;
  types: Map<string, string>;
  line: number;
}

const KNOWN_CLASSES = new Set([
  "System", "Math", "Arrays", "Collections", "String", "Integer", "Long",
  "Double", "Float", "Boolean", "Character", "Object", "StringBuilder",
  "Scanner", "ArrayList", "LinkedList", "HashMap", "HashSet", "LinkedHashMap",
]);

class Interp {
  methods: MethodDecl[] = [];
  fields = new Map<string, unknown>();
  fieldTypes = new Map<string, string>();
  frames: Frame[] = [];
  stdout: string[] = [];
  snapshots: TraceSnapshotRaw[] = [];
  steps = 0;
  private recordingDone = false;

  constructor(
    private parsed: { methods: MethodDecl[]; fields: FieldDecl[] },
    private classNames: Set<string>,
    private stdinText: string,
    private opts: { trace: boolean; maxSteps: number; maxSnapshots: number },
  ) {
    this.methods = parsed.methods;
  }

  initFields(): void {
    const dummy: Frame = { fn: "<init>", locals: new Map(), types: new Map(), line: 1 };
    this.frames.push(dummy);
    try {
      for (const f of this.parsed.fields) {
        this.fieldTypes.set(f.name, f.dims > 0 ? `${f.type}[]` : f.type);
        const v = f.init ? this.evalExpr(f.init, dummy) : defaultValue(f.type, f.dims);
        this.fields.set(f.name, convertValue(v, f.type, f.dims));
      }
      for (const m of this.methods) {
        if (m.name === "__static__") this.invoke(m, []);
      }
    } finally {
      this.frames.pop();
    }
  }

  findMethod(name: string, argc: number): MethodDecl | undefined {
    return (
      this.methods.find((m) => m.name === name && m.params.length === argc) ??
      this.methods.find(
        (m) => m.name === name && m.params.length > 0 && argc >= m.params.length - 1,
      )
    );
  }

  snapshot(frame: Frame): void {
    if (!this.opts.trace || this.recordingDone) return;
    if (this.snapshots.length >= this.opts.maxSnapshots) {
      this.recordingDone = true;
      return;
    }
    const locals: Record<string, TraceValue> = {};
    for (const [k, v] of frame.locals) locals[k] = valueToTrace(v);
    this.snapshots.push({
      line: frame.line,
      fn: frame.fn,
      locals,
      callStack: this.frames.map((f) => {
        const lf: Record<string, TraceValue> = {};
        for (const [k, v] of f.locals) lf[k] = valueToTrace(v);
        return { fn: f.fn, line: f.line, locals: lf };
      }),
    });
  }

  invoke(method: MethodDecl, rawArgs: unknown[], callLine = 1): unknown {
    if (this.frames.length > 512) throw new Error(`Line ${callLine}: StackOverflowError (recursion too deep)`);
    const frame: Frame = { fn: method.name, locals: new Map(), types: new Map(), line: callLine };
    method.params.forEach((p, idx) => {
      const v = convertValue(rawArgs[idx], p.type, p.dims);
      frame.locals.set(p.name, v);
      frame.types.set(p.name, p.dims > 0 ? `${p.type}[]` : p.type);
    });
    this.frames.push(frame);
    let result: unknown = defaultValue(method.returnType, method.returnDims);
    try {
      this.execStmts(method.body, frame);
    } catch (sig) {
      if (sig instanceof ReturnSignal) {
        result = convertValue(sig.value, method.returnType, method.returnDims);
        frame.line = callLine;
        if (this.opts.trace && !this.recordingDone && this.snapshots.length < this.opts.maxSnapshots) {
          const locals: Record<string, TraceValue> = {};
          for (const [k, v] of frame.locals) locals[k] = valueToTrace(v);
          this.snapshots.push({
            line: frame.line,
            fn: frame.fn,
            locals,
            callStack: this.frames.map((f) => ({
              fn: f.fn,
              line: f.line,
              locals: Object.fromEntries([...f.locals].map(([k, v]) => [k, valueToTrace(v)])),
            })),
            returnValue: valueToTrace(result),
          });
        }
      } else {
        throw sig;
      }
    } finally {
      this.frames.pop();
    }
    return result;
  }

  private tick(frame: Frame, line: number): void {
    frame.line = line;
    this.steps++;
    if (this.steps > this.opts.maxSteps) {
      throw new Error(`Step limit exceeded (${this.opts.maxSteps}) — the program may be in an infinite loop`);
    }
    this.snapshot(frame);
  }

  private execStmts(stmts: N[], frame: Frame): void {
    for (const s of stmts) this.execStmt(s, frame);
  }

  private execStmt(stmt: N, frame: Frame): void {
    this.tick(frame, stmt.line ?? frame.line);
    switch (stmt.kind) {
      case "block":
        this.execStmts(stmt.body, frame);
        return;
      case "expr":
        this.evalExpr(stmt.expr, frame);
        return;
      case "decl": {
        for (const d of stmt.decls) {
          const raw = d.init ? this.evalExpr(d.init, frame) : defaultValue(stmt.type, d.dims);
          frame.locals.set(d.name, convertValue(raw, stmt.type, d.dims));
          frame.types.set(d.name, d.dims > 0 ? `${stmt.type}[]` : stmt.type);
        }
        return;
      }
      case "if":
        if (this.truthy(this.evalExpr(stmt.cond, frame))) this.execStmt(stmt.then, frame);
        else if (stmt.els) this.execStmt(stmt.els, frame);
        return;
      case "while":
        while (this.truthy(this.evalExpr(stmt.cond, frame))) {
          this.tick(frame, stmt.line);
          try {
            this.execStmt(stmt.body, frame);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        return;
      case "do":
        do {
          this.tick(frame, stmt.line);
          try {
            this.execStmt(stmt.body, frame);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (!(sig instanceof ContinueSignal)) throw sig;
          }
        } while (this.truthy(this.evalExpr(stmt.cond, frame)));
        return;
      case "for": {
        if (stmt.init) this.execStmt(stmt.init.kind === "exprs" ? { kind: "block", body: stmt.init.items.map((e: N) => ({ kind: "expr", expr: e, line: stmt.line })), line: stmt.line } : stmt.init, frame);
        while (stmt.cond === null || this.truthy(this.evalExpr(stmt.cond, frame))) {
          this.tick(frame, stmt.line);
          try {
            this.execStmt(stmt.body, frame);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (!(sig instanceof ContinueSignal)) throw sig;
          }
          for (const u of stmt.update) this.evalExpr(u, frame);
        }
        return;
      }
      case "foreach": {
        const items = this.iterableItems(this.evalExpr(stmt.iter, frame));
        for (const item of items) {
          this.tick(frame, stmt.line);
          frame.locals.set(stmt.name, convertValue(item, stmt.type, stmt.dims));
          frame.types.set(stmt.name, stmt.dims > 0 ? `${stmt.type}[]` : stmt.type);
          try {
            this.execStmt(stmt.body, frame);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (!(sig instanceof ContinueSignal)) throw sig;
          }
        }
        return;
      }
      case "return":
        throw new ReturnSignal(stmt.value ? this.evalExpr(stmt.value, frame) : null);
      case "break":
        throw new BreakSignal();
      case "continue":
        throw new ContinueSignal();
      case "try": {
        let thrown: unknown = null;
        try {
          this.execStmt(stmt.body, frame);
        } catch (e) {
          if (e instanceof ReturnSignal || e instanceof BreakSignal || e instanceof ContinueSignal) {
            thrown = e;
          } else if (stmt.catches.length > 0) {
            this.execStmts(Array.isArray(stmt.catches[0]) ? stmt.catches[0] : [stmt.catches[0]], frame);
          } else {
            thrown = e;
          }
        }
        if (stmt.finallyBody) this.execStmt(stmt.finallyBody, frame);
        if (thrown) throw thrown;
        return;
      }
      default:
        throw new Error(`Line ${stmt.line}: unsupported statement "${stmt.kind}"`);
    }
  }

  private iterableItems(v: unknown): unknown[] {
    if (Array.isArray(v)) return [...v];
    if (v instanceof JavaArrayList || v instanceof JavaHashSet) return [...v.items];
    if (typeof v === "string") return [...v];
    if (v instanceof JavaHashMap) return v.entries.map(([k]) => k);
    throw new Error("Value is not iterable in for-each loop");
  }

  private truthy(v: unknown): boolean {
    return Boolean(v);
  }

  private lookupVar(name: string, frame: Frame): unknown {
    if (frame.locals.has(name)) return frame.locals.get(name);
    if (this.fields.has(name)) return this.fields.get(name);
    if (name === "this") return { __this: true };
    if (this.classNames.has(name) || KNOWN_CLASSES.has(name)) return { __class: name };
    throw new Error(`Line ${frame.line}: cannot find symbol "${name}"`);
  }

  private assignVar(name: string, value: unknown, frame: Frame): unknown {
    const type = frame.types.get(name) ?? this.fieldTypes.get(name);
    const converted = type
      ? convertValue(value, type.replace(/\[\]$/, ""), type.endsWith("[]") ? 1 : 0)
      : value;
    if (frame.locals.has(name) || !this.fields.has(name)) frame.locals.set(name, converted);
    else this.fields.set(name, converted);
    return converted;
  }

  private evalExpr(e: N, frame: Frame): unknown {
    switch (e.kind) {
      case "lit":
        return e.value;
      case "var":
        return this.lookupVar(e.name, frame);
      case "arrayInit":
        return e.items.map((x: N) => this.evalExpr(x, frame));
      case "newArray": {
        const n = Math.max(0, Math.trunc(Number(this.evalExpr(e.size, frame)) || 0));
        let dims = e.dims ?? 1;
        let type: string = e.typeName;
        let arr: unknown[] = Array.from({ length: n }, () => defaultValue(type, dims - 1));
        for (let d = 1; d < dims; d++) arr = arr.map((x) => (Array.isArray(x) ? x : [x]));
        return arr;
      }
      case "newArrayInit":
        return e.items.map((x: N) => this.evalExpr(x, frame));
      case "new": {
        const args = (e.args ?? []).map((a: N) => this.evalExpr(a, frame));
        const tn: string = e.typeName;
        const base = tn.split(".").pop() ?? tn;
        if (LIST_TYPES.has(base) || base === "LinkedList") return new JavaArrayList();
        if (SET_TYPES.has(base)) return new JavaHashSet();
        if (MAP_TYPES.has(base)) return new JavaHashMap();
        if (base === "StringBuilder" || base === "StringBuffer") {
          const sb = new JavaStringBuilder();
          if (args.length > 0) sb.text = javaStr(args[0]);
          return sb;
        }
        if (base === "Scanner") return new JavaScanner(this.stdinText);
        if (base === "String") return args.length ? javaStr(args[0]) : "";
        throw new Error(`Line ${e.line}: unsupported construction "new ${tn}()"`);
      }
      case "index": {
        const obj = this.evalExpr(e.object, frame);
        const idx = Math.trunc(Number(this.evalExpr(e.index, frame)) || 0);
        return this.indexGet(obj, idx, e.line);
      }
      case "member":
        return this.memberGet(this.evalExpr(e.object, frame), e.name, e.line);
      case "call": {
        const args = e.args.map((a: N) => this.evalExpr(a, frame));
        if (e.object) {
          const obj = this.evalExpr(e.object, frame);
          return this.callMember(obj, e.name, args, e.line, frame);
        }
        const method = this.findMethod(e.name, args.length);
        if (!method) throw new Error(`Line ${e.line}: cannot find method "${e.name}()"`);
        return this.invoke(method, args, e.line);
      }
      case "assign": {
        const final =
          e.op === "="
            ? this.evalExpr(e.value, frame)
            : this.applyBinary(
                e.op.slice(0, -1),
                this.evalExpr(e.target, frame),
                this.evalExpr(e.value, frame),
                e.line ?? frame.line,
              );
        return this.assignTo(e.target, final, frame, e.line);
      }
      case "binary":
        return this.evalBinary(e, frame);
      case "unary": {
        const v = this.evalExpr(e.arg, frame);
        if (e.op === "!") return !this.truthy(v);
        if (e.op === "~") return ~Math.trunc(Number(v));
        if (e.op === "-") return -Number(v);
        return +Number(v);
      }
      case "pre": {
        const cur = Number(this.evalExpr(e.arg, frame)) || 0;
        const next = e.op === "++" ? cur + 1 : cur - 1;
        this.assignTo(e.arg, next, frame, e.line);
        return next;
      }
      case "post": {
        const cur = Number(this.evalExpr(e.arg, frame)) || 0;
        this.assignTo(e.arg, e.op === "++" ? cur + 1 : cur - 1, frame, e.line);
        return cur;
      }
      case "ternary":
        return this.truthy(this.evalExpr(e.cond, frame))
          ? this.evalExpr(e.a, frame)
          : this.evalExpr(e.b, frame);
      case "cast":
        return convertValue(this.evalExpr(e.arg, frame), e.type, e.dims ?? 0);
      case "instanceof": {
        const v = this.evalExpr(e.target, frame);
        if (v === null || v === undefined) return false;
        if (e.typeName === "String") return typeof v === "string";
        if (LIST_TYPES.has(e.typeName)) return v instanceof JavaArrayList;
        if (MAP_TYPES.has(e.typeName)) return v instanceof JavaHashMap;
        return true;
      }
      default:
        throw new Error(`Line ${e.line}: unsupported expression "${e.kind}"`);
    }
  }

  private evalBinary(e: N, frame: Frame): unknown {
    if (e.op === "&&") {
      return this.truthy(this.evalExpr(e.left, frame)) && this.truthy(this.evalExpr(e.right, frame));
    }
    if (e.op === "||") {
      return this.truthy(this.evalExpr(e.left, frame)) || this.truthy(this.evalExpr(e.right, frame));
    }
    const a = this.evalExpr(e.left, frame);
    const b = this.evalExpr(e.right, frame);
    return this.applyBinary(e.op, a, b, e.line);
  }

  private applyBinary(op: string, a: unknown, b: unknown, line: number): unknown {
    switch (op) {
      case "+":
        if (typeof a === "string" || typeof b === "string") return javaStr(a) + javaStr(b);
        return Number(a) + Number(b);
      case "-":
        return Number(a) - Number(b);
      case "*":
        return Number(a) * Number(b);
      case "/": {
        const den = Number(b);
        if (den === 0) throw new Error(`Line ${line}: ArithmeticException: / by zero`);
        const q = Number(a) / den;
        return Number.isInteger(Number(a)) && Number.isInteger(den) ? Math.trunc(q) : q;
      }
      case "%": {
        const den = Number(b);
        if (den === 0) throw new Error(`Line ${line}: ArithmeticException: / by zero`);
        return Number(a) % den;
      }
      case "<<":
        return Math.trunc(Number(a)) << Math.trunc(Number(b));
      case ">>":
        return Math.trunc(Number(a)) >> Math.trunc(Number(b));
      case ">>>":
        return (Math.trunc(Number(a)) >>> Math.trunc(Number(b))) | 0;
      case "<":
        return this.compare(a, b) < 0;
      case ">":
        return this.compare(a, b) > 0;
      case "<=":
        return this.compare(a, b) <= 0;
      case ">=":
        return this.compare(a, b) >= 0;
      case "==":
        return javaEquals(a, b) || a === b;
      case "!=":
        return !(javaEquals(a, b) || a === b);
      case "&":
        return typeof a === "boolean" || typeof b === "boolean"
          ? this.truthy(a) && this.truthy(b)
          : Math.trunc(Number(a)) & Math.trunc(Number(b));
      case "|":
        return typeof a === "boolean" || typeof b === "boolean"
          ? this.truthy(a) || this.truthy(b)
          : Math.trunc(Number(a)) | Math.trunc(Number(b));
      case "^":
        return Math.trunc(Number(a)) ^ Math.trunc(Number(b));
      default:
        throw new Error(`Line ${line}: unsupported operator "${op}"`);
    }
  }

  private compare(a: unknown, b: unknown): number {
    if (typeof a === "string" && typeof b === "string") return a < b ? -1 : a > b ? 1 : 0;
    const na = Number(a);
    const nb = Number(b);
    return na < nb ? -1 : na > nb ? 1 : 0;
  }

  private indexGet(obj: unknown, idx: number, line: number): unknown {
    if (Array.isArray(obj)) {
      if (idx < 0 || idx >= obj.length) throw new Error(`Line ${line}: ArrayIndexOutOfBoundsException: ${idx}`);
      return obj[idx];
    }
    if (obj instanceof JavaArrayList) {
      if (idx < 0 || idx >= obj.items.length) throw new Error(`Line ${line}: IndexOutOfBoundsException: ${idx}`);
      return obj.items[idx];
    }
    if (typeof obj === "string") return obj.charAt(idx);
    throw new Error(`Line ${line}: value is not indexable`);
  }

  private assignTo(target: N, value: unknown, frame: Frame, line: number): unknown {
    if (target.kind === "var") return this.assignVar(target.name, value, frame);
    if (target.kind === "index") {
      const obj = this.evalExpr(target.object, frame);
      const idx = Math.trunc(Number(this.evalExpr(target.index, frame)) || 0);
      if (Array.isArray(obj)) {
        if (idx < 0 || idx >= obj.length) throw new Error(`Line ${line}: ArrayIndexOutOfBoundsException: ${idx}`);
        obj[idx] = value;
        return value;
      }
      if (obj instanceof JavaArrayList) {
        if (idx < 0 || idx >= obj.items.length) throw new Error(`Line ${line}: IndexOutOfBoundsException: ${idx}`);
        obj.items[idx] = value;
        return value;
      }
      if (typeof obj === "string") throw new Error(`Line ${line}: strings are immutable`);
      throw new Error(`Line ${line}: value is not indexable`);
    }
    throw new Error(`Line ${line}: unsupported assignment target`);
  }

  private memberGet(obj: unknown, name: string, line: number): unknown {
    if (obj && typeof obj === "object" && "__class" in obj) {
      const cls = (obj as { __class: string }).__class;
      if (name === "out") return { __out: true };
      if (name === "in") return { __in: true };
      if (cls === "Math" && name === "PI") return Math.PI;
      if (cls === "Math" && name === "E") return Math.E;
      if (name === "MAX_VALUE") return 2147483647;
      if (name === "MIN_VALUE") return -2147483648;
      return { __classMember: `${cls}.${name}` };
    }
    if (name === "length") {
      if (typeof obj === "string" || Array.isArray(obj)) return obj.length;
      if (obj instanceof JavaArrayList || obj instanceof JavaHashSet) return obj.items.length;
      if (obj instanceof JavaStringBuilder) return obj.text.length;
    }
    if (obj && typeof obj === "object" && !Array.isArray(obj)) {
      const rec = obj as Record<string, unknown>;
      if (name in rec) return rec[name];
    }
    throw new Error(`Line ${line}: cannot access member "${name}"`);
  }

  private callMember(obj: unknown, name: string, args: unknown[], line: number, frame: Frame): unknown {
    // this.method(...)
    if (obj && typeof obj === "object" && "__this" in obj) {
      const m = this.findMethod(name, args.length);
      if (!m) throw new Error(`Line ${line}: cannot find method "${name}()"`);
      return this.invoke(m, args, line);
    }
    // Static class calls
    if (obj && typeof obj === "object" && "__class" in obj) {
      const cls = (obj as { __class: string }).__class;
      const result = this.callStatic(cls, name, args, line);
      if (result !== CALL_STATIC_MISS) return result;
      const m = this.findMethod(name, args.length);
      if (m) return this.invoke(m, args, line);
      throw new Error(`Line ${line}: cannot find static method ${cls}.${name}()`);
    }
    if (obj && typeof obj === "object" && "__classMember" in obj) {
      throw new Error(`Line ${line}: unsupported member "${name}()"`);
    }
    // System.out
    if (obj && typeof obj === "object" && "__out" in obj) {
      if (name === "println") {
        this.stdout.push(args.length ? javaStr(args[0]) : "");
        this.stdout.push("\n");
        return null;
      }
      if (name === "print") {
        this.stdout.push(args.length ? javaStr(args[0]) : "");
        return null;
      }
      if (name === "printf" || name === "format") {
        this.stdout.push(formatPrintf(String(args[0] ?? ""), args.slice(1)));
        return null;
      }
      throw new Error(`Line ${line}: unsupported System.out method "${name}()"`);
    }
    // Instance calls by runtime type
    if (typeof obj === "string") return this.callString(obj, name, args, line);
    if (obj instanceof JavaArrayList) return this.callList(obj, name, args, line);
    if (obj instanceof JavaHashSet) return this.callSet(obj, name, args, line);
    if (obj instanceof JavaHashMap) return this.callMap(obj, name, args, line);
    if (obj instanceof JavaStringBuilder) return this.callStringBuilder(obj, name, args, line);
    if (obj instanceof JavaScanner) return this.callScanner(obj, name, args, line);
    if (Array.isArray(obj)) {
      if (name === "clone") return [...obj];
      throw new Error(`Line ${line}: unsupported array method "${name}()" (did you mean .length?)`);
    }
    if (typeof obj === "number") {
      if (name === "intValue") return Math.trunc(obj);
      if (name === "longValue") return Math.trunc(obj);
      if (name === "doubleValue" || name === "floatValue") return obj;
      if (name === "toString") return javaStr(obj);
    }
    if (typeof obj === "boolean" && name === "booleanValue") return obj;
    throw new Error(`Line ${line}: unsupported method call "${name}()"`);
  }

  private callStatic(cls: string, name: string, args: unknown[], line: number): unknown {
    switch (cls) {
      case "Math": {
        const a = Number(args[0]);
        const b = Number(args[1]);
        switch (name) {
          case "max": return Math.max(a, b);
          case "min": return Math.min(a, b);
          case "abs": return Math.abs(a);
          case "sqrt": return Math.sqrt(a);
          case "pow": return Math.pow(a, b);
          case "floor": return Math.floor(a);
          case "ceil": return Math.ceil(a);
          case "round": return Math.round(a);
          case "random": return Math.random();
          case "log": return Math.log(a);
          case "exp": return Math.exp(a);
          default: throw new Error(`Line ${line}: unsupported Math.${name}()`);
        }
      }
      case "Arrays": {
        if (name === "sort") {
          const arr = args[0];
          const from = args.length > 1 ? Number(args[1]) : 0;
          const to = args.length > 2 ? Number(args[2]) : Array.isArray(arr) ? arr.length : 0;
          if (Array.isArray(arr)) {
            const seg = arr.slice(from, to).sort((x, y) => this.compare(x, y));
            arr.splice(from, to - from, ...seg);
          } else if (arr instanceof JavaArrayList) {
            arr.items.sort((x, y) => this.compare(x, y));
          }
          return null;
        }
        if (name === "toString") return javaStr(args[0]);
        if (name === "equals") return javaEquals(args[0], args[1]);
        if (name === "binarySearch") {
          const arr = args[0] as unknown[];
          const key = args[1];
          const from = args.length > 2 ? Number(args[2]) : 0;
          const to = args.length > 3 ? Number(args[3]) : arr.length;
          for (let i = from; i < to; i++) if (javaEquals(arr[i], key)) return i;
          return -from - 1;
        }
        if (name === "fill") {
          const arr = args[0];
          if (Array.isArray(arr)) arr.fill(args[1]);
          return null;
        }
        throw new Error(`Line ${line}: unsupported Arrays.${name}()`);
      }
      case "Collections": {
        const list = args[0] instanceof JavaArrayList ? (args[0] as JavaArrayList).items : (args[0] as unknown[]) ?? [];
        if (name === "sort") list.sort((x, y) => this.compare(x, y));
        else if (name === "reverse") list.reverse();
        else if (name === "shuffle") list.reverse();
        else if (name === "min") return list.reduce((m, x) => (this.compare(x, m) < 0 ? x : m), list[0]);
        else if (name === "max") return list.reduce((m, x) => (this.compare(x, m) > 0 ? x : m), list[0]);
        else if (name === "swap") {
          const i = Number(args[1]);
          const j = Number(args[2]);
          [list[i], list[j]] = [list[j], list[i]];
        } else throw new Error(`Line ${line}: unsupported Collections.${name}()`);
        return null;
      }
      case "String":
        if (name === "valueOf") return args.length ? javaStr(args[0]) : "";
        if (name === "join") {
          const sep = String(args[0] ?? "");
          const parts = args[1] instanceof JavaArrayList ? (args[1] as JavaArrayList).items : (args[1] as unknown[]) ?? [];
          return parts.map(javaStr).join(sep);
        }
        break;
      case "Integer":
        if (name === "parseInt") return parseInt(String(args[0]), 10) || 0;
        if (name === "valueOf") return Math.trunc(Number(args[0])) || 0;
        if (name === "toString") return javaStr(args[0]);
        break;
      case "Long":
        if (name === "parseLong") return parseInt(String(args[0]), 10) || 0;
        if (name === "valueOf") return Math.trunc(Number(args[0])) || 0;
        break;
      case "Double":
        if (name === "parseDouble") return Number(args[0]) || 0;
        if (name === "valueOf") return Number(args[0]) || 0;
        break;
      case "Boolean":
        if (name === "parseBoolean") return args[0] === true || String(args[0]).toLowerCase() === "true";
        if (name === "valueOf") return Boolean(args[0]);
        break;
      case "Character": {
        const ch = String(args[0] ?? "").charAt(0);
        if (name === "isDigit") return /[0-9]/.test(ch);
        if (name === "isLetter") return /[A-Za-z]/.test(ch);
        if (name === "isLetterOrDigit") return /[A-Za-z0-9]/.test(ch);
        if (name === "isWhitespace") return /\s/.test(ch);
        if (name === "toLowerCase") return ch.toLowerCase();
        if (name === "toUpperCase") return ch.toUpperCase();
        if (name === "getNumericValue") return /[0-9]/.test(ch) ? Number(ch) : ch.charCodeAt(0);
        break;
      }
      case "Object":
        if (name === "toString") return javaStr(args[0]);
        break;
    }
    return CALL_STATIC_MISS;
  }

  private callString(s: string, name: string, args: unknown[], line: number): unknown {
    switch (name) {
      case "length": return s.length;
      case "charAt": return s.charAt(Number(args[0]) || 0);
      case "substring": {
        const from = Number(args[0]) || 0;
        const to = args.length > 1 ? Number(args[1]) : s.length;
        return s.slice(from, to);
      }
      case "indexOf": return s.indexOf(String(args[0] ?? ""));
      case "lastIndexOf": return s.lastIndexOf(String(args[0] ?? ""));
      case "contains": return s.includes(String(args[0] ?? ""));
      case "equals": return s === String(args[0] ?? "");
      case "equalsIgnoreCase": return s.toLowerCase() === String(args[0] ?? "").toLowerCase();
      case "compareTo": return s < String(args[0] ?? "") ? -1 : s > String(args[0] ?? "") ? 1 : 0;
      case "toLowerCase": return s.toLowerCase();
      case "toUpperCase": return s.toUpperCase();
      case "trim": return s.trim();
      case "strip": return s.trim();
      case "isEmpty": return s.length === 0;
      case "isBlank": return s.trim().length === 0;
      case "startsWith": return s.startsWith(String(args[0] ?? ""));
      case "endsWith": return s.endsWith(String(args[0] ?? ""));
      case "replace": return s.split(String(args[0] ?? "")).join(String(args[1] ?? ""));
      case "replaceAll": {
        try {
          return s.replace(new RegExp(String(args[0]), "g"), String(args[1] ?? ""));
        } catch {
          return s;
        }
      }
      case "split": {
        const pat = String(args[0] ?? "");
        const parts = pat === "\\s+" ? s.trim().split(/\s+/) : s.split(pat);
        return parts;
      }
      case "toCharArray": return [...s];
      case "toString": return s;
      case "repeat": return s.repeat(Math.max(0, Number(args[0]) || 0));
      default: throw new Error(`Line ${line}: unsupported String method "${name}()"`);
    }
  }

  private callList(list: JavaArrayList, name: string, args: unknown[], line: number): unknown {
    switch (name) {
      case "size": return list.items.length;
      case "isEmpty": return list.items.length === 0;
      case "add": {
        if (args.length === 2) list.items.splice(Number(args[0]) || 0, 0, args[1]);
        else list.items.push(args[0]);
        return true;
      }
      case "get": return list.items[Number(args[0]) || 0] ?? null;
      case "set": {
        const i = Number(args[0]) || 0;
        const old = list.items[i] ?? null;
        list.items[i] = args[1];
        return old;
      }
      case "remove": {
        if (typeof args[0] === "number" && args.length === 1) {
          const [removed] = list.items.splice(Number(args[0]), 1);
          return removed ?? null;
        }
        const idx = list.items.findIndex((x) => javaEquals(x, args[0]));
        if (idx >= 0) list.items.splice(idx, 1);
        return idx >= 0;
      }
      case "contains": return list.items.some((x) => javaEquals(x, args[0]));
      case "indexOf": return list.items.findIndex((x) => javaEquals(x, args[0]));
      case "lastIndexOf": {
        for (let i = list.items.length - 1; i >= 0; i--) if (javaEquals(list.items[i], args[0])) return i;
        return -1;
      }
      case "clear": list.items = []; return null;
      case "toArray": return [...list.items];
      case "toString": return javaStr(list);
      case "addAll": {
        const other = args[0] instanceof JavaArrayList ? (args[0] as JavaArrayList).items : (args[0] as unknown[]) ?? [];
        list.items.push(...other);
        return true;
      }
      case "subList": return list.items.slice(Number(args[0]) || 0, Number(args[1]) || 0);
      case "sort": {
        list.items.sort((x, y) => this.compare(x, y));
        return null;
      }
      default: throw new Error(`Line ${line}: unsupported List method "${name}()"`);
    }
  }

  private callSet(set: JavaHashSet, name: string, args: unknown[], line: number): unknown {
    switch (name) {
      case "size": return set.items.length;
      case "isEmpty": return set.items.length === 0;
      case "add":
        if (!set.items.some((x) => javaEquals(x, args[0]))) set.items.push(args[0]);
        return true;
      case "contains": return set.items.some((x) => javaEquals(x, args[0]));
      case "remove": {
        const idx = set.items.findIndex((x) => javaEquals(x, args[0]));
        if (idx >= 0) set.items.splice(idx, 1);
        return idx >= 0;
      }
      case "clear": set.items = []; return null;
      case "toArray": return [...set.items];
      case "toString": return javaStr(set);
      default: throw new Error(`Line ${line}: unsupported Set method "${name}()"`);
    }
  }

  private callMap(map: JavaHashMap, name: string, args: unknown[], line: number): unknown {
    const find = (k: unknown) => map.entries.findIndex(([ek]) => javaEquals(ek, k));
    switch (name) {
      case "size": return map.entries.length;
      case "isEmpty": return map.entries.length === 0;
      case "put": {
        const idx = find(args[0]);
        const old = idx >= 0 ? map.entries[idx][1] : null;
        if (idx >= 0) map.entries[idx][1] = args[1];
        else map.entries.push([args[0], args[1]]);
        return old;
      }
      case "get": {
        const idx = find(args[0]);
        return idx >= 0 ? map.entries[idx][1] : null;
      }
      case "getOrDefault": {
        const idx = find(args[0]);
        return idx >= 0 ? map.entries[idx][1] : args[1] ?? null;
      }
      case "containsKey": return find(args[0]) >= 0;
      case "containsValue": return map.entries.some(([, v]) => javaEquals(v, args[0]));
      case "remove": {
        const idx = find(args[0]);
        if (idx < 0) return null;
        const [removed] = map.entries.splice(idx, 1);
        return removed[1];
      }
      case "clear": map.entries = []; return null;
      case "keySet": {
        const l = new JavaArrayList();
        l.items = map.entries.map(([k]) => k);
        return l;
      }
      case "values": {
        const l = new JavaArrayList();
        l.items = map.entries.map(([, v]) => v);
        return l;
      }
      case "entrySet": {
        const l = new JavaArrayList();
        l.items = map.entries.map(([k, v]) => `${javaStr(k)}=${javaStr(v)}`);
        return l;
      }
      case "toString": return javaStr(map);
      default: throw new Error(`Line ${line}: unsupported Map method "${name}()"`);
    }
  }

  private callStringBuilder(sb: JavaStringBuilder, name: string, args: unknown[], line: number): unknown {
    switch (name) {
      case "append": sb.text += javaStr(args[0]); return sb;
      case "insert": sb.text = sb.text.slice(0, Number(args[0]) || 0) + javaStr(args[1]) + sb.text.slice(Number(args[0]) || 0); return sb;
      case "length": return sb.text.length;
      case "charAt": return sb.text.charAt(Number(args[0]) || 0);
      case "toString": return sb.text;
      case "reverse": sb.text = [...sb.text].reverse().join(""); return sb;
      case "delete": sb.text = sb.text.slice(0, Number(args[0]) || 0) + sb.text.slice(Number(args[1]) || 0); return sb;
      case "substring": return sb.text.slice(Number(args[0]) || 0, args.length > 1 ? Number(args[1]) : undefined);
      default: throw new Error(`Line ${line}: unsupported StringBuilder method "${name}()"`);
    }
  }

  private callScanner(sc: JavaScanner, name: string, _args: unknown[], line: number): unknown {
    const src = sc.source;
    const skipWs = () => {
      while (sc.pos < src.length && /\s/.test(src[sc.pos])) sc.pos++;
    };
    const readToken = () => {
      skipWs();
      const start = sc.pos;
      while (sc.pos < src.length && !/\s/.test(src[sc.pos])) sc.pos++;
      return src.slice(start, sc.pos);
    };
    switch (name) {
      case "next": return readToken();
      case "nextInt": return parseInt(readToken(), 10) || 0;
      case "nextLong": return parseInt(readToken(), 10) || 0;
      case "nextDouble": return Number(readToken()) || 0;
      case "nextFloat": return Number(readToken()) || 0;
      case "nextBoolean": return readToken().toLowerCase() === "true";
      case "nextLine": {
        if (sc.pos < src.length && src[sc.pos] === "\n") sc.pos++;
        const start = sc.pos;
        while (sc.pos < src.length && src[sc.pos] !== "\n") sc.pos++;
        return src.slice(start, sc.pos);
      }
      case "hasNext": {
        const save = sc.pos;
        const tok = readToken();
        sc.pos = save;
        return tok.length > 0;
      }
      case "hasNextInt": {
        const save = sc.pos;
        const tok = readToken();
        sc.pos = save;
        return /^-?\d+$/.test(tok);
      }
      case "close": return null;
      default: throw new Error(`Line ${line}: unsupported Scanner method "${name}()"`);
    }
  }
}

const CALL_STATIC_MISS = Symbol("callStaticMiss");

function formatPrintf(fmt: string, args: unknown[]): string {
  let i = 0;
  return fmt.replace(/%([-+0-9.]*)([dsf%])/g, (_m, spec: string, conv: string) => {
    if (conv === "%") return "%";
    const val = args[i++];
    if (conv === "d") return String(Math.trunc(Number(val)) || 0);
    if (conv === "s") return javaStr(val);
    if (conv === "f") {
      const m = /\.(\d+)/.exec(spec);
      const digits = m ? Number(m[1]) : 6;
      return (Number(val) || 0).toFixed(digits);
    }
    return String(val ?? "");
  });
}

/* ── Entry points ───────────────────────────────────────────────────────── */

function parseJava(code: string): { methods: MethodDecl[]; fields: FieldDecl[]; classNames: Set<string> } {
  const parser = new Parser(tokenize(code));
  const program = parser.parseProgram();
  return { ...program, classNames: parser.classNames };
}

function resolveArgs(method: MethodDecl, args: unknown): unknown[] {
  if (Array.isArray(args)) return method.params.map((_, i) => args[i]);
  if (args && typeof args === "object") {
    const obj = args as Record<string, unknown>;
    return method.params.map((p) => obj[p.name]);
  }
  if (method.params.length === 1) return [args];
  return method.params.map(() => undefined);
}

export interface JavaMainResult {
  stdout: string;
  error?: string;
  steps: number;
}

/** Run a Java program's main() capturing stdout (Compiler Java mode). */
export function runJavaMain(code: string, stdin: string, maxSteps = 500_000): JavaMainResult {
  let parsed: ReturnType<typeof parseJava>;
  try {
    parsed = parseJava(code);
  } catch (e) {
    return { stdout: "", error: e instanceof Error ? e.message : String(e), steps: 0 };
  }
  const interp = new Interp(parsed, parsed.classNames, stdin, {
    trace: false,
    maxSteps,
    maxSnapshots: 0,
  });
  try {
    interp.initFields();
    const main = interp.findMethod("main", 1) ?? interp.findMethod("main", 0);
    if (!main) return { stdout: "", error: "No main method found. Add: public static void main(String[] args)", steps: interp.steps };
    interp.invoke(main, [[]]);
    return { stdout: interp.stdout.join(""), steps: interp.steps };
  } catch (e) {
    return {
      stdout: interp.stdout.join(""),
      error: e instanceof Error ? e.message : String(e),
      steps: interp.steps,
    };
  }
}

/** Trace one Java method invocation (Trace mode + complexity lab). */
export function runJavaTrace(req: TraceRunRequest): TraceRunResult {
  const maxSteps = req.maxSteps ?? 200_000;
  const record = req.record ?? true;
  let parsed: ReturnType<typeof parseJava>;
  try {
    parsed = parseJava(req.code);
  } catch (e) {
    return {
      snapshots: [], stdout: "", totalSteps: 0, entryName: req.functionName ?? "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
  const interp = new Interp(parsed, parsed.classNames, req.stdin ?? "", {
    trace: record,
    maxSteps,
    maxSnapshots: req.maxSteps ?? 5000,
  });
  try {
    interp.initFields();
    const wanted = req.functionName?.trim();
    let method: MethodDecl | undefined;
    if (wanted) method = interp.findMethod(wanted, resolveArgsCount(req.args)) ?? interp.methods.find((m) => m.name === wanted);
    if (!method) {
      method =
        interp.methods.find((m) => m.name !== "main" && m.isPublic) ??
        interp.methods.find((m) => m.name !== "main") ??
        interp.findMethod("main", 1) ??
        interp.findMethod("main", 0);
    }
    if (!method) {
      return { snapshots: [], stdout: "", totalSteps: 0, entryName: wanted ?? "", error: "No runnable method found in the code" };
    }
    const args = method.name === "main" ? [[]] : resolveArgs(method, req.args);
    const result = interp.invoke(method, args);
    return {
      snapshots: interp.snapshots,
      stdout: interp.stdout.join(""),
      totalSteps: interp.steps,
      entryName: method.name,
      returnValue: valueToTrace(result),
    };
  } catch (e) {
    return {
      snapshots: interp.snapshots,
      stdout: interp.stdout.join(""),
      totalSteps: interp.steps,
      entryName: req.functionName ?? "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

function resolveArgsCount(args: unknown): number {
  if (Array.isArray(args)) return args.length;
  if (args && typeof args === "object") return Object.keys(args as Record<string, unknown>).length;
  return 1;
}
