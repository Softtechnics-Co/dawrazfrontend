export default function AdminLoading() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <img
        src="/logo.png"
        alt="Loading..."
        className="w-16 h-16 animate-pulse opacity-60"
      />
    </div>
  )
}