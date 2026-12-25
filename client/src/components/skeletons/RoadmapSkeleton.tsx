const RoadmapSkeleton = () => {
  return (
    <div className="animate-pulse">
      {/* Progress Card */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8">
        <div className="h-6 w-40 bg-gray-800 rounded mb-4" />

        <div className="h-3 w-full bg-gray-800 rounded mb-4" />

        <div className="flex justify-between">
          <div className="h-4 w-24 bg-gray-800 rounded" />
          <div className="h-4 w-16 bg-gray-800 rounded" />
        </div>
      </div>

      {/* Weeks */}
      {[1, 2].map((week) => (
        <div key={week} className="mb-8">
          <div className="h-6 w-24 bg-gray-800 rounded mb-4" />

          <div className="space-y-3">
            {[1, 2, 3].map((topic) => (
              <div
                key={topic}
                className="bg-gray-900 border border-gray-800 rounded-xl p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="h-5 w-5 rounded-full bg-gray-800" />

                  <div className="flex-1">
                    <div className="h-4 w-2/3 bg-gray-800 rounded" />
                  </div>

                  <div className="h-6 w-16 bg-gray-800 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default RoadmapSkeleton;