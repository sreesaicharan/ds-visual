import {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandGroup,
  CommandItem,
  CommandEmpty,
  CommandSeparator,
  CommandShortcut,
} from "./ui/command";
import { DialogTitle } from "./ui/dialog";
import { EXAMPLES, type ExampleDef } from "../pages/AnalyzePage";
import { useHistory } from "../hooks/useHistory";
import type { HistoryEntry } from "../hooks/useHistory";
import { storeTheme, applyTheme } from "../lib/theme";

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
  onLoadExample: (example: ExampleDef) => void;
  /** Optional actions shown in the Actions group (e.g. from the visualizer). */
  onExportPng?: () => void;
  onExportGif?: () => void;
  onToggleSplit?: () => void;
}

function ExampleItem({
  example,
  onLoad,
}: {
  example: ExampleDef;
  onLoad: () => void;
}) {
  return (
    <CommandItem className="command-item" value={example.name} onSelect={onLoad}>
      {example.name}
    </CommandItem>
  );
}

/**
 * Command palette (Ctrl/Cmd+K). Groups: Navigate, Examples, Recent sessions,
 * Actions, Theme. The selected row gets a 2px acid left bar (see CommandPalette.css).
 */
export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onLoadExample,
  onExportPng,
  onExportGif,
  onToggleSplit,
}: CommandPaletteProps) {
  const { history } = useHistory();

  return (
    <CommandDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Command loop>
        {/* Radix requires a DialogTitle inside DialogContent; keep it for
            screen readers only since the input placeholder labels the UI. */}
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <CommandInput placeholder="Search..." />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Navigate">
            <CommandItem
              className="command-item"
              value="navigate analyze"
              onSelect={() => {
                onNavigate("/");
                onClose();
              }}
            >
              Analyze
              <CommandShortcut>/</CommandShortcut>
            </CommandItem>
            <CommandItem
              className="command-item"
              value="navigate compiler"
              onSelect={() => {
                onNavigate("/compiler");
                onClose();
              }}
            >
              Compiler
              <CommandShortcut>⌘K</CommandShortcut>
            </CommandItem>
            <CommandItem
              className="command-item"
              value="navigate learn curriculum daily challenge"
              onSelect={() => {
                onNavigate("/learn");
                onClose();
              }}
            >
              Learn path
            </CommandItem>
            <CommandItem
              className="command-item"
              value="navigate complexity lab benchmark"
              onSelect={() => {
                onNavigate("/lab");
                onClose();
              }}
            >
              Complexity Lab
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Examples">
            {EXAMPLES.map((example) => (
              <ExampleItem
                key={example.name}
                example={example}
                onLoad={() => {
                  onLoadExample(example);
                  onClose();
                }}
              />
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Recent sessions">
            {history.length === 0 && (
              <CommandItem className="command-item" value="no-history">
                No recent sessions
              </CommandItem>
            )}
            {history.map((entry: HistoryEntry) => (
              <CommandItem
                key={entry.id}
                className="command-item"
                value={entry.problemTitle || entry.result.pattern}
                onSelect={() => {
                  onNavigate("/visualize");
                  onClose();
                }}
              >
                {entry.problemTitle || entry.result.pattern}
              </CommandItem>
            ))}
          </CommandGroup>
          {(onExportPng || onExportGif || onToggleSplit) && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Actions">
                {onExportPng && (
                  <CommandItem
                    className="command-item"
                    value="action export png"
                    onSelect={() => {
                      onExportPng();
                      onClose();
                    }}
                  >
                    Export PNG
                  </CommandItem>
                )}
                {onExportGif && (
                  <CommandItem
                    className="command-item"
                    value="action export gif"
                    onSelect={() => {
                      onExportGif();
                      onClose();
                    }}
                  >
                    Export GIF
                  </CommandItem>
                )}
                {onToggleSplit && (
                  <CommandItem
                    className="command-item"
                    value="action toggle split"
                    onSelect={() => {
                      onToggleSplit();
                      onClose();
                    }}
                  >
                    Toggle split view
                  </CommandItem>
                )}
              </CommandGroup>
            </>
          )}
          <CommandSeparator />
          <CommandGroup heading="Theme">
            <CommandItem
              className="command-item"
              value="theme light"
              onSelect={() => {
                storeTheme("light");
                applyTheme("light");
                onClose();
              }}
            >
              Light
            </CommandItem>
            <CommandItem
              className="command-item"
              value="theme dark"
              onSelect={() => {
                storeTheme("dark");
                applyTheme("dark");
                onClose();
              }}
            >
              Dark
            </CommandItem>
            <CommandItem
              className="command-item"
              value="theme system"
              onSelect={() => {
                storeTheme("system");
                applyTheme("system");
                onClose();
              }}
            >
              System
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
