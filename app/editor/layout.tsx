import "@measured/puck/puck.css";
import "../globals.css";
import "@/components/puck/editor/builder.css";

import PageDataLayer from "@/components/analytics/PageDataLayer";

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageDataLayer page_type="admin" page_template="editor" content_type="admin" />
      {children}
    </>
  );
}
