"use client";

import { useEffect, useState } from "react";
// Load CKEditor's styles wherever the field is used (post editor, layout
// editor, builder) — otherwise the toolbar renders as huge unstyled icons.
import "ckeditor5/ckeditor5.css";

type CKEditorModules = {
  editor: typeof import("ckeditor5");
  react: typeof import("@ckeditor/ckeditor5-react");
};

interface CKEditorFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export function CKEditorField({ value, onChange }: CKEditorFieldProps) {
  const [modules, setModules] = useState<CKEditorModules | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    Promise.all([import("ckeditor5"), import("@ckeditor/ckeditor5-react")])
      .then(([editor, react]) => {
        if (active) setModules({ editor, react });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(
          error instanceof Error ? error.message : "Unknown editor loading error",
        );
      });

    return () => {
      active = false;
    };
  }, []);

  if (loadError) {
    return (
      <p className="text-sm text-red-700" role="alert">
        CKEditor failed to load: {loadError}
      </p>
    );
  }

  if (!modules) {
    return <div className="p-3 text-sm text-gray-500">Loading editor...</div>;
  }

  const Editor = modules.react.CKEditor;
  const { ClassicEditor } = modules.editor;

  return (
    <div className="puck-ckeditor-field">
      <Editor
        editor={ClassicEditor}
        data={value}
        config={{
          licenseKey: "GPL",
          plugins: [
            modules.editor.Essentials,
            modules.editor.Paragraph,
            modules.editor.Heading,
            modules.editor.Bold,
            modules.editor.Italic,
            modules.editor.Underline,
            modules.editor.Strikethrough,
            modules.editor.Link,
            modules.editor.List,
            modules.editor.Alignment,
            modules.editor.BlockQuote,
            modules.editor.Table,
            modules.editor.TableToolbar,
          ],
          toolbar: [
            "undo",
            "redo",
            "|",
            "heading",
            "|",
            "bold",
            "italic",
            "underline",
            "strikethrough",
            "|",
            "link",
            "bulletedList",
            "numberedList",
            "alignment",
            "blockQuote",
            "insertTable",
          ],
          heading: {
            options: [
              { model: "paragraph", title: "Paragraph", class: "ck-heading_paragraph" },
              { model: "heading1", view: "h1", title: "Heading 1", class: "ck-heading_heading1" },
              { model: "heading2", view: "h2", title: "Heading 2", class: "ck-heading_heading2" },
              { model: "heading3", view: "h3", title: "Heading 3", class: "ck-heading_heading3" },
              { model: "heading4", view: "h4", title: "Heading 4", class: "ck-heading_heading4" },
              { model: "heading5", view: "h5", title: "Heading 5", class: "ck-heading_heading5" },
              { model: "heading6", view: "h6", title: "Heading 6", class: "ck-heading_heading6" },
            ],
          },
          table: {
            contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"],
          },
          link: {
            addTargetToExternalLinks: true,
          },
        }}
        onChange={(_, editor) => onChange(editor.getData())}
      />
    </div>
  );
}

export default CKEditorField;
