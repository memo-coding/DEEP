export default function SelectItem({ users = [], label, onSelect, placeholder }) {
  const displayPlaceholder = placeholder || `اختر ${label}`;

  const handleChange = (e) => {
    const selectedId = e.target.value;
    onSelect(selectedId);
  };

  return (
    <div className="flex flex-col min-w-[200px]">
      <label className="text-sm text-gray-400 mb-1">{label}</label>
      <select
        className="bg-neutral-950 border border-neutral-800 p-0.5 rounded-md text-white"
        onChange={handleChange}
        defaultValue={displayPlaceholder}
      >
        <option value={displayPlaceholder} disabled selected>
          {displayPlaceholder}
        </option>
        {users.map((user) => (
          <option key={user._id} value={user._id}>
            {user.name || user.email || "بدون اسم"}
          </option>
        ))}
      </select>
    </div>
  );
}