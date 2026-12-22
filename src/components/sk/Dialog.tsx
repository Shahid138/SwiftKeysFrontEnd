import { useEffect, useRef, type ReactNode } from "react";
import clsx from "clsx";

interface Props {
  /** Id of the element that names the dialog. */
  labelledBy: string;
  describedBy?: string;
  role?: "dialog" | "alertdialog";
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Modal dialog, open for as long as it is rendered. The native element traps
 * focus and handles Escape. Focus starts on the child with `data-autofocus`.
 */
export default function Dialog({
  labelledBy,
  describedBy,
  role = "dialog",
  wide,
  onClose,
  children,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      role={role}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // Page shortcuts listen on window: keep typing in the dialog away from them.
      onKeyDown={(e) => e.nativeEvent.stopPropagation()}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className={clsx(
        "m-auto w-[calc(100%-40px)] animate-sk-rise rounded-sk-dialog bg-sk-dialog text-sk-ink backdrop:bg-sk-scrim",
        wide ? "max-w-[620px]" : "max-w-[440px]"
      )}
    >
      <div className={wide ? "p-6" : "p-7"}>{children}</div>
    </dialog>
  );
}
