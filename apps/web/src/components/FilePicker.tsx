import { useId } from "react";
import { formatFileSize } from "../lib/files";

type FilePickerProps = {
  accept: string;
  fileName?: string | null;
  sizeBytes?: number | null;
  placeholder?: string;
  onSelect: (file: File | null) => void;
};

export function FilePicker({ accept, fileName, sizeBytes, placeholder = "Nenhum arquivo escolhido", onSelect }: FilePickerProps) {
  const id = useId();
  const label = fileName ? `${fileName}${sizeBytes ? ` (${formatFileSize(sizeBytes)})` : ""}` : placeholder;

  return (
    <div className="field flex items-center gap-3 pl-1.5 focus-within:border-forest focus-within:ring-2 focus-within:ring-limebrand">
      <input
        id={id}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => {
          onSelect(event.target.files?.[0] ?? null);
          event.target.value = "";
        }}
      />
      <label
        htmlFor={id}
        className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-forest px-3 text-xs font-semibold text-white transition hover:opacity-90"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
        </svg>
        Escolher arquivo
      </label>
      <span className={`min-w-0 flex-1 truncate text-sm ${fileName ? "text-ink" : "text-ink/50"}`} title={fileName ?? undefined}>
        {label}
      </span>
    </div>
  );
}
