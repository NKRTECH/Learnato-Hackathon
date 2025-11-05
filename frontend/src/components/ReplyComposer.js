import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
export const ReplyComposer = ({ onSubmit }) => {
    const [content, setContent] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsSubmitting(true);
        setError(null);
        try {
            await onSubmit({ content });
            setContent("");
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to add reply");
        }
        finally {
            setIsSubmitting(false);
        }
    };
    return (_jsxs("form", { onSubmit: handleSubmit, className: "space-y-3", children: [_jsx("textarea", { value: content, onChange: (event) => setContent(event.target.value), required: true, rows: 3, placeholder: "Share your insight...", className: "w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-primary-500 focus:outline-none" }), error && _jsx("p", { className: "text-sm text-red-400", children: error }), _jsx("div", { className: "flex justify-end", children: _jsx("button", { type: "submit", disabled: isSubmitting, className: "rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-60", children: isSubmitting ? "Posting..." : "Add Reply" }) })] }));
};
