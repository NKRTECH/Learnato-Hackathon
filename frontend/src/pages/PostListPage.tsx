import { useState, useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Alert } from "../components/Alert";
import { DismissibleAlert } from "../components/DismissibleAlert";
import { NewPostForm } from "../components/NewPostForm";
import { PostCard } from "../components/PostCard";
import { PostSkeleton } from "../components/PostSkeleton";
import { useForumSocket } from "../hooks/useForumSocket";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { forumApi } from "../lib/forum-api";
import { getErrorMessage } from "../lib/errors";
import type { PostDto } from "../types";

const SOCKET_EVENTS = {
  POST_NEW: "post:new",
  POST_UPDATED: "post:updated"
} as const;

export const PostListPage = () => {
  const queryClient = useQueryClient();
  const [showComposer, setShowComposer] = useState(false);
  const [sort, setSort] = useState<string>("recent");
  const [searchInput, setSearchInput] = useState("");
  const [feedback, setFeedback] = useState<
    { type: "success" | "error"; title?: string; message: string }
  | null
  >(null);

  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const trimmedSearch = searchInput.trim();

  const queryKey = useMemo(
    () => ["posts", { sort, search: debouncedSearch }],
    [sort, debouncedSearch]
  );

  const {
    data: posts = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch
  } = useQuery({
    queryKey,
    queryFn: () => forumApi.listPosts({ sort, q: debouncedSearch }),
    staleTime: 10_000,
    retry: 1
  });

  const refreshPosts = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["posts"] }).catch(() => undefined);
  }, [queryClient]);

  useForumSocket(SOCKET_EVENTS.POST_NEW, refreshPosts);
  useForumSocket(SOCKET_EVENTS.POST_UPDATED, refreshPosts);

  const createPostMutation = useMutation({
    mutationFn: forumApi.createPost,
    onSuccess: () => {
      setFeedback({ type: "success", title: "Success", message: "Post published successfully." });
      refreshPosts();
    },
    onError: (err) => {
      setFeedback({
        type: "error",
        title: "Heads up",
        message: getErrorMessage(err, "Failed to create post.")
      });
    }
  });

  const upvoteMutation = useMutation({
    mutationFn: forumApi.upvote,
    onSuccess: () => {
      refreshPosts();
    },
    onError: (err) => {
      setFeedback({
        type: "error",
        title: "Heads up",
        message: getErrorMessage(err, "Unable to upvote.")
      });
    }
  });

  const handleCreatePost = async (payload: { title: string; content: string; tags: string[] }) => {
    try {
      await createPostMutation.mutateAsync(payload);
      setShowComposer(false);
    } catch (err) {
      setFeedback({
        type: "error",
        title: "Heads up",
        message: getErrorMessage(err, "Failed to create post.")
      });
      throw err;
    }
  };

  const handleUpvote = async (postId: string) => {
    try {
      await upvoteMutation.mutateAsync(postId);
    } catch (err) {
      setFeedback({
        type: "error",
        title: "Heads up",
        message: getErrorMessage(err, "Unable to upvote.")
      });
    }
  };

  const upvotePendingId = upvoteMutation.isPending ? (upvoteMutation.variables as string) : null;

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
      <section className="flex flex-col gap-4 rounded-lg border border-slate-800 bg-slate-900/60 p-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Discussion Board</h1>
          <p className="text-sm text-slate-300">Share questions, insights, or answer classmates in real time.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowComposer((value) => !value)}
          className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500"
        >
          {showComposer ? "Close" : "New Post"}
        </button>
      </section>

      {showComposer && (
        <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
          <NewPostForm onSubmit={handleCreatePost} onClose={() => setShowComposer(false)} />
        </section>
      )}

      <section className="flex flex-col gap-3 rounded-lg border border-slate-800 bg-slate-900/60 p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="text-sm text-slate-300">
            Sort by
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1 text-sm text-slate-100"
          >
            <option value="recent">Most Recent</option>
            <option value="votes">Top Votes</option>
          </select>
        </div>

        <input
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search posts..."
          className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-primary-500 focus:outline-none"
        />
      </section>

      <section className="space-y-4">
        {isError && (
          <Alert
            variant="error"
            title="Could not load posts"
            description={getErrorMessage(error, "Please try again in a moment.")}
            action={
              <button
                type="button"
                onClick={() => refetch()}
                className="self-start rounded border border-white/20 px-3 py-1 text-xs text-white/80 hover:bg-white/10"
              >
                Retry
              </button>
            }
          />
        )}

        {(isLoading || isFetching) && !isError && (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <PostSkeleton key={index} />
            ))}
          </div>
        )}

        {posts.length === 0 && !isLoading && !isError && (
          <Alert
            variant="info"
            title={trimmedSearch ? `No matches for "${trimmedSearch}"` : "No posts yet"}
            description={
              trimmedSearch
                ? "Try a different keyword or clear the search to see all posts."
                : "Start the conversation by sharing a question or insight."
            }
            action={
              <button
                type="button"
                onClick={() => {
                  if (trimmedSearch) {
                    setSearchInput("");
                    return;
                  }
                  setShowComposer(true);
                }}
                className="self-start rounded border border-white/20 px-3 py-1 text-xs text-white/80 hover:bg-white/10"
              >
                {trimmedSearch ? "Clear search" : "New Post"}
              </button>
            }
          />
        )}

        {posts.map((post: PostDto) => (
          <PostCard
            key={post.id}
            post={post}
            onUpvote={handleUpvote}
            isUpvoting={upvotePendingId === post.id}
          />
        ))}
      </section>
    </div>
  );
};
