function Select({ options = [], onChange, placeholder = "اختر" }) {
  return (
    <select
      className="bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white w-full focus:outline-none focus:border-[#24ae7c]"
      onChange={onChange}
      defaultValue={placeholder}
    >
      <option value={placeholder} disabled selected>
        {placeholder}
      </option>
      {options.map((option, index) => (
        <option key={index} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

export default Select;