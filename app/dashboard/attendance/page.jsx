"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Container from "@/app/components/Container";
import Header from "@/app/components/Header";
import axios from "axios";
import Cookies from "js-cookie";

export default function AttendancePage() {
  const router = useRouter();
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [debugInfo, setDebugInfo] = useState("");

  useEffect(() => {
    fetchAttendance();
    syncClasses(); // غيرنا لـ syncClasses بدل fetchClasses
    fetchTeachers();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchStudentsByClass();
    } else {
      setStudents([]);
      setDebugInfo("No class selected");
    }
  }, [selectedClass]);

  const fetchAttendance = async () => {
    try {
      const token = Cookies.get("token");
      if (!token) {
        router.push("/auth/login");
        return;
      }

      const response = await axios.get("http://localhost:5000/api/attendance", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAttendance(response.data);
    } catch (error) {
      console.error("Error fetching attendance:", error);
    } finally {
      setLoading(false);
    }
  };

  // الدالة الجديدة لـ sync الكلاسات
  const syncClasses = async () => {
    try {
      const token = Cookies.get("token");
      if (!token) return;

      console.log("🔄 Syncing classes from multiple sources...");

      // نجلب الكلاسات من مصدرين مختلفين
      const [dashboardClasses, userClasses] = await Promise.all([
        // الكلاسات من الـ Dashboard (المصدر الرئيسي)
        axios.get("http://localhost:5000/api/classes", {
          headers: { Authorization: `Bearer ${token}` },
        }).catch(error => {
          console.log("❌ Could not fetch from /api/classes:", error.message);
          return { data: [] };
        }),
        
        // الكلاسات من المستخدمين (المصدر الثانوي)
        axios.get("http://localhost:5000/api/users", {
          headers: { Authorization: `Bearer ${token}` },
        }).catch(error => {
          console.log("❌ Could not fetch from /api/users:", error.message);
          return { data: [] };
        })
      ]);

      console.log("🏫 Classes from /api/classes:", dashboardClasses.data);
      console.log("👥 Users data for class extraction:", userClasses.data.length, "users");

      // استخراج الكلاسات من بيانات المستخدمين
      const classesFromUsers = [...new Set(userClasses.data
        .map(user => user.class)
        .filter(className => className && className.trim() !== '') // إزالة القيم الفارغة
      )].map(className => ({ 
        _id: className, // استخدام الـ className كـ ID مؤقت
        name: className 
      }));

      console.log("📚 Classes extracted from users:", classesFromUsers);

      // دمج الكلاسات من المصدرين
      const allClasses = [...dashboardClasses.data, ...classesFromUsers];
      
      // إزالة التكرار بناءً على اسم الكلاس
      const uniqueClasses = allClasses.filter((cls, index, self) => 
        index === self.findIndex(c => c.name === cls.name)
      );

      // ترتيب الكلاسات أبجدياً
      uniqueClasses.sort((a, b) => a.name.localeCompare(b.name));

      console.log("🎯 Final synced classes:", uniqueClasses);
      setClasses(uniqueClasses);

      setDebugInfo(`Synced ${uniqueClasses.length} classes from ${dashboardClasses.data.length} dashboard + ${classesFromUsers.length} users`);

    } catch (error) {
      console.error("❌ Error syncing classes:", error);
      setDebugInfo("Error syncing classes");
    }
  };

  const fetchTeachers = async () => {
    try {
      const token = Cookies.get("token");
      if (!token) return;

      // جلب كل المستخدمين اللي role بتاعهم Teacher
      const response = await axios.get("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const teacherUsers = response.data.filter(user => 
        user.role === 'Teacher' || user.role === 'Admin' || user.role === 'SuperAdmin'
      );
      
      console.log("👨‍🏫 Teachers found:", teacherUsers);
      setTeachers(teacherUsers);
    } catch (error) {
      console.error("Error fetching teachers:", error);
    }
  };

  const fetchStudentsByClass = async () => {
    try {
      const token = Cookies.get("token");
      if (!token) {
        setDebugInfo("❌ No token found");
        return;
      }

      console.log("🔍 Fetching students for class:", selectedClass);
      setDebugInfo(`Fetching students for class: ${selectedClass}`);

      const response = await axios.get(`http://localhost:5000/api/users/class/${encodeURIComponent(selectedClass)}`, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      });

      console.log("✅ API Response received:", response.data);
      
      const allUsers = response.data;
      console.log("📊 All users from API:", allUsers);
      
      allUsers.forEach(user => {
        console.log(`👤 ${user.name} - Role: ${user.role} - Class: ${user.class}`);
      });
      
      // فلتر الطلاب فقط (role = "User")
      const studentUsers = allUsers.filter(user => {
        const isStudent = user.role === 'User';
        console.log(`🎯 Filtering: ${user.name} - Role: ${user.role} - Is Student: ${isStudent}`);
        return isStudent;
      });
      
      console.log("🎯 Filtered students (Users only):", studentUsers);
      console.log("🎯 Number of students to display:", studentUsers.length);
      
      setStudents(studentUsers);
      setDebugInfo(`Found ${allUsers.length} total users, ${studentUsers.length} students`);

    } catch (error) {
      console.error("❌ Error fetching students:", error);
      console.error("📡 Error response:", error.response?.data);
      
      let errorMsg = "Error fetching students";
      if (error.response?.status === 401) {
        errorMsg = "Unauthorized - Please login again";
        router.push("/auth/login");
      } else if (error.response?.data?.error) {
        errorMsg = error.response.data.error;
      }
      
      setDebugInfo(`❌ ${errorMsg}`);
      setStudents([]);
    }
  };

  const handleMarkAttendance = async (studentId, status) => {
    try {
      const token = Cookies.get("token");
      if (!token) {
        alert("Please login first");
        return;
      }

      // تحقق من كل البيانات المطلوبة
      if (!selectedDate || !selectedPeriod || !selectedTeacher) {
        alert("Please select date, period, and teacher first");
        return;
      }

      console.log("🔐 Token exists:", !!token);
      console.log("📅 Date:", selectedDate);
      console.log("⏰ Period:", selectedPeriod);
      console.log("👨‍🏫 Teacher ID:", selectedTeacher);
      console.log("🎒 Student ID:", studentId);
      console.log("📊 Status:", status);

      const attendanceData = {
        date: selectedDate,
        period: selectedPeriod,
        student: studentId,
        teacher: selectedTeacher,
        status: status
      };

      console.log("📝 Sending attendance data:", attendanceData);

      const response = await axios.post("http://localhost:5000/api/attendance", attendanceData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      });

      console.log("✅ Attendance marked successfully:", response.data);

      alert(`Attendance marked as ${status} successfully!`);
      
      // تحديث البيانات
      fetchAttendance();
      fetchStudentsByClass();
      
    } catch (error) {
      console.error("❌ Error marking attendance:", error);
      console.error("📡 Full error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      const errorMessage = error.response?.data?.error || error.message || "Failed to mark attendance";
      alert(`Error: ${errorMessage}`);
    }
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
      <Header />
      <main>
        <Container>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-4xl mb-2">Attendance Management</h1>
              <p>Mark and manage student attendance</p>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-neutral-900 p-6 rounded-lg mb-6">
            <h3 className="text-xl font-bold mb-4">Mark Attendance</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Class *</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white"
                  required
                >
                  <option value="">Select Class</option>
                  {classes.map((cls) => (
                    <option key={cls._id} value={cls.name}>{cls.name}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-1">
                  {classes.length} classes available
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Date *</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Period *</label>
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white"
                  required
                >
                  <option value="">Select Period</option>
                  <option value="First Period">First Period</option>
                  <option value="Second Period">Second Period</option>
                  <option value="Third Period">Third Period</option>
                  <option value="Fourth Period">Fourth Period</option>
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Teacher *</label>
                <select
                  value={selectedTeacher}
                  onChange={(e) => setSelectedTeacher(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 p-2 rounded-md text-white"
                  required
                >
                  <option value="">Select Teacher</option>
                  {teachers.map((teacher) => (
                    <option key={teacher._id} value={teacher._id}>
                      {teacher.name} ({teacher.role})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-1">
                  {teachers.length} teachers available
                </p>
              </div>
            </div>
          </div>

          {/* Debug Information */}
          <div className="bg-blue-900 p-4 rounded-lg mb-4">
            <h4 className="font-bold mb-2">Debug Information:</h4>
            <p className="text-sm">{debugInfo}</p>
            <p className="text-sm mt-1">
              Selected: Class="{selectedClass}", Date="{selectedDate}", Period="{selectedPeriod}", Teacher="{selectedTeacher}"
            </p>
            <p className="text-sm">
              Students Found: {students.length} | Teachers: {teachers.length} |
              All Conditions Met: {selectedClass && students.length > 0 && selectedDate && selectedPeriod && selectedTeacher ? "✅" : "❌"}
            </p>
            <div className="flex gap-2 mt-2">
              <button 
                onClick={syncClasses}
                className="bg-blue-700 px-3 py-1 rounded text-sm hover:bg-blue-600 transition"
              >
                Refresh Classes
              </button>
              <button 
                onClick={fetchTeachers}
                className="bg-green-700 px-3 py-1 rounded text-sm hover:bg-green-600 transition"
              >
                Refresh Teachers
              </button>
            </div>
          </div>

          {/* Attendance Table */}
          <div className="bg-neutral-900 rounded-lg p-6 mb-8">
            <h3 className="text-xl font-bold mb-4">
              {selectedClass ? `Students in ${selectedClass}` : "Select a Class"}
              {selectedDate && selectedPeriod && ` - ${selectedDate} - ${selectedPeriod}`}
              {selectedTeacher && ` - Teacher: ${teachers.find(t => t._id === selectedTeacher)?.name}`}
            </h3>
            
            {!selectedClass ? (
              <div className="text-center py-8 text-gray-400">
                <p className="text-lg">📚 Please select a class first</p>
                {classes.length === 0 && (
                  <p className="text-sm mt-2">No classes available. Please create classes first.</p>
                )}
              </div>
            ) : students.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p className="text-lg">👥 No students found in {selectedClass}</p>
                <p className="text-sm mt-2">
                  Make sure there are users with role "User" in this class
                </p>
                <div className="flex gap-2 justify-center mt-4">
                  <button 
                    onClick={fetchStudentsByClass}
                    className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 transition"
                  >
                    Refresh Students
                  </button>
                </div>
              </div>
            ) : !selectedDate || !selectedPeriod || !selectedTeacher ? (
              <div className="text-center py-8 text-gray-400">
                <p className="text-lg">📋 Please select all required fields</p>
                <p className="text-sm mt-2">
                  {!selectedDate && "• Select a date\n"}
                  {!selectedPeriod && "• Select a period\n"}
                  {!selectedTeacher && "• Select a teacher"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {students.map((student) => (
                  <div key={student._id} className="flex items-center justify-between p-4 bg-neutral-800 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-lg">{student.name}</p>
                      <p className="text-sm text-gray-400">{student.email}</p>
                      <div className="flex gap-4 mt-2 text-sm">
                        <span className="text-green-400">Present: {student.totalPresentDays || 0}</span>
                        <span className="text-red-400">Absent: {student.totalAbsentDays || 0}</span>
                        <span className="text-blue-400">Class: {student.class}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleMarkAttendance(student._id, 'present')}
                        className="bg-green-600 px-6 py-3 rounded-lg text-white hover:bg-green-700 transition font-medium"
                      >
                        Present ✅
                      </button>
                      <button
                        onClick={() => handleMarkAttendance(student._id, 'absent')}
                        className="bg-red-600 px-6 py-3 rounded-lg text-white hover:bg-red-700 transition font-medium"
                      >
                        Absent ❌
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Attendance Records */}
          <div className="bg-neutral-900 rounded-lg p-6">
            <h3 className="text-2xl font-bold mb-6">Recent Attendance Records</h3>
            
            {attendance.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-neutral-800">
                      <th className="p-4 text-left">Date</th>
                      <th className="p-4 text-left">Student</th>
                      <th className="p-4 text-left">Class</th>
                      <th className="p-4 text-left">Period</th>
                      <th className="p-4 text-left">Teacher</th>
                      <th className="p-4 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.slice(0, 10).map((record) => (
                      <tr key={record._id} className="border-b border-neutral-800 hover:bg-neutral-800">
                        <td className="p-4">{new Date(record.date).toLocaleDateString()}</td>
                        <td className="p-4 font-medium">{record.student?.name}</td>
                        <td className="p-4 text-gray-400">{record.student?.class}</td>
                        <td className="p-4">{record.period}</td>
                        <td className="p-4 text-gray-400">{record.teacher?.name}</td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            record.status === 'present' 
                              ? 'bg-green-500 text-white' 
                              : 'bg-red-500 text-white'
                          }`}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <p className="text-xl">No attendance records found</p>
                <p className="mt-2">Start marking attendance to see records here</p>
              </div>
            )}
          </div>
        </Container>
      </main>
    </div>
  );
}