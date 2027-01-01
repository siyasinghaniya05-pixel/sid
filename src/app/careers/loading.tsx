export default function CareersLoading() {
  return (
    <div aria-busy="true" aria-label="Loading careers" className="flex flex-col">
      <div className="border-b border-[#DDD0BC] bg-[#EDE3D3] py-6 sm:py-8 lg:py-9">
        <div className="mx-auto max-w-7xl px-6 space-y-2 animate-pulse">
          <div className="h-3 w-20 rounded bg-[#DDD0BC]" />
          <div className="h-9 w-48 rounded bg-[#DDD0BC]" />
          <div className="h-4 w-80 max-w-full rounded bg-[#DDD0BC]" />
        </div>
      </div>
      <div className="section-first">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card-border p-6 h-48 space-y-3">
              <div className="h-5 w-24 rounded bg-[#EDE3D3]" />
              <div className="h-6 w-3/4 rounded bg-[#EDE3D3]" />
              <div className="h-4 w-1/2 rounded bg-[#EDE3D3]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
