export default function Loading() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#FFFDF0]/80 backdrop-blur-sm z-50">
      <img
        src="/logo.png"
        alt="Loading..."
        className="w-20 h-20 animate-pulse opacity-70"
      />
    </div>
  )
}