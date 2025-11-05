const shimmer = "animate-pulse bg-slate-800/60";

export const PostSkeleton = () => (
  <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4">
    <div className={`h-5 w-3/4 rounded ${shimmer}`} />
    <div className="mt-3 space-y-2">
      <div className={`h-4 w-full rounded ${shimmer}`} />
      <div className={`h-4 w-11/12 rounded ${shimmer}`} />
      <div className={`h-4 w-2/3 rounded ${shimmer}`} />
    </div>
    <div className="mt-4 flex gap-3">
      <div className={`h-4 w-20 rounded ${shimmer}`} />
      <div className={`h-4 w-24 rounded ${shimmer}`} />
    </div>
  </div>
);
