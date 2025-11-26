import Select from "../Select";

function FormItem({
  label,
  type,
  placeholder,
  name,
  value,
  error,
  onChange,
  onPaste,
  onCopy,
  selectValue,
}) {
  return (
    <div className="flex flex-col mb-4">
      <label className="mb-1">{label}</label>
      {type == "select" ? (
        <Select value={selectValue} name={name} onChange={onChange} />
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          placeholder={placeholder}
          onChange={onChange}
          onPaste={onPaste}
          onCopy={onCopy}
          className="bg-neutral-950 border p-1.5 rounded-md text-white"
        />
      )}
      {error && <p className="text-red-500 mt-1">{error}</p>}
    </div>
  );
}

export default FormItem;