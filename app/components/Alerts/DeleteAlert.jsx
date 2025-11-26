function DeleteAlert({ onDelete, onCancel, loading }) {
  return (
    <div className="fixed top-0 left-0 h-screen w-full flex justify-center items-center bg-black bg-opacity-50 z-50">
      <div className="bg-black rounded-md border-1 border-neutral-800 w-1/4 p-6">
        <div className="text-center mb-4">
          <div className="text-red-500 text-5xl mb-2">⚠️</div>
          <p className="text-lg font-semibold">Are You Sure To Delete?</p>
          <p className="text-sm text-gray-400 mt-2">This action cannot be undone</p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            className="bg-red-500 pt-2 pb-2 pr-8 pl-8 rounded cursor-pointer text-white hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={onDelete}
            disabled={loading}
          >
            {loading ? 'Deleting...' : 'Delete'}
          </button>
          <button
            type="button"
            className="bg-[#24ae7c] pt-2 pb-2 pr-8 pl-8 rounded cursor-pointer text-white hover:bg-[#1e9768] transition disabled:opacity-50"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteAlert;