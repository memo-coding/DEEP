"use client";

import Select from "../Select";
import DeleteAlert from "../Alerts/DeleteAlert";
import UpdateForm from "../Form/UpdateForm";
import { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Link from "next/link";

function Table({ users, onUserDeleted, onUserUpdated }) {
  const [showAlert, setShowAlert] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const onCancel = () => {
    setShowAlert(false);
    setSelectedUserId(null);
  };

  const handleDeleteClick = (userId) => {
    setSelectedUserId(userId);
    setShowAlert(true);
  };

  const handleUpdateClick = (user) => {
    setSelectedUser(user);
    setShowForm(true);
  };

  const onDelete = async () => {
    if (!selectedUserId) return;

    setLoading(true);

    try {
      const token = Cookies.get("token");

      if (!token) {
        alert("Please login first");
        return;
      }

      await axios.delete(`http://localhost:5000/api/users/${selectedUserId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("✅ User deleted successfully");
      alert("User deleted successfully!");

      setShowAlert(false);
      setSelectedUserId(null);

      if (onUserDeleted) {
        onUserDeleted(selectedUserId);
      }
    } catch (error) {
      console.error("❌ Delete error:", error);
      alert(error.response?.data?.error || "Failed to delete user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {showAlert && (
        <DeleteAlert
          onDelete={onDelete}
          onCancel={onCancel}
          loading={loading}
        />
      )}
      {showForm && (
        <UpdateForm
          user={selectedUser}
          onCancel={() => {
            setShowForm(false);
            setSelectedUser(null);
          }}
          onUserUpdated={onUserUpdated}
        />
      )}

      <table className="mx-auto mt-6 table-auto text-center rounded-md border-1 border-neutral-800 w-full">
        <thead>
          <tr>
            <th className="p-2 border-b-1 border-neutral-800">ID</th>
            <th className="p-2 border-b-1 border-neutral-800">Name</th>
            <th className="p-2 border-b-1 border-neutral-800">Address</th>
            <th className="p-2 border-b-1 border-neutral-800">Email</th>
            <th className="p-2 border-b-1 border-neutral-800">Phone Number</th>
            <th className="p-2 border-b-1 border-neutral-800">Subscription</th>
            <th className="p-2 border-b-1 border-neutral-800">Role</th>
            <th className="p-2 border-b-1 border-neutral-800">Classroom</th>
            <th className="p-2 border-b-1 border-neutral-800">Attendance</th>
            <th className="p-2 border-b-1 border-neutral-800">Absence</th>
            <th className="p-2 border-b-1 border-neutral-800">Actions</th>
          </tr>
        </thead>
        <tbody className="pb-2">
          {users.map((user, index) => (
            <tr key={user._id}>
              <td className="p-2 border-r-1 border-neutral-800">{index + 1}</td>
              <td className="p-2 border-r-1 border-neutral-800">{user.name}</td>
              <td className="p-2 border-r-1 border-neutral-800">
                {user.address || "N/A"}
              </td>
              <td className="p-2 border-r-1 border-neutral-800">
                {user.email}
              </td>
              <td className="p-2 border-r-1 border-neutral-800">
                {user.phone || "N/A"}
              </td>
              <td className="p-2 border-r-1 border-neutral-800">
                {user.subscriptionStatus}
              </td>
              <td className="p-2 border-r-1 border-neutral-800">{user.role}</td>
              <td className="p-2 border-r-1 border-neutral-800">
                {user.class}
              </td>
              <td className="p-2 border-r-1 border-neutral-800">
                {user.totalPresentDays || 0}
              </td>
              <td className="p-2 border-r-1 border-neutral-800">
                {user.totalAbsentDays || 0}
              </td>
              <td className="flex items-center justify-center gap-1.5 p-1.5">
                <button
                  type="button"
                  className="bg-red-500 pt-1 pb-1 pr-6 pl-6 mt-2 rounded cursor-pointer text-white hover:bg-red-600 transition"
                  onClick={() => handleDeleteClick(user._id)}
                >
                  Delete
                </button>
                <button
                  type="button"
                  className="bg-[#24ae7c] pt-1 pb-1 pr-6 pl-6 mt-2 rounded cursor-pointer text-white hover:bg-[#1e9768] transition"
                  onClick={() => handleUpdateClick(user)}
                >
                  Update
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
