export function Surface({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={`w-full border-2 border-tinta bg-content1 p-4 shadow-duro sm:p-6 ${className}`}>{children}</div>
  );
}
