import React, { useState } from "react";

const EditableField = ({ label, value, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const handleToggle = () => {
    if (isEditing) {
      // Save changes
      onSave(draft);
    }
    setIsEditing(!isEditing);
  };

  return (
    <div className="editable-field mb-4">
      <label className="block font-semibold mb-1">{label}</label>
      {isEditing ? (
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="w-full border rounded-lg p-2"
        />
      ) : (
        <p className="p-2 bg-gray-100 rounded-lg">{value}</p>
      )}

      <button
        onClick={handleToggle}
        className={`mt-2 px-4 py-1 rounded ${
          isEditing
            ? "bg-green-600 text-white hover:bg-green-700"
            : "bg-blue-600 text-white hover:bg-blue-700"
        }`}
      >
        {isEditing ? "Save" : "Edit"}
      </button>
    </div>
  );
};

export default EditableField;
