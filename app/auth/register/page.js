"use client";

import { useState } from "react";
import FormItem from "@/app/components/Form/FormItem";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";

// sanitize آمن وما بيخربش الإيميل
const sanitizeInput = (value) => {
  if (!value || typeof value !== "string") return value;
  return value
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
};

function Page() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name) newErrors.name = "Name is required";
    else if (formData.name.length < 2) newErrors.name = "Name is too short";
    else if (formData.name.length > 100) newErrors.name = "Name is too long";

    if (!formData.email) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = "Invalid email address";

    if (formData.phone && formData.phone.length < 10)
      newErrors.phone = "Phone number is too short";

    if (formData.address && formData.address.length < 5)
      newErrors.address = "Address is too short";

    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";

    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    // الحل الوحيد اللي كان ناقص: الإيميل من غير sanitize خالص
    const safeData = {
      name: sanitizeInput(formData.name),
      email: formData.email.trim(),                // هنا الفرق الكبير
      phone: sanitizeInput(formData.phone),
      address: sanitizeInput(formData.address),
      password: formData.password,
    };

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/register`,
        safeData,
        { headers: { "Content-Type": "application/json" } }
      );

      const { token, user } = response.data;

      Cookies.set("token", token, { expires: 7 });
      localStorage.setItem("user", JSON.stringify(user));

      console.log("Registration successful:", user);

      if (["admin", "Admin", "SuperAdmin"].includes(user.role)) {
        router.push("/dashboard");
      } else {
        router.push("/");
      }
    } catch (error) {
      console.error("Registration error:", error);
      const errorMessage =
        error.response?.data?.message || "Registration failed";
      setErrors({ email: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="min-h-screen flex justify-center items-center">
          <form onSubmit={onSubmit} className="w-full md:w-2/5 mx-auto p-2">
            <h2 className="text-3xl font-bold text-center mb-6">Register</h2>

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

            <span className="text-[#777] flex justify-between mt-4">
              <p>Have An Account?</p>
              <Link href="/auth/login" className="text-[#24ae7c]">
                Login
              </Link>
            </span>

            <button
              type="submit"
              disabled={loading}
              className="bg-[#24ae7c] w-full p-2 mt-2 rounded cursor-pointer text-white border-none outline-none hover:bg-[#1e9768] transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Registering..." : "Register"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default Page;