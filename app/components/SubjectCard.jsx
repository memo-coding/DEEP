"use client";
import { useState, useRef, useEffect } from "react";

export default function SubjectCard({ subject, onEdit, onDelete }) {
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
    <div className="bg-neutral-950 border-1 border-neutral-800 p-4 rounded-md min-w-[400px] h-auto">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-white mb-2">{subject.name}</h3>
        </div>
        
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
                  onEdit(subject);
                  setShowMenu(false);
                }}
                className="w-full text-left px-4 py-2 hover:bg-neutral-800 text-white rounded-t-md"
              >
                Edit
              </button>
              <button
                onClick={() => {
                  onDelete(subject._id);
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
    </div>
  );
}