import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const ReplyList = ({ replies }) => {
    if (replies.length === 0) {
        return _jsx("p", { className: "text-sm text-slate-400", children: "No replies yet. Be the first to respond." });
    }
    return (_jsx("ul", { className: "space-y-3", children: replies.map((reply) => (_jsxs("li", { className: "rounded-md border border-slate-800 bg-slate-900/50 p-3", children: [_jsx("p", { className: "text-sm text-slate-200", children: reply.content }), _jsxs("p", { className: "mt-2 text-xs text-slate-500", children: ["Posted by ", reply.authorId, " on ", new Date(reply.createdAt).toLocaleString()] })] }, reply.id))) }));
};
