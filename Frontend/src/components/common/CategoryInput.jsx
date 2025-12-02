import { useState } from "react";

const CategoryInput = ({ categories, newProduct, setNewProduct }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredCategories, setFilteredCategories] = useState(categories);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setNewProduct({ ...newProduct, category: value });

    const filtered = categories.filter((cat) =>
      cat.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredCategories(filtered);
    setShowDropdown(true);
  };

  const handleSelect = (value) => {
    setNewProduct({ ...newProduct, category: value });
    setShowDropdown(false);
  };

  return (
    <div className="relative">
      <input
        type="text"
        className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Select or type a category"
        value={newProduct.category}
        onChange={handleInputChange}
        onFocus={() => setShowDropdown(true)}
        onBlur={() => setTimeout(() => setShowDropdown(false), 100)} // small delay to allow click
        required
      />
      {showDropdown && filteredCategories.length > 0 && (
        <ul className="absolute z-10 w-full bg-gray-800 text-white rounded-lg mt-1 max-h-48 overflow-y-auto shadow-lg">
          {filteredCategories.map((cat, index) => (
            <li
              key={index}
              className="px-4 py-2 hover:bg-blue-500 hover:text-white cursor-pointer"
              onClick={() => handleSelect(cat)}
            >
              {cat}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
