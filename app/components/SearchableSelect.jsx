import { useState } from "react";

function SearchableSelect({ options, value, onChange, placeholder }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredOptions = options.filter((option) =>
    option.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (option) => {
    onChange(option);
    setIsOpen(false);
    setSearchTerm("");
  };

  return (
    <div>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white w-40 cursor-pointer"
      >
        {value || placeholder}
      </div>

      {isOpen && (
        <div className="absolute z-10 w-40 mt-1 bg-neutral-950 border border-neutral-800 rounded-md max-h-60 overflow-y-auto">
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-2 bg-neutral-900 border-b border-neutral-800 text-white outline-none"
            onClick={(e) => e.stopPropagation()}
          />
          <div
            onClick={() => handleSelect("")}
            className="p-2 hover:bg-neutral-800 cursor-pointer text-gray-400"
          >
            All
          </div>
          {filteredOptions.map((option, index) => (
            <div
              key={index}
              onClick={() => handleSelect(option)}
              className="p-2 hover:bg-neutral-800 cursor-pointer text-white"
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchableSelect;
