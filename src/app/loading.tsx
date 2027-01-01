export default function RootLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page"
      className="mx-auto max-w-7xl px-6 py-12 space-y-6 animate-pulse"
    >
      <div className="h-5 w-28 rounded bg-[#EDE3D3]" />
      <div className="h-10 w-80 max-w-full rounded bg-[#EDE3D3]" />
      <div className="h-5 w-96 max-w-full rounded bg-[#EDE3D3]" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-44 rounded-[12px] border border-[#DDD0BC] bg-[#FFFBF5]" />
        ))}
      </div>
    </div>
  );
}
