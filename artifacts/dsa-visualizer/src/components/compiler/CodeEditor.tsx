import { useEffect, useRef } from "react";
import { EditorView, keymap, lineNumbers, highlightActiveLine, Decoration, type DecorationSet } from "@codemirror/view";
import { Compartment, EditorState, Prec, StateEffect, StateField } from "@codemirror/state";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import {
  bracketMatching,
  HighlightStyle,
  indentOnInput,
  syntaxHighlighting,
} from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import "./CodeEditor.css";

// IDE-style syntax palette (VS Code / PyCharm inspired, theme tokens only):
// keywords pink-acid bold, strings green, numbers/bools amber, functions
// blue, classes amber-bold, types amber, decorators pink, comments dim.
const pythonHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: "var(--acid)", fontWeight: "700" },
  { tag: tags.controlKeyword, color: "var(--acid)", fontWeight: "700" },
  { tag: tags.operatorKeyword, color: "var(--acid)" },
  { tag: tags.modifier, color: "var(--acid)", fontWeight: "700" },
  { tag: tags.string, color: "var(--ok)" },
  { tag: tags.special(tags.string), color: "var(--ok)" },
  { tag: tags.regexp, color: "var(--ok)" },
  { tag: tags.number, color: "var(--signal)" },
  { tag: tags.bool, color: "var(--signal)", fontWeight: "700" },
  { tag: tags.null, color: "var(--signal)" },
  { tag: tags.function(tags.variableName), color: "var(--brute)" },
  { tag: tags.function(tags.name), color: "var(--brute)", fontWeight: "700" },
  { tag: tags.className, color: "var(--signal)", fontWeight: "700" },
  { tag: tags.typeName, color: "var(--signal)" },
  { tag: tags.annotation, color: "var(--acid)" },
  { tag: tags.propertyName, color: "var(--fg)" },
  { tag: tags.variableName, color: "var(--fg)" },
  { tag: tags.local(tags.variableName), color: "var(--fg)" },
  { tag: tags.punctuation, color: "var(--dim)" },
  { tag: tags.operator, color: "var(--dim)" },
  { tag: tags.heading, color: "var(--acid)", fontWeight: "700" },
  { tag: tags.link, color: "var(--brute)" },
  { tag: tags.meta, color: "var(--brute)" },
  { tag: tags.comment, color: "var(--dim)", fontStyle: "italic" },
]);

const tabSizeCompartment = new Compartment();
const themeCompartment = new Compartment();
const langCompartment = new Compartment();

/** CodeMirror theme spec. All colors come from the theme CSS variables, so
 *  the editor follows data-theme changes automatically. */
function codeMirrorEditorTheme() {
  return EditorView.theme({
    "&": { height: "100%", backgroundColor: "var(--ink)" },
    ".cm-scroller": { fontFamily: "var(--app-font-mono)", lineHeight: "1.55" },
    ".cm-content": { caretColor: "var(--acid)" },
    ".cm-cursor": { borderLeftColor: "var(--acid)" },
    ".cm-gutter": { color: "var(--dim)" },
    ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--acid) 5%, transparent)" },
    ".cm-activeLineGutter": { backgroundColor: "color-mix(in srgb, var(--acid) 8%, transparent)", color: "var(--fg)" },
    ".cm-selectionBackground, .cm-selectionLayer .cm-selectionBackground": {
      backgroundColor: "color-mix(in srgb, var(--acid) 18%, transparent) !important",
    },
  });
}

const setErrorLineEffect = StateEffect.define<number | null>();
const errorLineMark = Decoration.line({ attributes: { class: "cm-error-line" } });
const errorLineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes);
    for (const effect of tr.effects) {
      if (effect.is(setErrorLineEffect)) {
        if (effect.value == null) {
          deco = Decoration.none;
        } else {
          const line = tr.state.doc.line(Math.min(Math.max(1, effect.value), tr.state.doc.lines));
          deco = Decoration.set([errorLineMark.range(line.from)]);
        }
      }
    }
    return deco;
  },
  provide: (field) => EditorView.decorations.from(field),
});

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** Fired on Ctrl/Cmd+Enter. */
  onRun?: () => void;
  tabSize?: number;
  /** 1-based line of the last Python error (red gutter marker + scroll), or undefined. */
  errorLine?: number;
  /** Click-to-jump request from the output panel (traceback line click). */
  focusLine?: { line: number; nonce: number } | null;
  /** Syntax highlighting language (default python). */
  language?: "python" | "java";
}

export function CodeEditor({ value, onChange, onRun, tabSize = 4, errorLine, focusLine, language = "python" }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  onChangeRef.current = onChange;
  onRunRef.current = onRun;

  useEffect(() => {
    if (!hostRef.current) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        errorLineField,
        history(),
        indentOnInput(),
        bracketMatching(),
        langCompartment.of(language === "java" ? java() : python()),
        syntaxHighlighting(pythonHighlight, { fallback: true }),
        Prec.highest(
          keymap.of([
            {
              key: "Mod-Enter",
              run: () => {
                onRunRef.current?.();
                return true;
              },
            },
          ]),
        ),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
        tabSizeCompartment.of(EditorState.tabSize.of(tabSize)),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onChangeRef.current(update.state.doc.toString());
        }),
        themeCompartment.of(codeMirrorEditorTheme()),
      ],
    });

    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Editor is created once with the initial document/tab size; later value
    // and tab-size changes are synced by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // External value changes (Reset / template / visualizer import).
  useEffect(() => {
    const view = viewRef.current;
    if (view && view.state.doc.toString() !== value) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } });
    }
  }, [value]);

  // Tab size setting.
  useEffect(() => {
    viewRef.current?.dispatch({
      effects: tabSizeCompartment.reconfigure(EditorState.tabSize.of(tabSize)),
    });
  }, [tabSize]);

  // Syntax language (Python / Java playground toggle).
  useEffect(() => {
    viewRef.current?.dispatch({
      effects: langCompartment.reconfigure(language === "java" ? java() : python()),
    });
  }, [language]);

  // Theme changes: swap the CodeMirror theme via the compartment.
  useEffect(() => {
    const update = () => {
      viewRef.current?.dispatch({
        effects: themeCompartment.reconfigure(codeMirrorEditorTheme()),
      });
    };
    window.addEventListener("dsa-trace-theme", update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => {
      window.removeEventListener("dsa-trace-theme", update);
      observer.disconnect();
    };
  }, []);

  // Error line: red gutter marker + scroll the line into view.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({ effects: setErrorLineEffect.of(errorLine ?? null) });
    if (errorLine !== undefined) {
      const line = view.state.doc.line(Math.min(Math.max(1, errorLine), view.state.doc.lines));
      view.dispatch({
        selection: { anchor: line.from },
        effects: EditorView.scrollIntoView(line.from, { y: "center" }),
      });
    }
  }, [errorLine]);

  // Traceback click: jump cursor + viewport to the line.
  useEffect(() => {
    const view = viewRef.current;
    if (!view || !focusLine) return;
    const line = view.state.doc.line(Math.min(Math.max(1, focusLine.line), view.state.doc.lines));
    view.dispatch({
      selection: { anchor: line.from },
      effects: EditorView.scrollIntoView(line.from, { y: "center" }),
    });
    view.focus();
  }, [focusLine]);

  return <div ref={hostRef} className="compiler-editor-host" aria-label="Python code editor" />;
}
