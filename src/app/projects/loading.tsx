export default function ProjectsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading projects" className="flex flex-col">
      <div className="border-b border-[#DDD0BC] bg-[#EDE3D3] py-6 sm:py-8 lg:py-9">
        <div className="mx-auto max-w-7xl px-6 space-y-2 animate-pulse">
          <div className="h-3 w-20 rounded bg-[#DDD0BC]" />
          <div className="h-9 w-64 rounded bg-[#DDD0BC]" />
          <div className="h-4 w-96 max-w-full rounded bg-[#DDD0BC]" />
        </div>
      </div>
      <div className="section-first">
        <div className="mx-auto max-w-7xl px-6 space-y-6 animate-pulse">
          <div className="h-11 w-full rounded-[6px] border border-[#DDD0BC] bg-[#FFFBF5]" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="card-border p-6 space-y-4"
              >
                <div className="aspect-[4/3] w-full rounded-[8px] bg-[#EDE3D3]" />
                <div className="h-4 w-24 rounded bg-[#EDE3D3]" />
                <div className="h-6 w-3/4 rounded bg-[#EDE3D3]" />
                <div className="h-10 w-full rounded bg-[#EDE3D3]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
