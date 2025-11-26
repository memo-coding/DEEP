"use client";

import { useState } from "react";
// import DeleteAlert from "./DeleteAlert";

function UserRow({ name, address, subscribe, classroom, phoneNumber }) {
  const [showAlert, setShowAlert] = useState(false);
  return (
    <>
      {/* {showAlert && <DeleteAlert />} */}
              <tr>
                <td>1</td>
                <td>John Doe</td>
                <td>123 Main St</td>
                <td>user@school.edu</td>
                <td>+201009418973</td>
                <td>Paid</td>
                <td>First Grade</td>
                <td>15</td>
                <td>10</td>
                <td>user</td>
                <td className="flex justify-between items-center">
                  <button
                    type="submit"
                    className="bg-red-500 pt-1 pb-1 pr-6 pl-6 mt-2 rounded cursor-pointer text-white  hover:bg-red-600 transition"
                  >
                    Delete
                  </button>
                   <button
                    type="submit"
                    className="bg-[#24ae7c] pt-1 pb-1 pr-6 pl-6 mt-2 rounded cursor-pointer text-white  hover:bg-[#1e9768] transition"
                  >
                    Update
                  </button>
                </td>
              </tr>
    </>
  );
}

export default UserRow;