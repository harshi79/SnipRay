import { SnaplineApp } from "@/components/snapline-app";
import { EditorStateProvider } from "@/hooks/use-editor-state";
import { ToastProvider } from "@/hooks/use-toast";

export default function Page() {
  return (
    <ToastProvider>
      <EditorStateProvider>
        <SnaplineApp />
      </EditorStateProvider>
    </ToastProvider>
  );
}
