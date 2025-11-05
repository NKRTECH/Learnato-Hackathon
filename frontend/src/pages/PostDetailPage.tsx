import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Alert } from "../components/Alert";
import { DismissibleAlert } from "../components/DismissibleAlert";
import { PostSkeleton } from "../components/PostSkeleton";
import { ReplyComposer } from "../components/ReplyComposer";
import { ReplyList } from "../components/ReplyList";
import { forumApi } from "../lib/forum-api";
import { useForumSocket } from "../hooks/useForumSocket";
import { getErrorMessage } from "../lib/errors";

const SOCKET_EVENTS = {
  POST_UPDATED: "post:updated",
  REPLY_NEW: "reply:new"
} as const;

export const PostDetailPage = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState<
    { type: "success" | "error"; title?: string; message: string }
  | null
  >(null);

  const queryKey = useMemo(() => ["post", postId], [postId]);

  const {
    data: post,
    isLoading,
    error
  } = useQuery({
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
    mutationFn: (payload: { content: string }) => forumApi.addReply(postId as string, payload),
    onSuccess: () => {
      invalidate();
      setFeedback({
        type: "success",
        title: "Success",
        message: "Reply posted successfully."
      });
    }
  });

  const upvoteMutation = useMutation({
    mutationFn: () => forumApi.upvote(postId as string),
    onSuccess: () => {
      invalidate();
      setFeedback({ type: "success", title: "Success", message: "Vote recorded." });
    },
    onError: (error) => {
      setFeedback({
        type: "error",
        title: "Heads up",
        message: getErrorMessage(error, "Unable to register vote.")
      });
    }
  });

  const markAnsweredMutation = useMutation({
    mutationFn: (answered: boolean) => forumApi.markAnswered(postId as string, answered),
    onSuccess: (_, answered) => {
      invalidate();
      setFeedback({
        type: "success",
        title: "Success",
        message: answered ? "Marked as answered." : "Marked as unanswered."
      });
    },
    onError: (error) => {
      setFeedback({
        type: "error",
        title: "Heads up",
        message: getErrorMessage(error, "Unable to update status.")
      });
    }
  });

  if (!postId) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PostSkeleton />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="space-y-4">
        <Alert
          variant="error"
          title="Post unavailable"
          description="We couldn't load this post. Please try again or return to the previous page."
        />
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-md border border-slate-700 px-3 py-1 text-sm text-slate-200 hover:bg-slate-800"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <DismissibleAlert
          variant={feedback.type === "success" ? "success" : "error"}
          title={feedback.title}
          description={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {post.answered ? (
        <Alert
          variant="success"
          title="Marked as answered"
          description="Learners can still add replies, and you can mark it as unanswered if needed."
        />
      ) : (
        <Alert
          variant="info"
          title="Awaiting resolution"
          description="Keep the discussion going with helpful replies, then mark it as answered when the issue is resolved."
        />
      )}

      <article className="rounded-lg border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white">{post.title}</h1>
            <p className="mt-3 text-sm text-slate-200">{post.content}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-400">
              <span>Votes: {post.votes}</span>
              <span>Replies: {post.replies.length}</span>
              <span>Author: {post.authorId}</span>
              <span>Created: {new Date(post.createdAt).toLocaleString()}</span>
            </div>
            {post.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                {post.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-slate-800 px-3 py-1 text-primary-200">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => upvoteMutation.mutate()}
              className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-60"
              disabled={upvoteMutation.isPending}
            >
              {upvoteMutation.isPending ? "Voting..." : "▲ Upvote"}
            </button>
            <button
              type="button"
              onClick={() => markAnsweredMutation.mutate(!post.answered)}
              className="rounded-md border border-emerald-400 px-4 py-2 text-sm font-medium text-emerald-300 hover:bg-emerald-500/10 disabled:opacity-60"
              disabled={markAnsweredMutation.isPending}
            >
              {post.answered ? "Mark Unanswered" : "Mark as Answered"}
            </button>
          </div>
        </div>
      </article>

      <section className="space-y-4 rounded-lg border border-slate-800 bg-slate-900/60 p-5">
        <h2 className="text-lg font-semibold text-white">Replies</h2>
        <ReplyList replies={post.replies} />
      </section>

      <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-5">
        <h2 className="text-lg font-semibold text-white">Add Reply</h2>
        <ReplyComposer onSubmit={(payload) => replyMutation.mutateAsync(payload)} />
      </section>
    </div>
  );
};
