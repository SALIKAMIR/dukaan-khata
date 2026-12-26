import { SkeletonList, SkeletonTitle } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div aria-hidden>
      <SkeletonTitle />
      <div className="skeleton mt-5 h-11 w-full rounded-lg" />
      <SkeletonList rows={6} />
    </div>
  );
}
