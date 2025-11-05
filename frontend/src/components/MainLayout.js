import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useLocation } from "react-router-dom";
export const MainLayout = ({ children }) => {
    const location = useLocation();
    return (_jsxs("div", { className: "min-h-screen bg-slate-950 text-slate-50", children: [_jsx("header", { className: "border-b border-slate-800 bg-slate-900/80 backdrop-blur", children: _jsxs("div", { className: "mx-auto flex max-w-5xl items-center justify-between px-4 py-4", children: [_jsx(Link, { to: "/", className: "text-lg font-semibold text-primary-400", children: "Learnato Discussion Forum" }), _jsx("nav", { className: "flex items-center gap-4 text-sm text-slate-300", children: _jsx(Link, { to: "/", className: location.pathname === "/" ? "text-white" : "hover:text-white", children: "Posts" }) })] }) }), _jsx("main", { className: "mx-auto max-w-5xl px-4 py-8", children: children })] }));
};
