import { SkeletonList, SkeletonStats } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div aria-hidden>
      <div className="skeleton h-4 w-24" />
      <div className="card mt-4 p-5">
        <div className="flex items-center gap-4">
          <div className="skeleton h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <div className="skeleton h-5 w-40" />
            <div className="skeleton h-3.5 w-28" />
          </div>
        </div>
        <div className="mt-5 flex gap-2">
          <div className="skeleton h-8 w-40 rounded-lg" />
          <div className="skeleton h-8 w-24 rounded-lg" />
          <div className="skeleton h-8 w-20 rounded-lg" />
        </div>
      </div>
      <SkeletonStats count={3} />
      <div className="mt-4 grid gap-4 lg:grid-cols-[360px_1fr]">
        <div className="card p-5">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton mt-4 h-10 w-full" />
          <div className="skeleton mt-3 h-11 w-full" />
          <div className="skeleton mt-3 h-11 w-full" />
          <div className="skeleton mt-4 h-10 w-full" />
        </div>
        <SkeletonList rows={4} />
      </div>
    </div>
  );
}
