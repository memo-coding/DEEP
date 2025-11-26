"use client";
import Container from "@/app/components/Container";
import DashboardCard from "@/app/components/DashboardCard";
import Header from "@/app/components/Header";
import Table from "@/app/components/Table/Table";
import RegisterForm from "@/app/components/Form/RegisterForm";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";

export default function ClassroomDetails() {
  const router = useRouter();
  const params = useParams();
  const classroomId = params.id;
  
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [users, setUsers] = useState([]);
  const [classroom, setClassroom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (classroomId) {
      fetchClassroomUsers();
      fetchClassroomDetails();
    }
  }, [classroomId]);

  const fetchClassroomUsers = async () => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        router.push("/auth/login");
        return;
      }

      // استخدام الـ route الجديد علشان نجيب اليوزرز في الكلاس
      const response = await axios.get(`http://localhost:5000/api/classes/${classroomId}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Users in classroom:", response.data);
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching classroom users:", error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        router.push("/auth/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchClassroomDetails = async () => {
    try {
      const token = Cookies.get("token");

      if (!token) return;

      // جلب تفاصيل الكلاس
      const response = await axios.get(`http://localhost:5000/api/classes/${classroomId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setClassroom(response.data);
    } catch (error) {
      console.error("Error fetching classroom details:", error);
    }
  };

  const handleUserCreated = (newUser) => {
    // لما ننشئ يوزر جديد، نضيفه للقائمة إذا كان في نفس الكلاس
    if (newUser.class === classroom?.name) {
      setUsers([...users, newUser]);
    }
  };

  const handleUserDeleted = (deletedUserId) => {
    setUsers(users.filter((user) => user._id !== deletedUserId));
  };

  const handleUserUpdated = (updatedUser) => {
    setUsers(
      users.map((user) => (user._id === updatedUser._id ? updatedUser : user))
    );
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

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
          {/* عنوان الصفحة مع اسم الكلاس */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-4xl mb-2">
                {classroom ? `${classroom.name} Classroom` : "Classroom Details"}
              </p>
              <p>
                {classroom 
                  ? `Managing students in ${classroom.name}`
                  : "Classroom management"
                }
              </p>
            </div>
            <button
              type="button"
              className="bg-[#24ae7c] pt-2 pb-2 pr-6 pl-6 rounded cursor-pointer text-white hover:bg-[#1e9768] transition"
              onClick={() => setShowRegisterForm(true)}
            >
              Add Student
            </button>
          </div>

          {/* إحصائيات الكلاس */}
          <div className="mt-10 flex flex-wrap justify-center gap-1">
            <DashboardCard
              count={users.length}
              title={"Total Students"}
            />
            <DashboardCard
              count={users.filter((user) => user.subscriptionStatus === 'paid').length}
              title={"Paid Subscriptions"}
            />
            <DashboardCard
              count={users.filter((user) => user.subscriptionStatus === 'unpaid').length}
              title={"Unpaid Subscriptions"}
            />
            <DashboardCard
              count={users.filter((user) => user.totalPresentDays > 0).length}
              title={"Active Students"}
            />
          </div>

          {/* جدول الطلاب */}
          <div className="mt-8">
            <div className="mb-4 text-center text-gray-400">
              Showing {users.length} students in {classroom?.name} classroom
            </div>
            
            <Table
              users={users}
              onUserDeleted={handleUserDeleted}
              onUserUpdated={handleUserUpdated}
            />
          </div>
        </Container>
      </main>
    </div>
  );
}