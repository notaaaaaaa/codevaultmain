import React, { useEffect, useRef } from "react";

const CodeEditor = ({
  value,
  onChange,
  language = "python",
  height = "300px",
}) => {
  const containerRef = useRef(null);
  const editorRef = useRef(null);

  useEffect(() => {
    // Dynamically import monaco
    import("monaco-editor").then((monaco) => {
      if (containerRef.current && !editorRef.current) {
        editorRef.current = monaco.editor.create(containerRef.current, {
          value: value,
          language: language,
          theme: "vs-dark",
          automaticLayout: true,
          scrollBeyondLastLine: false,
          fontSize: 14,
          minimap: {
            enabled: false,
          },
        });

        // Update parent on change
        editorRef.current.onDidChangeModelContent(() => {
          const currentValue = editorRef.current.getModel().getValue();
          onChange(currentValue);
        });
      }

      return () => {
        if (editorRef.current) {
          editorRef.current.dispose();
        }
      };
    });
  }, [value, onChange, language]);

  // Handle dynamic height updates
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.layout({ width: "100%", height: parseFloat(height) });
    }
  }, [height]);

  return (
    <div className="position-relative h-100">
      <div
        ref={containerRef}
        style={{ height: height }}
        className="border rounded bg-black"
      ></div>
      <div className="position-absolute top-0 end-0 px-2 py-1 bg-secondary text-white text-xs rounded-start">
        {language.charAt(0).toUpperCase() + language.slice(1)}
      </div>
    </div>
  );
};

export default CodeEditor;
