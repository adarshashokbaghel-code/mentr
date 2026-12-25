"use client";

import { useLoopTheme } from "@/lib/developer-pro/theme-store";
import { cn } from "@/lib/utils";
import Editor, { type OnMount } from "@monaco-editor/react";
import type { editor as MonacoEditor } from "monaco-editor";
import { useEffect, useRef } from "react";

type MonacoApi = Parameters<OnMount>[1];
export type SolveLang = "javascript" | "python";

type Props = {
  language: SolveLang;
  value: string;
  onChange: (v: string) => void;
  onRun?: () => void;
  className?: string;
};

export function MonacoSolveEditor({ language, value, onChange, onRun, className }: Props) {
  const { isDark } = useLoopTheme();
  const editorRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<MonacoApi | null>(null);
  const runRef = useRef(onRun);
  runRef.current = onRun;

  const onMount: OnMount = (ed, monaco) => {
    editorRef.current = ed;
    monacoRef.current = monaco;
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

  return (
    <div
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
        value={value}
        onChange={(next) => onChange(next ?? "")}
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
