export default function WorkshopsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading workshops" className="flex flex-col">
      <div className="border-b border-[#DDD0BC] bg-[#EDE3D3] py-6 sm:py-8 lg:py-9">
        <div className="mx-auto max-w-7xl px-6 space-y-2 animate-pulse">
          <div className="h-3 w-24 rounded bg-[#DDD0BC]" />
          <div className="h-9 w-72 max-w-full rounded bg-[#DDD0BC]" />
          <div className="h-4 w-96 max-w-full rounded bg-[#DDD0BC]" />
        </div>
      </div>
      <div className="section-first">
        <div className="mx-auto max-w-7xl px-6 space-y-6 animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-32 rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5]" />
            ))}
          </div>
          <div className="h-96 rounded-[12px] border border-[#DDD0BC] bg-[#FFFBF5]" />
        </div>
      </div>
    </div>
  );
}
