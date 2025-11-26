"use client";
import { useState, useEffect } from "react";
import FormItem from "./FormItem";
import axios from "axios";
import Cookies from "js-cookie";

function UpdateForm({ user, onCancel, onUserUpdated }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    subscriptionStatus: "unpaid",
    role: "User",
    class: ""
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [classes, setClasses] = useState([]);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        subscriptionStatus: user.subscriptionStatus || "unpaid",
        role: user.role || "User",
        class: user.class || ""
      });
    }
    fetchClasses();
  }, [user]);

  const fetchClasses = async () => {
    try {
      const token = Cookies.get("token");
      if (!token) return;

      const response = await axios.get("http://localhost:5000/api/classes", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Fetched classes for update:", response.data);
      setClasses(response.data);
    } catch (error) {
      console.error("Error fetching classes:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // إذا تم تغيير الـ role لـ Admin أو SuperAdmin، نشيل الـ class
    if (name === 'role' && (value === 'Admin' || value === 'SuperAdmin')) {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        class: "" // إزالة الكلاس
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user?._id) {
      alert('No user selected');
      return;
    }

    setLoading(true);

    try {
      const token = Cookies.get('token');

      if (!token) {
        alert('Please login first');
        return;
      }

      const response = await axios.put(
        `http://localhost:5000/api/users/${user._id}`,
        formData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      );

      console.log('✅ User updated successfully:', response.data);
      alert('User updated successfully!');

      if (onUserUpdated) {
        onUserUpdated(response.data);
      }

      onCancel();

    } catch (error) {
      console.error('❌ Update error:', error);
      const errorMessage = error.response?.data?.error || 'Failed to update user';
      alert(errorMessage);
      setErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed top-0 left-0 h-screen w-full flex justify-center items-center bg-black bg-opacity-50 z-50">
      <form onSubmit={handleSubmit} className="bg-black rounded-md border-1 border-neutral-800 w-1/3 p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-center mb-6">Update User</h2>

        <FormItem
          label="Full Name"
          type="text"
          placeholder="John Doe"
          name="name"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
        />
        
        <FormItem
          label="Email"
          type="email"
          placeholder="user@domain.com"
          name="email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
        />
        
        <FormItem
          label="Phone Number"
          type="text"
          placeholder="+20 100 000 0000"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          error={errors.phone}
        />
        
        <FormItem
          label="Address"
          type="text"
          placeholder="Cairo, Egypt"
          name="address"
          value={formData.address}
          onChange={handleChange}
          error={errors.address}
        />

        {/* Subscription Status Select */}
        <div className="flex flex-col mb-4">
          <label className="mb-2 text-sm font-medium">Subscription Status</label>
          <select
            name="subscriptionStatus"
            value={formData.subscriptionStatus}
            onChange={handleChange}
            className="bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white"
          >
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        {/* Role Select */}
        <div className="flex flex-col mb-4">
          <label className="mb-2 text-sm font-medium">Role</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white"
          >
            <option value="User">User</option>
            <option value="Teacher">Teacher</option>
            <option value="Admin">Admin</option>
            <option value="SuperAdmin">Super Admin</option>
          </select>
        </div>

        {/* Class Select - يظهر فقط للمستخدمين العاديين والطلاب */}
        {(formData.role === 'User' || formData.role === 'Teacher') && (
          <div className="flex flex-col mb-4">
            <label className="mb-2 text-sm font-medium">Class</label>
            <select
              name="class"
              value={formData.class}
              onChange={handleChange}
              className="bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white"
            >
              <option value="">Select Class</option>
              {classes.map((cls) => (
                <option key={cls._id} value={cls.name}>
                  {cls.name}
                </option>
              ))}
            </select>
            {errors.class && <p className="text-red-500 text-sm mt-1">{errors.class}</p>}
          </div>
        )}

        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            className="bg-red-500 py-2 px-8 rounded cursor-pointer text-white hover:bg-red-600 transition"
            onClick={onCancel}
            disabled={loading}
          >
            Close
          </button>
          <button
            type="submit"
            className="bg-[#24ae7c] py-2 px-8 rounded cursor-pointer text-white hover:bg-[#1e9768] transition disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Updating..." : "Update"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default UpdateForm;