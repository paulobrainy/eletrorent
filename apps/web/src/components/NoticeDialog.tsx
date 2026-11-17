import { useRef, useState } from "react";
import { createPortal } from "react-dom";

export function NoticeDialog({ title = "Concluído", message, onOk }: { title?: string; message: string; onOk: () => void }) {
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <div role="alertdialog" aria-modal="true" aria-labelledby="notice-dialog-title" className="card w-full max-w-sm p-6">
        <h2 id="notice-dialog-title" className="text-lg font-bold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-ink/80">{message}</p>
        <div className="mt-5 flex justify-end">
          <button type="button" className="btn-primary btn-ok" autoFocus onClick={onOk}>OK</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function useNotice() {
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);
  const afterRef = useRef<(() => void) | undefined>(undefined);

  function open(message: string, options?: { title?: string; then?: () => void }) {
    afterRef.current = options?.then;
    setNotice({ title: options?.title ?? "Concluído", message });
  }

  function acknowledge() {
    const next = afterRef.current;
    afterRef.current = undefined;
    setNotice(null);
    next?.();
  }

  const dialog = notice ? <NoticeDialog title={notice.title} message={notice.message} onOk={acknowledge} /> : null;
  return { open, dialog, active: notice !== null };
}
