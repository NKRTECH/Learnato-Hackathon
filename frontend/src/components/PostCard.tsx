import { Link } from "react-router-dom";
import type { PostDto } from "../types";

interface PostCardProps {
  post: PostDto;
  onUpvote?: (postId: string) => void;
  isUpvoting?: boolean;
}

export const PostCard = ({ post, onUpvote, isUpvoting }: PostCardProps) => {
  return (
    <article className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 shadow">
      <header className="flex items-start justify-between gap-4">
        <div>
          <Link
            to={`/posts/${post.id}`}
            className="text-lg font-semibold text-primary-200 hover:text-primary-100"
          >
            {post.title}
          </Link>
          <p className="mt-1 text-sm text-slate-300">{post.content}</p>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-400">
            <span>Votes: {post.votes}</span>
            <span>Replies: {post.replies.length}</span>
            {post.answered && <span className="text-emerald-400">Answered</span>}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onUpvote?.(post.id)}
          disabled={isUpvoting}
          className="rounded-md border border-primary-500 px-3 py-1 text-sm font-medium text-primary-200 hover:bg-primary-500/10 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUpvoting ? "…" : "▲ Upvote"}
        </button>
      </header>
    </article>
  );
};
