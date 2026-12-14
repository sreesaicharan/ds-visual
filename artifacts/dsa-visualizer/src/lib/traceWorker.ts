// Python tracing worker (classic worker — loaded via importScripts).
// Protocol:
//   in:  { id, type: "trace", code, functionName?, argsJson, stdin, maxSnapshots, stepLimit }
//        { id, type: "bench", code, functionName?, casesJson: string[], stdin }
//   out: { id, type: "result", snapshots, stdout, error?, returnValue, totalSteps, entryName }
//        { id, type: "benchResult", results: [{ steps, ms, error? }] }
//        { type: "ready" } | { id, type: "error", message }

declare function importScripts(...urls: string[]): void;
declare const loadPyodide: (options: { indexURL: string }) => Promise<PyodideLike>;

interface PyodideLike {
  globals: { set: (name: string, value: unknown) => void };
  runPythonAsync: (code: string) => Promise<unknown>;
}

const PYODIDE_VERSION = "0.29.3";
const PYODIDE_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let pyodide: PyodideLike | null = null;

const HARNESS = String.raw`
import sys, json, io, traceback, time as _time

def _conv(v, depth=0, seen=None):
    if depth > 8:
        return {"kind": "repr", "text": "..."}
    if v is None or isinstance(v, (bool, int, float, str)):
        return v
    if seen is None:
        seen = set()
    oid = id(v)
    if oid in seen:
        return {"kind": "repr", "text": "<cycle>"}
    if isinstance(v, (list, tuple)):
        seen.add(oid)
        try:
            return {"kind": "array", "items": [_conv(x, depth + 1, seen) for x in list(v)[:200]]}
        finally:
            seen.discard(oid)
    if isinstance(v, dict):
        seen.add(oid)
        try:
            return {"kind": "dict", "entries": [[str(k), _conv(val, depth + 1, seen)] for k, val in list(v.items())[:100]]}
        finally:
            seen.discard(oid)
    if isinstance(v, (set, frozenset)):
        return {"kind": "set", "items": [_conv(x, depth + 1, seen) for x in list(v)[:200]]}
    try:
        return {"kind": "repr", "text": repr(v)[:200]}
    except Exception:
        return {"kind": "repr", "text": "<?>"}

def _frame_locals(frame):
    out = {}
    for k, v in list(frame.f_locals.items()):
        if k in ("self", "cls"):
            continue
        out[k] = _conv(v)
    return out

def _extract(code):
    g = {"__name__": "__main__"}
    exec(compile(code, "<trace>", "exec"), g)
    candidates = []
    for name, obj in g.items():
        c = getattr(obj, "__code__", None)
        if c is not None and c.co_filename == "<trace>":
            candidates.append(name)
    return g, candidates

def _pick_entry(g, candidates, fn_name):
    if fn_name and fn_name in g and callable(g[fn_name]):
        return fn_name
    lower = {c.lower(): c for c in candidates}
    for pref in ("main", "solve", "solution", "run"):
        if pref in lower:
            return lower[pref]
    return candidates[-1] if candidates else None

def _call_with_trace(g, entry_name, args, stdin_text, max_snapshots, step_limit, record):
    func = g[entry_name]
    snapshots = []
    state = {"steps": 0, "last_line": 0, "last_fn": entry_name}
    buf = io.StringIO()
    old_out, old_in = sys.stdout, sys.stdin
    sys.stdout = buf
    sys.stdin = io.StringIO(stdin_text or "")

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "<trace>":
            return None
        if event == "line" and frame.f_code.co_name != "<module>":
            state["steps"] += 1
            state["last_line"] = frame.f_lineno
            state["last_fn"] = frame.f_code.co_name
            if state["steps"] > step_limit:
                raise RuntimeError("step limit exceeded (" + str(step_limit) + ") - possible infinite loop")
            if record and len(snapshots) < max_snapshots:
                frames = []
                f = frame
                while f is not None:
                    if f.f_code.co_filename == "<trace>" and f.f_code.co_name != "<module>":
                        frames.append({"fn": f.f_code.co_name, "line": f.f_lineno, "locals": _frame_locals(f)})
                    f = f.f_back
                frames.reverse()
                snapshots.append({
                    "line": frame.f_lineno,
                    "fn": frame.f_code.co_name,
                    "locals": _frame_locals(frame),
                    "callStack": frames,
                })
        return tracer

    error = None
    ret = None
    started = _time.perf_counter()
    try:
        sys.settrace(tracer)
        try:
            if isinstance(args, dict):
                try:
                    ret = func(**args)
                except TypeError:
                    import inspect as _insp
                    params = [p for p in _insp.signature(func).parameters.values()
                              if p.kind in (p.POSITIONAL_ONLY, p.POSITIONAL_OR_KEYWORD)]
                    ret = func(*[args.get(p.name) for p in params])
            elif isinstance(args, list):
                ret = func(*args)
            elif args is None:
                try:
                    ret = func()
                except TypeError:
                    ret = func(args)
            else:
                ret = func(args)
        finally:
            sys.settrace(None)
    except BaseException:
        error = traceback.format_exc()
    finally:
        sys.stdout = old_out
        sys.stdin = old_in
    ms = round((_time.perf_counter() - started) * 1000, 2)
    if record and error is None and len(snapshots) < max_snapshots:
        snapshots.append({
            "line": state["last_line"],
            "fn": state["last_fn"],
            "locals": {},
            "callStack": [],
            "returnValue": _conv(ret),
        })
    return {
        "snapshots": snapshots,
        "stdout": buf.getvalue(),
        "error": error,
        "returnValue": _conv(ret) if error is None else None,
        "totalSteps": state["steps"],
        "entryName": entry_name,
        "ms": ms,
    }

def _run_trace(req):
    try:
        g, candidates = _extract(req.get("code") or "")
    except BaseException:
        return {"snapshots": [], "stdout": "", "error": traceback.format_exc(), "returnValue": None, "totalSteps": 0, "entryName": ""}
    entry = _pick_entry(g, candidates, req.get("functionName") or "")
    if entry is None:
        return {"snapshots": [], "stdout": "", "error": "No function found in the code. Define a function (e.g. def twoSum(nums, target): ...) to trace it.", "returnValue": None, "totalSteps": 0, "entryName": ""}
    return _call_with_trace(g, entry, req.get("args"), req.get("stdin") or "", int(req.get("maxSnapshots") or 5000), int(req.get("stepLimit") or 200000), True)

def _run_bench(req):
    results = []
    try:
        g, candidates = _extract(req.get("code") or "")
    except BaseException:
        err = traceback.format_exc()
        return {"results": [{"steps": 0, "ms": 0, "error": err} for _ in req.get("cases") or []]}
    entry = _pick_entry(g, candidates, req.get("functionName") or "")
    if entry is None:
        return {"results": [{"steps": 0, "ms": 0, "error": "No function found in the code"} for _ in req.get("cases") or []]}
    for case_args in req.get("cases") or []:
        r = _call_with_trace(g, entry, case_args, req.get("stdin") or "", 0, 5000000, False)
        results.append({"steps": r["totalSteps"], "ms": r["ms"], "error": r["error"]})
    return {"results": results}
`;

