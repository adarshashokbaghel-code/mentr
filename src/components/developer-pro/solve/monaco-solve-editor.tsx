"use client";

import { bindCollabEditor, type CollabBinding } from "@/components/developer-pro/solve/collab/collab-binding";
import type { CollabSession } from "@/lib/developer-pro/collab-session";
import { useLoopTheme } from "@/lib/developer-pro/theme-store";
import { cn } from "@/lib/utils";
import Editor, { type OnMount } from "@monaco-editor/react";
import type { editor as MonacoEditor } from "monaco-editor";
import { useEffect, useRef, useState, type RefObject } from "react";

type MonacoApi = Parameters<OnMount>[1];
export type SolveLang = "javascript" | "python";

type Props = {
  language: SolveLang;
  value: string;
  onChange: (v: string) => void;
  onRun?: () => void;
  className?: string;
  /** When set, the shared document drives the editor and `value`/`onChange` are ignored. */
  collab?: CollabSession | null;
  bindingRef?: RefObject<CollabBinding | null>;
};

export function MonacoSolveEditor({ language, value, onChange, onRun, className, collab = null, bindingRef }: Props) {
  const { isDark } = useLoopTheme();
  const editorRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<MonacoApi | null>(null);
  const runRef = useRef(onRun);
  runRef.current = onRun;
  const hostRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [epoch, setEpoch] = useState(0);

  const onMount: OnMount = (ed, monaco) => {
    editorRef.current = ed;
    monacoRef.current = monaco;
    setMounted(true);
    ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current?.());
    ed.updateOptions({
      fontSize: 13.5,
      lineHeight: 22,
      fontFamily:
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      tabSize: language === "python" ? 4 : 2,
      insertSpaces: true,
      wordWrap: "on",
      renderLineHighlight: "line",
      padding: { top: 12, bottom: 12 },
      ariaLabel: language === "python" ? "Python editor" : "JavaScript editor",
      find: { addExtraSpaceOnTop: false },
      scrollbar: {
        verticalScrollbarSize: 10,
        horizontalScrollbarSize: 10,
        vertical: "auto",
        horizontal: "auto",
        alwaysConsumeMouseWheel: false,
      },
    });
  };

  useEffect(() => {
    runRef.current = onRun;
  }, [onRun]);

  useEffect(() => {
    const ed = editorRef.current;
    const monaco = monacoRef.current;
    if (!ed || !monaco) return;
    const model = ed.getModel();
    if (!model) return;
    monaco.editor.setModelLanguage(model, language);
    ed.updateOptions({
      tabSize: language === "python" ? 4 : 2,
      ariaLabel: language === "python" ? "Python editor" : "JavaScript editor",
    });
  }, [language]);

  useEffect(() => {
    if (!collab) return;
    collab.setResetHandler(() => setEpoch((n) => n + 1));
    return () => collab.setResetHandler(null);
  }, [collab]);

  useEffect(() => {
    const ed = editorRef.current;
    const monaco = monacoRef.current;
    const host = hostRef.current;
    if (!collab || !mounted || !ed || !monaco || !host || !ed.getModel()) return;
    const binding = bindCollabEditor(ed, monaco, host, collab, language);
    if (bindingRef) bindingRef.current = binding;
    return () => {
      binding.destroy();
      if (bindingRef) bindingRef.current = null;
    };
  }, [collab, language, mounted, epoch, bindingRef]);

  return (
    <div
      ref={hostRef}
      data-lenis-prevent
      className={cn(
        "relative h-full min-h-[160px] w-full overflow-hidden overscroll-contain",
        isDark ? "bg-[#0f1115]" : "bg-white",
        className,
      )}
    >
      <Editor
        language={language}
        theme={isDark ? "vs-dark" : "vs"}
        defaultValue={value}
        value={collab ? undefined : value}
        onChange={collab ? undefined : (next) => onChange(next ?? "")}
        onMount={onMount}
        loading={
          <div
            className={cn(
              "flex h-full items-center justify-center font-loop text-[13px]",
              isDark ? "text-white/45" : "text-quiet",
            )}
          >
            Loading editor…
          </div>
        }
        options={{
          fontSize: 13.5,
          minimap: { enabled: false },
          automaticLayout: true,
          wordWrap: "on",
          scrollBeyondLastLine: false,
          scrollbar: {
            verticalScrollbarSize: 10,
            horizontalScrollbarSize: 10,
            vertical: "auto",
            horizontal: "auto",
            alwaysConsumeMouseWheel: false,
          },
        }}
      />
    </div>
  );
}
