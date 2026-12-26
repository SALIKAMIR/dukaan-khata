import { SkeletonList, SkeletonStats, SkeletonTitle } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div aria-hidden>
      <SkeletonTitle />
      <SkeletonStats count={2} />
      <div className="card mt-4 p-5">
        <div className="skeleton h-4 w-32" />
        <div className="skeleton mt-5 h-48 w-full" />
      </div>
      <SkeletonList rows={4} />
    </div>
  );
}
