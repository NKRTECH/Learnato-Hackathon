import type { FormEvent } from "react";
import { useState } from "react";

import { Alert } from "./Alert";
import { getErrorMessage } from "../lib/errors";

interface NewPostFormProps {
  onSubmit: (payload: { title: string; content: string; tags: string[] }) => Promise<void>;
  onClose: () => void;
}

export const NewPostForm = ({ onSubmit, onClose }: NewPostFormProps) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();
  const isSubmitDisabled =
    isSubmitting || trimmedTitle.length < 3 || trimmedContent.length < 5;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const nextTitle = title.trim();
    const nextContent = content.trim();

    if (nextTitle.length < 3) {
      setError("Title must be at least 3 characters long.");
      setIsSubmitting(false);
      return;
    }

    if (nextContent.length < 5) {
      setError("Content must be at least 5 characters long.");
      setIsSubmitting(false);
      return;
    }

    try {
      const tags = tagsInput
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

      await onSubmit({ title: nextTitle, content: nextContent, tags });
      setTitle("");
      setContent("");
      setTagsInput("");
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to create post"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-200">Title</label>
        <input
          type="text"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (error) {
              setError(null);
            }
          }}
          required
          minLength={3}
          className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-primary-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-200">Content</label>
        <textarea
          value={content}
          onChange={(event) => {
            setContent(event.target.value);
            if (error) {
              setError(null);
            }
          }}
          required
          minLength={5}
          rows={5}
          className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-primary-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-200">Tags (comma-separated)</label>
        <input
          type="text"
          value={tagsInput}
          onChange={(event) => setTagsInput(event.target.value)}
          className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-primary-500 focus:outline-none"
        />
      </div>

      {error && (
        <Alert
          variant="error"
          title="We hit a problem"
          description={error}
        />
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitDisabled}
          className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-60"
        >
          {isSubmitting ? "Posting..." : "Create Post"}
        </button>
      </div>
    </form>
  );
};
