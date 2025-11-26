"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Container from "@/app/components/Container";
import Header from "@/app/components/Header";
import SubjectForm from "@/app/components/Form/SubjectForm";
import SubjectCard from "@/app/components/SubjectCard";
import DeleteAlert from "@/app/components/Alerts/DeleteAlert";
import SearchableSelect from "@/app/components/SearchableSelect";
import axios from "axios";
import Cookies from "js-cookie";

export default function SubjectsPage() {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [subjectToDelete, setSubjectToDelete] = useState(null);
  
  // State للفلتر
  const [filter, setFilter] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        router.push("/auth/login");
        return;
      }

      const subjectsResponse = await axios.get("http://localhost:5000/api/subjects", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSubjects(subjectsResponse.data);
    } catch(err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  const handleCreateNew = () => {
    setSelectedSubject(null);
    setShowForm(true);
  };

  const handleEdit = (subject) => {
    setSelectedSubject(subject);
    setShowForm(true);
  };

  const handleDeleteClick = (subjectId) => {
    setSubjectToDelete(subjectId);
    setShowDeleteAlert(true);
  };

  const handleDelete = async () => {
    if (!subjectToDelete) return;

    setDeleteLoading(true);

    try {
      const token = Cookies.get('token');

      await axios.delete(
        `http://localhost:5000/api/subjects/${subjectToDelete}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      console.log('✅ Subject deleted successfully');
      alert('Subject deleted successfully!');
      
      setSubjects(subjects.filter(subject => subject._id !== subjectToDelete));
      setShowDeleteAlert(false);
      setSubjectToDelete(null);
    } catch (error) {
      console.error('Delete error:', error);
      alert(error.response?.data?.error || 'Failed to delete subject');
    } finally {
      setDeleteLoading(false);
    }
  }

  const handleSubjectSaved = (savedSubject) => {
    if (selectedSubject) {
      setSubjects(subjects.map(s => s._id === savedSubject._id ? savedSubject : s));
    } else {
      setSubjects([...subjects, savedSubject]);
    }
  };

  const resetFilter = () => {
    setFilter("");
  };

  // فلتر المواد
  const filteredSubjects = subjects.filter((subject) => {
    if (!filter) return true;
    
    return subject.name.toLowerCase().includes(filter.toLowerCase());
  });

  // جلب أسماء المواد للفلتر
  const subjectNames = [...new Set(subjects.map((subject) => subject.name).filter(Boolean))];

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
        <SubjectForm
          subject={selectedSubject}
          onCancel={() => {
            setShowForm(false);
            setSelectedSubject(null);
          }}
          onSubjectSaved={handleSubjectSaved}
        />
      )}

      {showDeleteAlert && (
        <DeleteAlert
          onDelete={handleDelete}
          onCancel={() => {
            setShowDeleteAlert(false);
            setSubjectToDelete(null);
          }}
          loading={deleteLoading}
        />
      )}

      <Header />
      <main>
        <Container>
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-3xl mb-1">Subjects</p>
              <p>Manage your subjects</p>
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

          {/* فلتر المواد */}
          <div className="mb-6">
            <SearchableSelect
              options={subjectNames}
              value={filter}
              onChange={(value) => setFilter(value)}
              placeholder="Search subject ..."
            />
          </div>

          <div className="mt-6 text-center text-gray-400">
            Total Subjects: {subjects.length} {filter && `(Filtered: ${filteredSubjects.length})`}
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            {filteredSubjects.length > 0 ? (
              filteredSubjects.map((subject) => (
                <SubjectCard
                  key={subject._id}
                  subject={subject}
                  onEdit={handleEdit}
                  onDelete={handleDeleteClick}
                />
              ))
            ) : (
              <div className="text-center text-gray-400 py-10 w-full">
                {filter ? (
                  <>
                    <p className="text-xl">No subjects found for "{filter}"</p>
                    <p className="mt-2">Try a different search term</p>
                  </>
                ) : (
                  <>
                    <p className="text-xl">No subjects found</p>
                    <p className="mt-2">Click "Create New" to add a subject</p>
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