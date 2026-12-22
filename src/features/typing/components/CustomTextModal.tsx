import { useState } from "react";
import { Button } from "@/components/sk/Button";
import Dialog from "@/components/sk/Dialog";

interface Props {
  initial: string;
  onSave: (text: string) => void;
  onClose: () => void;
}

export default function CustomTextModal({ initial, onSave, onClose }: Props) {
  const [text, setText] = useState(initial);
  const cleaned = text.replace(/\s+/g, " ").trim();

  const save = () => {
    if (cleaned) onSave(cleaned);
  };

  return (
    <Dialog labelledBy="custom-text-title" wide onClose={onClose}>
      <div className="flex flex-col gap-3.5">
        <label id="custom-text-title" htmlFor="custom-text" className="text-sk-brand font-semibold">
          Type your own text
        </label>
        <textarea
          id="custom-text"
          data-autofocus
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) save();
          }}
          spellCheck={false}
          placeholder="Paste or write the text you want to practice"
          className="w-full resize-y rounded-sk-cap border-2 border-sk-ink-muted bg-sk-field p-3.5 placeholder:text-sk-ink-muted"
        />
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-sk-size-button rounded-sk-cap px-[18px] text-sk-ui"
          >
            Cancel
          </button>
          <Button variant="accent" onClick={save} disabled={!cleaned}>
            Save and start
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
