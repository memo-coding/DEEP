"use client";
import Container from "@/app/components/Container";
import DashboardCard from "@/app/components/DashboardCard";
import Header from "@/app/components/Header";
import Table from "@/app/components/Table/Table";
import RegisterForm from "@/app/components/Form/RegisterForm";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";
import SearchableSelect from "@/app/components/SearchableSelect";
import Pagination from "@/app/components/Pagination";

export default function Dashboard() {
  const router = useRouter();
  const [showRegisterForm, setShowRegisterForm] = useState(false); 
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [attendanceStats, setAttendanceStats] = useState({
    overallAttendanceRate: 0,
    totalPresentDays: 0,
    totalAbsentDays: 0,
    totalDays: 0,
    studentCount: 0
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Filters
  const [filters, setFilters] = useState({
    userName: "",
    subscription: "",
    address: "",
    classroom: "",
    phone: "",
    role: "",
  });

  const fetchUsers = async () => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        console.log("لا يوجد توكن، يرجى تسجيل الدخول");
        router.push("/auth/login");
        return;
      }

      const response = await axios.get("http://localhost:5000/api/users", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("======= users ========", response.data);
      setUsers(response.data);
      
      // حساب إحصائيات الحضور بعد ما نجيب البيانات
      calculateAttendanceStats(response.data);
    } catch (error) {
      console.error(
        "خطأ في جلب المستخدمين:",
        error.response?.data?.message || error.message
      );

      if (error.response?.status === 401 || error.response?.status === 403) {
        Cookies.remove("token");
        localStorage.removeItem("user");
        router.push("/auth/login");
      }
    } finally {
      setLoading(false);
    }
  };

  // دالة حساب إحصائيات الحضور
  const calculateAttendanceStats = (usersData) => {
    let totalPresent = 0;
    let totalAbsent = 0;
    let studentCount = 0;

    usersData.forEach(user => {
      if (user.role === 'User') { // نحسب للطلاب فقط
        totalPresent += user.totalPresentDays || 0;
        totalAbsent += user.totalAbsentDays || 0;
        studentCount++;
      }
    });

    const totalDays = totalPresent + totalAbsent;
    const overallAttendanceRate = totalDays > 0 ? ((totalPresent / totalDays) * 100) : 0;

    setAttendanceStats({
      overallAttendanceRate: Math.round(overallAttendanceRate * 100) / 100,
      totalPresentDays: totalPresent,
      totalAbsentDays: totalAbsent,
      totalDays: totalDays,
      studentCount: studentCount
    });

    console.log("📊 Attendance Stats Calculated:", {
      overallAttendanceRate,
      totalPresent,
      totalAbsent,
      totalDays,
      studentCount
    });
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUserDeleted = (deletedUserId) => {
    setUsers(users.filter((user) => user._id !== deletedUserId));
  };

  const handleUserUpdated = (updatedUser) => {
    setUsers(
      users.map((user) => (user._id === updatedUser._id ? updatedUser : user))
    );
  };

  const handleUserCreated = (newUser) => {
    setUsers([...users, newUser]);
  };

  const resetFilters = () => {
    setFilters({
      userName: "",
      subscription: "",
      address: "",
      classroom: "",
      phone: "",
      role: "",
    });
    setCurrentPage(1);
  };

  // Apply all filters
  const filteredUsers = users.filter((user) => {
    if (filters.userName && user.name !== filters.userName) return false;
    if (
      filters.subscription &&
      user.subscriptionStatus !== filters.subscription
    )
      return false;
    if (filters.address && user.address !== filters.address) return false;
    if (filters.classroom && user.class !== filters.classroom) return false;
    if (filters.phone && user.phone !== filters.phone) return false;
    if (filters.role && user.role !== filters.role) return false;
    return true;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleItemsPerPageChange = (newItemsPerPage) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  // Get unique values for filters
  const userNames = [...new Set(users.map((u) => u.name).filter(Boolean))];
  const subscriptionOptions = [
    ...new Set(users.map((u) => u.subscriptionStatus).filter(Boolean)),
  ];
  const roleOptions = [...new Set(users.map((u) => u.role).filter(Boolean))];
  const addressOptions = [
    ...new Set(users.map((u) => u.address).filter(Boolean)),
  ];
  const classroomOptions = [
    ...new Set(users.map((u) => u.class).filter(Boolean)),
  ];
  const phoneOptions = [...new Set(users.map((u) => u.phone).filter(Boolean))];

  return (
    <div className="min-h-screen">
      {showRegisterForm && (
        <RegisterForm
          onCancel={() => setShowRegisterForm(false)}
          onUserCreated={handleUserCreated}
        />
      )}
      <Header />
      <main>
        <Container>
          <p className="text-4xl mb-4">Welcome, Admin</p>
          <p>
            Welcome to your dashboard! Here you can find an overview of your
            activities and statistics.
          </p>

          {/* الكروت الأساسية مع إضافة نسبة الحضور */}
          <div className="mt-10 flex flex-wrap justify-center gap-1">
            <DashboardCard
              href={"dashboard/users"}
              count={users.length}
              title={"Registered Users"}
            />
            <DashboardCard
              href={"dashboard/users"}
              count={users.filter((user) => user.role === "User").length}
              title={"Students"}
            />
            <DashboardCard
              href={"dashboard/users"}
              count={users.filter((user) => user.role === "Teacher").length}
              title={"Teachers"}
            />
            <DashboardCard
              href={"dashboard/users"}
              count={users.filter((user) => user.role === "Admin").length}
              title={"Admins"}
            />
            {/* كارد نسبة الحضور العامة */}
            <DashboardCard
              href={"dashboard/attendance"}
              count={`${attendanceStats.overallAttendanceRate}%`}
              title={"Attendance Rate"}
            />
            {/* كارد إجمالي أيام الحضور */}
            <DashboardCard
              href={"dashboard/attendance"}
              count={attendanceStats.totalPresentDays}
              title={"Present Days"}
            />
          </div>

          <div className="mt-8">
            <div className="flex justify-center items-center gap-4 flex-wrap">
              {/* Filter by User Name */}
              <SearchableSelect
                options={userNames}
                value={filters.userName}
                onChange={(value) =>
                  setFilters({ ...filters, userName: value })
                }
                placeholder="User Name"
              />

              {/* Filter by Subscription */}
              <SearchableSelect
                options={subscriptionOptions}
                value={filters.subscription}
                onChange={(value) =>
                  setFilters({ ...filters, subscription: value })
                }
                placeholder="Subscription"
              />

              {/* Filter by Role */}
              <SearchableSelect
                options={roleOptions}
                value={filters.role}
                onChange={(value) => setFilters({ ...filters, role: value })}
                placeholder="Role"
              />

              {/* Filter by Classroom */}
              <SearchableSelect
                options={classroomOptions}
                value={filters.classroom}
                onChange={(value) =>
                  setFilters({ ...filters, classroom: value })
                }
                placeholder="Classroom"
              />

              {/* Filter by Address */}
              <SearchableSelect
                options={addressOptions}
                value={filters.address}
                onChange={(value) => setFilters({ ...filters, address: value })}
                placeholder="Address"
              />

              {/* Filter by Phone */}
              <SearchableSelect
                options={phoneOptions}
                value={filters.phone}
                onChange={(value) => setFilters({ ...filters, phone: value })}
                placeholder="Phone"
              />

              <button
                type="button"
                className="bg-red-500 pt-1 pb-1 pr-6 pl-6 mt-2 rounded cursor-pointer text-white hover:bg-red-600 transition"
                onClick={resetFilters}
              >
                Reset Filters
              </button>
              <button
                type="button"
                className="bg-[#24ae7c] pt-1 pb-1 pr-6 pl-6 mt-2 rounded cursor-pointer text-white hover:bg-[#1e9768] transition"
                onClick={() => setShowRegisterForm(true)}
              >
                Create New
              </button>
            </div>

            <Table
              users={paginatedUsers}
              onUserDeleted={handleUserDeleted}
              onUserUpdated={handleUserUpdated}
            />

            {/* Pagination */}
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                itemsPerPage={itemsPerPage}
                onItemsPerPageChange={handleItemsPerPageChange}
                totalItems={filteredUsers.length}
              />
            )}
          </div>
        </Container>
      </main>
    </div>
  );
}