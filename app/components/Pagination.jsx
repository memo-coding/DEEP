function Pagination({ currentPage, totalPages, onPageChange, itemsPerPage, onItemsPerPageChange, totalItems }) {
  const startIndex = (currentPage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex flex-col items-center gap-4 mt-6">
      {/* Items per page selector */}
      <div className="flex items-center gap-2">
        <span className="text-gray-400">Show:</span>
        <select
          value={itemsPerPage}
          onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
          className="bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white"
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
        <span className="text-gray-400">per page</span>
      </div>

      {/* Pagination arrows */}
      <div className="flex items-center gap-4">
        {/* Previous arrow */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-4 py-2 rounded bg-neutral-800 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-700 transition flex items-center gap-2"
        >
          <span>←</span>
          <span>Previous</span>
        </button>

        {/* Page info */}
        <div className="text-gray-400">
          <span className="font-semibold text-white">{startIndex}-{endIndex}</span> of <span className="font-semibold text-white">{totalItems}</span>
        </div>

        {/* Next arrow */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-4 py-2 rounded bg-neutral-800 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-700 transition flex items-center gap-2"
        >
          <span>Next</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}

export default Pagination