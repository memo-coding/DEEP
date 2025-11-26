"use client";
import { useState, useEffect } from "react";
import FormItem from "./FormItem";
import axios from "axios";
import Cookies from "js-cookie";

function SubjectForm({ subject, onCancel, onSubjectSaved }) {
  const [formData, setFormData] = useState({
    name: "",
    // classId: "",
    // teacher: ""
  });

  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchClassesAndTeachers();
    
    if (subject) {
      setFormData({
        name: subject.name || "",
        // classId: subject.classId?._id || "",
        // teacher: subject.teacher?._id || ""
      });
    }
  }, [subject]);

  const fetchClassesAndTeachers = async () => {
    try {
      const token = Cookies.get('token');
      
      const classesResponse = await axios.get('http://localhost:5000/api/classes', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setClasses(classesResponse.data);

      const usersResponse = await axios.get('http://localhost:5000/api/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const teachersList = usersResponse.data.filter(user => user.role === 'Teacher');
      setTeachers(teachersList);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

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
    if (!formData.name) newErrors.name = "Subject name is required";
    // if (!formData.classId) newErrors.classId = "Class is required";
    // if (!formData.teacher) newErrors.teacher = "Teacher is required";
    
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
      if (subject) {
        response = await axios.put(
          `http://localhost:5000/api/subjects/${subject._id}`,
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
          'http://localhost:5000/api/subjects',
          formData,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          }
        );
      }

      console.log('✅ Subject saved successfully:', response.data);
      alert(subject ? 'Subject updated successfully!' : 'Subject created successfully!');

      if (onSubjectSaved) {
        onSubjectSaved(response.data);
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
          {subject ? 'Edit Subject' : 'Create Subject'}
        </h2>

        {errors.general && (
          <div className="bg-red-500 text-white p-2 rounded mb-4">
            {errors.general}
          </div>
        )}
        
        <FormItem
          label="Subject Name"
          type="text"
          placeholder="Mathematics"
          name="name"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
        />

        {/* <div className="flex flex-col mb-4">
          <label className="mb-1">Class</label>
          <select
            name="classId"
            value={formData.classId}
            onChange={handleChange}
            className="bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white"
          >
            <option value="">Select Class</option>
            {classes.map((cls) => (
              <option key={cls._id} value={cls._id}>
                {cls.name}
              </option>
            ))}
          </select>
          {errors.classId && <p className="text-red-500 text-sm mt-1">{errors.classId}</p>}
        </div> */}
{/* 
        <div className="flex flex-col mb-4">
          <label className="mb-1">Teacher</label>
          <select
            name="teacher"
            value={formData.teacher}
            onChange={handleChange}
            className="bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white"
          >
            <option value="">Select Teacher</option>
            {teachers.map((teacher) => (
              <option key={teacher._id} value={teacher._id}>
                {teacher.name}
              </option>
            ))}
          </select>
          {errors.teacher && <p className="text-red-500 text-sm mt-1">{errors.teacher}</p>}
        </div> */}
        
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
            {loading ? (subject ? "Updating..." : "Creating...") : (subject ? "Update" : "Create")}
          </button>
        </div>
      </form>
    </div>
  );
}

export default SubjectForm;