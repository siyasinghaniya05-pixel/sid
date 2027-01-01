export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading admin panel" className="min-h-screen bg-[#F7F1E8]">
      <div className="h-16 bg-[#2B1A12]" />
      <div className="mx-auto max-w-7xl px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
        <div className="lg:col-span-3 space-y-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-11 rounded-[6px] bg-[#EDE3D3]" />
          ))}
        </div>
        <div className="lg:col-span-9 h-[480px] rounded-[12px] border border-[#DDD0BC] bg-[#FFFBF5]" />
      </div>
    </div>
  );
}
