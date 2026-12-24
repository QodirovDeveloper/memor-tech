"use client";

import { useRef, type ReactNode } from "react";
import { buttonClass } from "@/components/ui/Button";

interface Props {
  /** The button that asks */
  children: ReactNode;
  className?: string;
  label?: string;
  title: string;
  text: string;
  /** What the second button does, in one word */
  action: string;
  onYes: () => void;
}

/** A button for what cannot be undone: it asks first. */
export function Confirm({ children, className, label, title, text, action, onYes }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <button type="button" aria-label={label} className={className} onClick={() => dialog.current?.showModal()}>
        {children}
      </button>
      <dialog ref={dialog} data-ground="paper" aria-label={title} className="dialog" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="p-6 md:p-8">
          <p className="type-title">{title}</p>
          <p className="mt-2 text-slate">{text}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" autoFocus onClick={close} className={buttonClass("solid", "", "sm")}>
              Bekor qilish
            </button>
            <button
              type="button"
              onClick={() => {
                close();
                onYes();
              }}
              className={buttonClass("line", "text-alarm", "sm")}
            >
              {action}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
