"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import FormItem from "./FormItem";
import axios from "axios";
import Cookies from "js-cookie";

const sanitizeInput = (value) =>
  value.replace(/</g, "&lt;").replace(/>/g, "&gt;");

function RegisterForm({ onCancel, onUserCreated }) {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
    role: "User",
    subscriptionStatus: "unpaid",
    class: ""
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [classes, setClasses] = useState([]);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        console.log("لا يوجد توكن، يرجى تسجيل الدخول");
        router.push("/auth/login");
        return;
      }

      const response = await axios.get("http://localhost:5000/api/classes", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("======= classes ========", response.data);
      setClasses(response.data);
    } catch (error) {
      console.error(
        "خطأ في جلب الفصول:",
        error.response?.data?.message || error.message
      );
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name) {
      newErrors.name = "Name is required";
    } else if (formData.name.length < 2) {
      newErrors.name = "Name is too short";
    } else if (formData.name.length > 100) {
      newErrors.name = "Name is too long";
    }

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email address";
    }

    if (formData.phone && formData.phone.length < 10) {
      newErrors.phone = "Phone number is too short";
    }

    if (formData.address && formData.address.length < 5) {
      newErrors.address = "Address is too short";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    // تحقق من الكلاس للمستخدمين العاديين والطلاب فقط
    if ((formData.role === 'User' || formData.role === 'Teacher') && !formData.class) {
      newErrors.class = "Class is required for Users and Teachers";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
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

  const onSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
      setLoading(true);

      // إعداد البيانات بناءً على الـ role
      const safeData = {
        name: sanitizeInput(formData.name),
        email: sanitizeInput(formData.email),
        phone: sanitizeInput(formData.phone),
        address: sanitizeInput(formData.address),
        password: formData.password,
        role: formData.role,
        subscriptionStatus: formData.subscriptionStatus,
      };

      // نضيف الكلاس فقط للمستخدمين العاديين والطلاب
      if (formData.role === 'User' || formData.role === 'Teacher') {
        safeData.class = formData.class;
      }

      try {
        const token = Cookies.get("token");

        if (!token) {
          alert("Please login first");
          return;
        }

        const response = await axios.post(
          "http://localhost:5000/api/auth/register",
          safeData,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const { user } = response.data;

        // جلب بيانات المستخدم الكاملة
        const userDetailsResponse = await axios.get(
          `http://localhost:5000/api/users/${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log("✅ User created successfully:", userDetailsResponse.data);
        alert("User created successfully!");

        if (onUserCreated) {
          onUserCreated(userDetailsResponse.data);
        }

        onCancel();
      } catch (error) {
        console.error("❌ Registration error:", error);

        const errorMessage =
          error.response?.data?.message || "Registration failed";
        alert(errorMessage);
        setErrors({
          email: errorMessage,
        });
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="fixed top-0 left-0 h-screen w-full flex justify-center items-center bg-black bg-opacity-50 z-50 overflow-y-auto">
      <form
        onSubmit={onSubmit}
        className="bg-black rounded-md border-1 border-neutral-800 w-1/3 p-6 my-8 max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-3xl font-bold text-center mb-6">Register User</h2>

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

        {/* Role Select */}
        <div className="flex flex-col mb-4">
          <label className="mb-1">Role</label>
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
          {errors.role && <p className="text-red-500 text-sm mt-1">{errors.role}</p>}
        </div>

        {/* Subscription Status Select */}
        <div className="flex flex-col mb-4">
          <label className="mb-1">Subscription Status</label>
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
          {errors.subscriptionStatus && (
            <p className="text-red-500 text-sm mt-1">{errors.subscriptionStatus}</p>
          )}
        </div>

        {/* Class Select - يظهر فقط للمستخدمين العاديين والطلاب */}
        {(formData.role === 'User' || formData.role === 'Teacher') && (
          <div className="flex flex-col mb-4">
            <label className="mb-1">Class</label>
            <select
              name="class"
              value={formData.class}
              onChange={handleChange}
              className="bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white"
              required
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

        <FormItem
          label="Password"
          type="password"
          placeholder="••••••"
          name="password"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          onPaste={(e) => e.preventDefault()}
          onCopy={(e) => e.preventDefault()}
        />

        <FormItem
          label="Confirm Password"
          type="password"
          placeholder="••••••"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          onPaste={(e) => e.preventDefault()}
          onCopy={(e) => e.preventDefault()}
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
            className="bg-[#24ae7c] pt-2 pb-2 pr-8 pl-8 rounded cursor-pointer text-white hover:bg-[#1e9768] transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating..." : "Register"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default RegisterForm;