importScripts(`${PYODIDE_BASE}pyodide.js`);

loadPyodide({ indexURL: PYODIDE_BASE })
  .then(async (py) => {
    pyodide = py;
    await py.runPythonAsync(HARNESS);
    self.postMessage({ type: "ready" });
  })
  .catch((err: unknown) => {
    self.postMessage({
      type: "error",
      message: `Failed to load the Python runtime: ${err instanceof Error ? err.message : String(err)}`,
    });
  });

export interface TraceWorkerResult {
  snapshots: unknown[];
  stdout: string;
  error?: string | null;
  returnValue?: unknown;
  totalSteps: number;
  entryName: string;
}

self.onmessage = async (event: MessageEvent) => {
  const data = event.data as {
    id?: number;
    type?: string;
    code?: string;
    functionName?: string;
    argsJson?: string;
    casesJson?: string;
    stdin?: string;
    maxSnapshots?: number;
    stepLimit?: number;
  } | undefined;
  if (!data || !pyodide) return;
  const id = data.id ?? 0;
  try {
    if (data.type === "trace") {
      pyodide.globals.set(
        "_req_json",
        JSON.stringify({
          code: data.code ?? "",
          functionName: data.functionName ?? "",
          args: data.argsJson ? JSON.parse(data.argsJson) : null,
          stdin: data.stdin ?? "",
          maxSnapshots: data.maxSnapshots ?? 5000,
          stepLimit: data.stepLimit ?? 200000,
        }),
      );
      const out = await pyodide.runPythonAsync("json.dumps(_run_trace(json.loads(_req_json)))");
      const result = JSON.parse(String(out)) as TraceWorkerResult;
      self.postMessage({ id, type: "result", result });
    } else if (data.type === "bench") {
      pyodide.globals.set(
        "_req_json",
        JSON.stringify({
          code: data.code ?? "",
          functionName: data.functionName ?? "",
          stdin: data.stdin ?? "",
          cases: data.casesJson ? (JSON.parse(data.casesJson) as unknown[]) : [],
        }),
      );
      const out = await pyodide.runPythonAsync("json.dumps(_run_bench(json.loads(_req_json)))");
      const parsed = JSON.parse(String(out)) as { results: Array<{ steps: number; ms: number; error?: string | null }> };
      self.postMessage({ id, type: "benchResult", results: parsed.results });
    }
  } catch (err) {
    self.postMessage({
      id,
      type: "error",
      message: err instanceof Error ? err.message : String(err),
    });
  }
};