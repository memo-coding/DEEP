"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Container from "@/app/components/Container";
import Header from "@/app/components/Header";
import ClassForm from "@/app/components/Form/ClassForm";
import ClassroomCard from "@/app/components/ClassroomCard";
import DeleteAlert from "@/app/components/Alerts/DeleteAlert";
import SearchableSelect from "@/app/components/SearchableSelect";
import axios from "axios";
import Cookies from "js-cookie";

export default function ClassesPage() {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [classToDelete, setClassToDelete] = useState(null);
  
  // State للفلتر
  const [filter, setFilter] = useState("");

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        router.push("/auth/login");
        return;
      }

      const response = await axios.get("http://localhost:5000/api/classes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      setClasses(response.data);

    } catch (error) {
      console.error("Error fetching classes:", error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        router.push("/auth/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    setSelectedClass(null);
    setShowForm(true);
  };

  const handleEdit = (classData) => {
    setSelectedClass(classData);
    setShowForm(true);
  };

  const handleDeleteClick = (classId) => {
    setClassToDelete(classId);
    setShowDeleteAlert(true);
  };

  const handleDelete = async () => {
    if (!classToDelete) return;

    setDeleteLoading(true);

    try {
      const token = Cookies.get('token');

      await axios.delete(
        `http://localhost:5000/api/classes/${classToDelete}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      console.log('✅ Class deleted successfully');
      alert('Class deleted successfully!');
      
      setClasses(classes.filter(cls => cls._id !== classToDelete));
      setShowDeleteAlert(false);
      setClassToDelete(null);

    } catch (error) {
      console.error('❌ Delete error:', error);
      alert(error.response?.data?.error || 'Failed to delete class');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleClassSaved = (savedClass) => {
    if (selectedClass) {
      setClasses(classes.map(c => c._id === savedClass._id ? savedClass : c));
    } else {
      setClasses([...classes, savedClass]);
    }
  };

  const resetFilter = () => {
    setFilter("");
  };

  // فلتر الكلاسات
  const filteredClasses = classes.filter((classData) => {
    if (!filter) return true;
    
    return classData.name.toLowerCase().includes(filter.toLowerCase());
  });

  // جلب أسماء الكلاسات للفلتر
  const classNames = [...new Set(classes.map((cls) => cls.name).filter(Boolean))];

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {showForm && (
        <ClassForm
          classData={selectedClass}
          onCancel={() => {
            setShowForm(false);
            setSelectedClass(null);
          }}
          onClassSaved={handleClassSaved}
        />
      )}

      {showDeleteAlert && (
        <DeleteAlert
          onDelete={handleDelete}
          onCancel={() => {
            setShowDeleteAlert(false);
            setClassToDelete(null);
          }}
          loading={deleteLoading}
        />
      )}

      <Header />
      <main>
        <Container>
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-4xl mb-2">Classes</p>
              <p>Manage your classrooms</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="bg-red-500 pt-2 pb-2 pr-4 pl-4 rounded cursor-pointer text-white hover:bg-red-600 transition"
                onClick={resetFilter}
              >
                Reset Filter
              </button>
              <button
                type="button"
                className="bg-[#24ae7c] pt-2 pb-2 pr-6 pl-6 rounded cursor-pointer text-white hover:bg-[#1e9768] transition"
                onClick={handleCreateNew}
              >
                Create New
              </button>
            </div>
          </div>

          {/* فلتر الكلاسات - بسيط */}
          <div className="mb-6">
            <SearchableSelect
              options={classNames}
              value={filter}
              onChange={(value) => setFilter(value)}
              placeholder="Search class name..."
            />
          </div>

          <div className="mt-6 text-center text-gray-400">
            Total Classes: {classes.length} {filter && `(Filtered: ${filteredClasses.length})`}
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-4">
            {filteredClasses.length > 0 ? (
              filteredClasses.map((classData) => (
                <ClassroomCard
                  key={classData._id}
                  classData={classData}
                  onEdit={handleEdit}
                  onDelete={handleDeleteClick}
                />
              ))
            ) : (
              <div className="text-center text-gray-400 py-10 w-full">
                {filter ? (
                  <>
                    <p className="text-xl">No classes found for "{filter}"</p>
                    <p className="mt-2">Try a different search term</p>
                  </>
                ) : (
                  <>
                    <p className="text-xl">No classes found</p>
                    <p className="mt-2">Click "Create New" to add a class</p>
                  </>
                )}
              </div>
            )}
          </div>
        </Container>
      </main>
    </div>
  );
}