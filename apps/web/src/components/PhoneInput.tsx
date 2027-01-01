import { useLayoutEffect, useRef, type ChangeEvent, type ClipboardEvent } from "react";
import { maskPhone, normalizePastedPhone, onlyDigits } from "@eletrorent/shared";

function caretAfterDigits(value: string, count: number): number {
  if (count <= 0) return value.startsWith("(") ? 1 : 0;
  let seen = 0;
  for (let i = 0; i < value.length; i += 1) {
    if (value[i]! >= "0" && value[i]! <= "9") {
      seen += 1;
      if (seen === count) return i + 1;
    }
  }
  return value.length;
}

export function PhoneInput({
  value,
  onValueChange,
  className,
  disabled,
}: {
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (pendingCaret.current !== null && ref.current) {
      const position = Math.min(pendingCaret.current, ref.current.value.length);
      ref.current.setSelectionRange(position, position);
      pendingCaret.current = null;
    }
  });

  function update(input: HTMLInputElement, digits: string, before: number) {
    const next = maskPhone(digits.slice(0, 11));
    const position = caretAfterDigits(next, Math.min(before, onlyDigits(next).length));
    input.value = next;
    input.setSelectionRange(position, position);
    pendingCaret.current = position;
    onValueChange(next);
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    let digits = onlyDigits(raw);
    let before = onlyDigits(raw.slice(0, caret)).length;
    const inputType = (event.nativeEvent as InputEvent).inputType ?? "";

    if (raw.trim().startsWith("+55") && digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
      digits = digits.slice(2);
      before = Math.max(0, before - 2);
    } else if (digits === onlyDigits(value)) {
      if (inputType === "deleteContentBackward" && before > 0) {
        digits = digits.slice(0, before - 1) + digits.slice(before);
        before -= 1;
      } else if (inputType === "deleteContentForward" && before < digits.length) {
        digits = digits.slice(0, before) + digits.slice(before + 1);
      }
    }
    update(input, digits, before);
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const input = event.currentTarget;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    const pasted = normalizePastedPhone(event.clipboardData.getData("text"));
    const left = onlyDigits(input.value.slice(0, start));
    const right = onlyDigits(input.value.slice(end));
    const combined = (left + pasted + right).slice(0, 11);
    update(input, combined, Math.min(left.length + pasted.length, 11));
  }

  return (
    <input
      ref={ref}
      className={className}
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      placeholder="(11) 91234-5678"
      disabled={disabled}
      value={value}
      onChange={onChange}
      onPaste={onPaste}
    />
  );
}
