'use client';

export function SplitLayout({
  left,
  right,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 min-h-0">
      {/* Left: editor panel */}
      <div className="overflow-y-auto h-[calc(100vh-64px)] p-4 bg-gray-50 border-r border-gray-200">
        {left}
      </div>
      {/* Right: preview panel */}
      <div className="overflow-y-auto h-[calc(100vh-64px)] p-4 bg-gray-100 flex flex-col items-center">
        {right}
      </div>
    </div>
  );
}
