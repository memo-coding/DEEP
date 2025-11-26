"use client";
import { useState, useEffect } from "react";
import FormItem from "./FormItem";
import axios from "axios";
import Cookies from "js-cookie";

function ClassForm({ classData, onCancel, onClassSaved }) {
  const [formData, setFormData] = useState({
    name: ""
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (classData) {
      setFormData({
        name: classData.name || ""
      });
    }
  }, [classData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = "Class name is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const token = Cookies.get('token');

      if (!token) {
        alert('Please login first');
        return;
      }

      let response;
      if (classData) {
        response = await axios.put(
          `http://localhost:5000/api/classes/${classData._id}`,
          formData,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          }
        );
      } else {
        response = await axios.post(
          'http://localhost:5000/api/classes',
          formData,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          }
        );
      }

      console.log('✅ Class saved successfully:', response.data);
      alert(classData ? 'Class updated successfully!' : 'Class created successfully!');

      if (onClassSaved) {
        onClassSaved(response.data);
      }

      onCancel();

    } catch (error) {
      console.error('❌ Error:', error);
      const errorMessage = error.response?.data?.error || 'Operation failed';
      alert(errorMessage);
      setErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed top-0 left-0 h-screen w-full flex justify-center items-center bg-black bg-opacity-50 z-50">
      <form onSubmit={handleSubmit} className="bg-black rounded-md border-1 border-neutral-800 w-full md:w-2/5 mx-auto p-6">
        <h2 className="text-3xl font-bold text-center mb-6">
          {classData ? 'Edit Class' : 'Create Class'}
        </h2>

        {errors.general && (
          <div className="bg-red-500 text-white p-2 rounded mb-4">
            {errors.general}
          </div>
        )}
        
        <FormItem
          label="Class Name"
          type="text"
          placeholder="First Grade"
          name="name"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
        />
        
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            className="bg-red-500 pt-2 pb-2 pr-8 pl-8 rounded cursor-pointer text-white hover:bg-red-600 transition"
            onClick={onCancel}
            disabled={loading}
          >
            Close
          </button>
          <button
            type="submit"
            disabled={loading}
            className="bg-[#24ae7c] pt-2 pb-2 pr-8 pl-8 rounded cursor-pointer text-white hover:bg-[#1e9768] transition disabled:opacity-50"
          >
            {loading ? (classData ? "Updating..." : "Creating...") : (classData ? "Update" : "Create")}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ClassForm;