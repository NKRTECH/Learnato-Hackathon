import type { FormEvent } from "react";
import { useState } from "react";

import { Alert } from "./Alert";
import { getErrorMessage } from "../lib/errors";

interface ReplyComposerProps {
  onSubmit: (payload: { content: string }) => Promise<void>;
}

export const ReplyComposer = ({ onSubmit }: ReplyComposerProps) => {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedContent = content.trim();
  const isSubmitDisabled = isSubmitting || trimmedContent.length < 3;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const nextContent = content.trim();

    if (nextContent.length < 3) {
      setError("Reply must be at least 3 characters long.");
      setIsSubmitting(false);
      return;
    }

    try {
      await onSubmit({ content: nextContent });
      setContent("");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to add reply"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        value={content}
        onChange={(event) => {
          setContent(event.target.value);
          if (error) {
            setError(null);
          }
        }}
        required
        minLength={3}
        rows={3}
        placeholder="Share your insight..."
        className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-primary-500 focus:outline-none"
      />

      {error && (
        <Alert
          variant="error"
          title="We hit a problem"
          description={error}
        />
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitDisabled}
          className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-60"
        >
          {isSubmitting ? "Posting..." : "Add Reply"}
        </button>
      </div>
    </form>
  );
};
