import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { NewPostForm } from "../components/NewPostForm";
import { PostCard } from "../components/PostCard";
import { forumApi } from "../lib/forum-api";
import { useForumSocket } from "../hooks/useForumSocket";
const SOCKET_EVENTS = {
    POST_NEW: "post:new",
    POST_UPDATED: "post:updated"
};
export const PostListPage = () => {
    const queryClient = useQueryClient();
    const [showComposer, setShowComposer] = useState(false);
    const [sort, setSort] = useState("recent");
    const [search, setSearch] = useState("");
    const { data: posts = [], isLoading, isFetching } = useQuery({
        queryKey: ["posts", { sort, search }],
        queryFn: () => forumApi.listPosts({ sort, q: search }),
        staleTime: 10_000
    });
    const refreshPosts = useCallback(() => {
        queryClient.invalidateQueries({ queryKey: ["posts"] }).catch(() => undefined);
    }, [queryClient]);
    useForumSocket(SOCKET_EVENTS.POST_NEW, refreshPosts);
    useForumSocket(SOCKET_EVENTS.POST_UPDATED, refreshPosts);
    const handleCreatePost = async (payload) => {
        await forumApi.createPost(payload);
        refreshPosts();
    };
    const handleUpvote = async (postId) => {
        await forumApi.upvote(postId);
        refreshPosts();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("section", { className: "flex flex-col gap-4 rounded-lg border border-slate-800 bg-slate-900/60 p-4 md:flex-row md:items-center md:justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold text-white", children: "Discussion Board" }), _jsx("p", { className: "text-sm text-slate-300", children: "Share questions, insights, or answer classmates in real time." })] }), _jsx("button", { type: "button", onClick: () => setShowComposer((value) => !value), className: "rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500", children: showComposer ? "Close" : "New Post" })] }), showComposer && (_jsx("section", { className: "rounded-lg border border-slate-800 bg-slate-900/60 p-4", children: _jsx(NewPostForm, { onSubmit: handleCreatePost, onClose: () => setShowComposer(false) }) })), _jsxs("section", { className: "flex flex-col gap-3 rounded-lg border border-slate-800 bg-slate-900/60 p-4 md:flex-row md:items-center md:justify-between", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("label", { htmlFor: "sort", className: "text-sm text-slate-300", children: "Sort by" }), _jsxs("select", { id: "sort", value: sort, onChange: (event) => setSort(event.target.value), className: "rounded-md border border-slate-700 bg-slate-900 px-3 py-1 text-sm text-slate-100", children: [_jsx("option", { value: "recent", children: "Most Recent" }), _jsx("option", { value: "votes", children: "Top Votes" })] })] }), _jsx("input", { type: "search", value: search, onChange: (event) => setSearch(event.target.value), placeholder: "Search posts...", className: "rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-primary-500 focus:outline-none" })] }), _jsxs("section", { className: "space-y-4", children: [(isLoading || isFetching) && _jsx("p", { className: "text-sm text-slate-400", children: "Loading posts..." }), posts.length === 0 && !isLoading && _jsx("p", { className: "text-sm text-slate-400", children: "No posts yet. Start the conversation!" }), posts.map((post) => (_jsx(PostCard, { post: post, onUpvote: handleUpvote }, post.id)))] })] }));
};
