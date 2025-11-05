import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
export const NewPostForm = ({ onSubmit, onClose }) => {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [tagsInput, setTagsInput] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsSubmitting(true);
        setError(null);
        try {
            const tags = tagsInput
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean);
            await onSubmit({ title, content, tags });
            setTitle("");
            setContent("");
            setTagsInput("");
            onClose();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create post");
        }
        finally {
            setIsSubmitting(false);
        }
    };
    return (_jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-200", children: "Title" }), _jsx("input", { type: "text", value: title, onChange: (event) => setTitle(event.target.value), required: true, className: "mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-primary-500 focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-200", children: "Content" }), _jsx("textarea", { value: content, onChange: (event) => setContent(event.target.value), required: true, rows: 5, className: "mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-primary-500 focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-200", children: "Tags (comma-separated)" }), _jsx("input", { type: "text", value: tagsInput, onChange: (event) => setTagsInput(event.target.value), className: "mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-primary-500 focus:outline-none" })] }), error && _jsx("p", { className: "text-sm text-red-400", children: error }), _jsxs("div", { className: "flex justify-end gap-3", children: [_jsx("button", { type: "button", onClick: onClose, className: "rounded-md border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800", children: "Cancel" }), _jsx("button", { type: "submit", disabled: isSubmitting, className: "rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-60", children: isSubmitting ? "Posting..." : "Create Post" })] })] }));
};
