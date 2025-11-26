"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Container from "@/app/components/Container";
import Header from "@/app/components/Header";
import axios from "axios";
import Cookies from "js-cookie";

export default function StudentAttendance() {
  const router = useRouter();
  const params = useParams();
  const studentId = params.id;
  
  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    if (studentId) {
      fetchStudentData();
      fetchStudentAttendance();
    }
  }, [studentId]);

  const fetchStudentData = async () => {
    try {
      const token = Cookies.get("token");
      if (!token) {
        router.push("/auth/login");
        return;
      }

      const response = await axios.get(`http://localhost:5000/api/users/${studentId}/attendance-stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudent(response.data);
    } catch (error) {
      console.error("Error fetching student:", error);
    }
  };

  const fetchStudentAttendance = async () => {
    try {
      const token = Cookies.get("token");
      if (!token) return;

      const response = await axios.get(`http://localhost:5000/api/attendance/student/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAttendance(response.data);
    } catch (error) {
      console.error("Error fetching attendance:", error);
    } finally {
      setLoading(false);
    }
  };

  // فلتر السجلات حسب الحالة
  const filteredAttendance = filterStatus === "all" 
    ? attendance 
    : attendance.filter(record => record.status === filterStatus);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-xl">Student not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Container>
          {/* معلومات الطالب */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">{student.name}'s Attendance</h1>
            <div className="flex flex-wrap gap-4 text-gray-400">
              <p>Email: {student.email}</p>
              <p>Class: {student.class || 'N/A'}</p>
              <p>Role: {student.role}</p>
            </div>
          </div>

          {/* الإحصائيات */}
          {student.attendanceStats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-green-600 p-6 rounded-lg text-white text-center">
                <p className="text-3xl font-bold">{student.attendanceStats.presentDays}</p>
                <p className="text-lg">Present Days</p>
              </div>
              <div className="bg-red-600 p-6 rounded-lg text-white text-center">
                <p className="text-3xl font-bold">{student.attendanceStats.absentDays}</p>
                <p className="text-lg">Absent Days</p>
              </div>
              <div className="bg-blue-600 p-6 rounded-lg text-white text-center">
                <p className="text-3xl font-bold">{student.attendanceStats.totalDays}</p>
                <p className="text-lg">Total Days</p>
              </div>
              <div className="bg-purple-600 p-6 rounded-lg text-white text-center">
                <p className="text-3xl font-bold">{student.attendanceStats.attendanceRate}</p>
                <p className="text-lg">Attendance Rate</p>
              </div>
            </div>
          )}

          {/* فلتر السجلات */}
          <div className="bg-neutral-900 p-4 rounded-lg mb-6">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium">Filter by Status:</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-neutral-800 border border-neutral-700 p-2 rounded text-white"
              >
                <option value="all">All Records</option>
                <option value="present">Present Only</option>
                <option value="absent">Absent Only</option>
              </select>
              <span className="text-sm text-gray-400">
                Showing {filteredAttendance.length} of {attendance.length} records
              </span>
            </div>
          </div>

          {/* سجل الغياب */}
          <div className="bg-neutral-900 rounded-lg p-6">
            <h3 className="text-2xl font-bold mb-6">Attendance History</h3>
            
            {filteredAttendance.length > 0 ? (
              <div className="space-y-4">
                {filteredAttendance.map((record) => (
                  <div key={record._id} className="flex items-center justify-between p-4 bg-neutral-800 rounded-lg">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-4 mb-2">
                        <p className="font-medium text-lg">
                          {new Date(record.date).toLocaleDateString('en-US', { 
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                        <span className="px-3 py-1 bg-neutral-700 rounded text-sm">
                          {record.period}
                        </span>
                      </div>
                      <p className="text-gray-400">Teacher: {record.teacher?.name}</p>
                    </div>
                    
                    <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                      record.status === 'present' 
                        ? 'bg-green-500 text-white' 
                        : 'bg-red-500 text-white'
                    }`}>
                      {record.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <p className="text-xl">No attendance records found</p>
                <p className="mt-2">
                  {filterStatus === "all" 
                    ? "This student has no attendance records yet" 
                    : `No ${filterStatus} records found`
                  }
                </p>
              </div>
            )}
          </div>
        </Container>
      </main>
    </div>
  );
}