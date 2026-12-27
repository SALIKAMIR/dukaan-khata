import BrandMark from "@/components/BrandMark";

export function SkeletonLine({ className = "" }: { className?: string }) {
  return <div className={`skeleton h-3.5 ${className}`} />;
}

/** Brand mark that redraws itself while the next page loads. */
export function SkeletonBrand() {
  return (
    <div className="flex items-center gap-3">
      <BrandMark size={44} loop />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-5 w-40" />
        <div className="skeleton h-3 w-24" />
      </div>
    </div>
  );
}

export function SkeletonTitle() {
  return <div className="skeleton h-7 w-44" />;
}

export function SkeletonStats({ count = 4 }: { count?: number }) {
  return (
    <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card p-4">
          <SkeletonLine className="w-20" />
          <div className="skeleton mt-3 h-7 w-24" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonList({ rows = 5 }: { rows?: number }) {
  return (
    <div className="card mt-4 divide-y divide-line overflow-hidden">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-4">
          <div className="skeleton h-10 w-10 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <SkeletonLine className="w-1/3" />
            <SkeletonLine className="h-3 w-1/4" />
          </div>
          <div className="skeleton h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonPage() {
  return (
    <div aria-hidden>
      <SkeletonBrand />
      <div className="mt-7" />
      <SkeletonStats />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SkeletonList rows={4} />
        <SkeletonList rows={4} />
      </div>
    </div>
  );
}
