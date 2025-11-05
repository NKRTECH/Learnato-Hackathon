import { Alert } from "./Alert";
import type { ReplyDto } from "../types";

interface ReplyListProps {
  replies: ReplyDto[];
}

export const ReplyList = ({ replies }: ReplyListProps) => {
  if (replies.length === 0) {
    return (
      <Alert
        variant="info"
        title="No replies yet"
        description="Be the first to share guidance or ask a follow-up question."
      />
    );
  }

  return (
    <ul className="space-y-3">
      {replies.map((reply) => (
        <li key={reply.id} className="rounded-md border border-slate-800 bg-slate-900/50 p-3">
          <p className="text-sm text-slate-200">{reply.content}</p>
          <p className="mt-2 text-xs text-slate-500">
            Posted by {reply.authorId} on {new Date(reply.createdAt).toLocaleString()}
          </p>
        </li>
      ))}
    </ul>
  );
};
