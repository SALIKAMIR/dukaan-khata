import { SkeletonTitle } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div aria-hidden className="mx-auto max-w-xl">
      <SkeletonTitle />
      <div className="card mt-5 space-y-5 p-6">
        <div>
          <div className="skeleton h-3.5 w-20" />
          <div className="skeleton mt-2 h-11 w-full" />
        </div>
        <div>
          <div className="skeleton h-3.5 w-32" />
          <div className="skeleton mt-2 h-11 w-full" />
        </div>
        <div>
          <div className="skeleton h-3.5 w-44" />
          <div className="skeleton mt-2 h-28 w-full" />
        </div>
        <div className="skeleton h-10 w-32 rounded-lg" />
      </div>
    </div>
  );
}
