"use client";

import { useState } from "react";
import FormItem from "@/app/components/Form/FormItem";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";

const sanitizeInput = (value) =>
  value.replace(/</g, "&lt;").replace(/>/g, "&gt;");

function Page() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    // Email validation
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email address";
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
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

  const onSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
      setLoading(true);

      const safeData = {
        email: sanitizeInput(formData.email),
        password: formData.password,
      };

      console.log("📤 Sending login request:", safeData);

      try {
        const response = await axios.post(
          "http://localhost:5000/api/auth/login",
          safeData,
          {
            headers: { "Content-Type": "application/json" }
          }
        );

        const { token, user } = response.data;

        console.log("✅ Login successful, user:", user);

        // حفظ التوكن والبيانات
        Cookies.set('token', token, { 
          expires: 7,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax'
        });
        localStorage.setItem('user', JSON.stringify(user));

        // الانتقال للصفحة المناسبة حسب الدور
        if (user.role === "Admin" || user.role === "SuperAdmin") {
          console.log("🚀 Redirecting to dashboard...");
          window.location.href = "/dashboard";
        } else if (user.role === "Teacher") {
          console.log("🚀 Redirecting to attendance...");
          window.location.href = "/attendance";
        } else {
          console.log("🚀 Redirecting to home...");
          window.location.href = "/";
        }

      } catch (error) {
        console.error("❌ Login error:", {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message
        });

        // إذا كان الخطأ 401، يبقى بيانات الدخول غلط
        if (error.response?.status === 401) {
          setErrors({
            email: "Invalid email or password"
          });
        } else {
          const errorMessage = error.response?.data?.error || error.response?.data?.message || "Login failed";
          setErrors({
            email: errorMessage
          });
        }
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <main>
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="min-h-screen flex justify-center items-center">
          <form onSubmit={onSubmit} className="w-full md:w-2/5 mx-auto p-2">
            <h2 className="text-3xl font-bold text-center mb-6">Login</h2>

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

            <span className="text-[#777] flex justify-between mt-4">
              <p>Don't Have Account?</p>
              <Link href="/auth/register" className="text-[#24ae7c]">
                Register
              </Link>
            </span>

            <button
              type="submit"
              disabled={loading}
              className="bg-[#24ae7c] w-full p-2 mt-2 rounded cursor-pointer text-white hover:bg-[#1e9768] transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default Page;