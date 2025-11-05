import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ReplyComposer } from "../components/ReplyComposer";
import { ReplyList } from "../components/ReplyList";
import { forumApi } from "../lib/forum-api";
import { useForumSocket } from "../hooks/useForumSocket";
const SOCKET_EVENTS = {
    POST_UPDATED: "post:updated",
    REPLY_NEW: "reply:new"
};
export const PostDetailPage = () => {
    const { postId } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const queryKey = useMemo(() => ["post", postId], [postId]);
    const { data: post, isLoading, error } = useQuery({
        queryKey,
        queryFn: () => (postId ? forumApi.getPost(postId) : Promise.reject(new Error("Missing post"))),
        enabled: Boolean(postId)
    });
    const invalidate = () => {
        queryClient.invalidateQueries({ queryKey }).catch(() => undefined);
        queryClient.invalidateQueries({ queryKey: ["posts"] }).catch(() => undefined);
    };
    useForumSocket(SOCKET_EVENTS.POST_UPDATED, invalidate, postId);
    useForumSocket(SOCKET_EVENTS.REPLY_NEW, invalidate, postId);
    const replyMutation = useMutation({
        mutationFn: (payload) => forumApi.addReply(postId, payload),
        onSuccess: invalidate
    });
    const upvoteMutation = useMutation({
        mutationFn: () => forumApi.upvote(postId),
        onSuccess: invalidate
    });
    const markAnsweredMutation = useMutation({
        mutationFn: (answered) => forumApi.markAnswered(postId, answered),
        onSuccess: invalidate
    });
    if (!postId) {
        return null;
    }
    if (isLoading) {
        return _jsx("p", { className: "text-sm text-slate-400", children: "Loading post..." });
    }
    if (error || !post) {
        return (_jsxs("div", { className: "space-y-4", children: [_jsx("p", { className: "text-sm text-red-400", children: "Failed to load the post." }), _jsx("button", { type: "button", onClick: () => navigate(-1), className: "rounded-md border border-slate-700 px-3 py-1 text-sm text-slate-200 hover:bg-slate-800", children: "Go Back" })] }));
    }
    return (_jsxs("div", { className: "space-y-6", children: [_jsx("article", { className: "rounded-lg border border-slate-800 bg-slate-900/60 p-5", children: _jsxs("div", { className: "flex flex-col gap-4 md:flex-row md:items-start md:justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold text-white", children: post.title }), _jsx("p", { className: "mt-3 text-sm text-slate-200", children: post.content }), _jsxs("div", { className: "mt-4 flex flex-wrap gap-3 text-xs text-slate-400", children: [_jsxs("span", { children: ["Votes: ", post.votes] }), _jsxs("span", { children: ["Replies: ", post.replies.length] }), _jsxs("span", { children: ["Author: ", post.authorId] }), _jsxs("span", { children: ["Created: ", new Date(post.createdAt).toLocaleString()] })] }), post.tags.length > 0 && (_jsx("div", { className: "mt-4 flex flex-wrap gap-2 text-xs", children: post.tags.map((tag) => (_jsxs("span", { className: "rounded-full bg-slate-800 px-3 py-1 text-primary-200", children: ["#", tag] }, tag))) }))] }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx("button", { type: "button", onClick: () => upvoteMutation.mutate(), className: "rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-60", disabled: upvoteMutation.isPending, children: upvoteMutation.isPending ? "Voting..." : "▲ Upvote" }), _jsx("button", { type: "button", onClick: () => markAnsweredMutation.mutate(!post.answered), className: "rounded-md border border-emerald-400 px-4 py-2 text-sm font-medium text-emerald-300 hover:bg-emerald-500/10 disabled:opacity-60", disabled: markAnsweredMutation.isPending, children: post.answered ? "Mark Unanswered" : "Mark as Answered" })] })] }) }), _jsxs("section", { className: "space-y-4 rounded-lg border border-slate-800 bg-slate-900/60 p-5", children: [_jsx("h2", { className: "text-lg font-semibold text-white", children: "Replies" }), _jsx(ReplyList, { replies: post.replies })] }), _jsxs("section", { className: "rounded-lg border border-slate-800 bg-slate-900/60 p-5", children: [_jsx("h2", { className: "text-lg font-semibold text-white", children: "Add Reply" }), _jsx(ReplyComposer, { onSubmit: (payload) => replyMutation.mutateAsync(payload) })] })] }));
};
