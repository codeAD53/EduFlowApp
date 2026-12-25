const DashboardSkeleton = () => {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="bg-gray-900 border border-gray-800 rounded-2xl p-5"
          >
            <div className="h-4 w-24 bg-gray-800 rounded mb-4" />
            <div className="h-8 w-12 bg-gray-800 rounded mb-3" />
            <div className="h-3 w-28 bg-gray-800 rounded" />
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="h-12 bg-gray-900 border border-gray-800 rounded-xl" />

      {/* Roadmap Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="bg-gray-900 border border-gray-800 rounded-2xl p-6"
          >
            <div className="h-6 w-20 bg-gray-800 rounded-full mb-4" />

            <div className="h-6 w-3/4 bg-gray-800 rounded mb-3" />

            <div className="h-4 w-full bg-gray-800 rounded mb-2" />
            <div className="h-4 w-2/3 bg-gray-800 rounded mb-6" />

            <div className="border-t border-gray-800 pt-4">
              <div className="h-3 w-24 bg-gray-800 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardSkeleton;