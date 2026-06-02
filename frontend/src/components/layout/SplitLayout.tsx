'use client';

export function SplitLayout({
  left,
  right,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 h-[calc(100vh-64px)]">
      <div className="overflow-y-auto p-4 bg-gray-50 border-r border-gray-200">
        {left}
      </div>
      <div className="overflow-y-auto p-4 bg-gray-100 flex justify-center">
        {right}
      </div>
    </div>
  );
}
