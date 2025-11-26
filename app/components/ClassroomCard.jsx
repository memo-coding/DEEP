"use client";
import { useState, useRef, useEffect } from "react";

export default function ClassroomCard({ classData, onEdit, onDelete }) {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="bg-neutral-950 border-1 border-neutral-800 p-4 rounded-md min-w-[400px] h-32 flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <p className="text-[25px] font-medium">{classData.name}</p>
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="text-2xl text-gray-400 hover:text-white transition px-2"
          >
            ⋮
          </button>
          
          {showMenu && (
            <div className="absolute right-0 mt-2 w-32 bg-neutral-900 border border-neutral-800 rounded-md shadow-lg z-10">
              <button
                onClick={() => {
                  onEdit(classData);
                  setShowMenu(false);
                }}
                className="w-full text-left px-4 py-2 hover:bg-neutral-800 text-white rounded-t-md"
              >
                Edit
              </button>
              <button
                onClick={() => {
                  onDelete(classData._id);
                  setShowMenu(false);
                }}
                className="w-full text-left px-4 py-2 hover:bg-neutral-800 text-red-500 rounded-b-md"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="flex justify-between">
        <p className="text-neutral-500">Students</p>
        <span className="border-1 border-neutral-800 pt-1 pb-1 pr-2 pl-2 rounded-md">
          {classData.studentCount || 0}
        </span>
      </div>
    </div>
  );
}