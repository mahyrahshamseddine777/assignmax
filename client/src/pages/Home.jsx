import { useState } from "react";
import UpcomingDueDates from "../components/UpcomingDueDates.jsx";
import { Link } from "react-router-dom";
import { useUser } from "../context/AuthContext.jsx";
import AssignmentList from "../components/AssignmentList.jsx";
import FolderList from "../components/FolderList.jsx";

export default function Home() {
  const { user } = useUser();
  const [filter, setFilter] = useState("ALL");
  return (
    <>
      <div className="p-2">
        <div className="w-full max-w-6xl mx-auto">
          <div className="flex between mb-1">
            <h2>Welcome, { user?.username }</h2>

            <div className="flex gap-2">
            <Link to="/dashboard/add">
              <button className="bg-grey">
              <i className="fa-regular fa-calendar-plus"></i>
            </button>
              </Link>
              <Link to="/dashboard/add/folder">
                <button>
                <i className="fa-solid fa-folder-plus"></i>
              </button>
                </Link>
            </div>
          </div>
          <div className="row gap-4 mb-2">
          <div className="flex-2">
              <div className="card">
                <div className="flex align-center between b-b-1 p-2">
                  <div className="text-sm text-bold">DASHBOARD</div>
                  <div className="filter-field">
                    <i className="fa-solid fa-filter select-icon"></i>
                    <select
                      id="filter"
                      value={filter}
                      onChange={(event) => setFilter(event.target.value)}
                      aria-label="Filter"
                    >
                      <option value="ALL">ALL</option>
                      <option value="NOTSTARTED">NOT STARTED</option>
                      <option value="INPROGRESS">IN PROGRESS</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                  </div>
                </div>

                <AssignmentList filter={filter} />

            </div>
          </div>
          <div className="flex-1">
          <div className="card">
            <div className="b-b-1 p-2 text-sm text-bold">
              UPCOMING DUE DATES
            </div>
            <div className="p-2">
              <UpcomingDueDates />
            </div>
            </div>
          </div>
          </div>
          <div className="row gap-4">
          <div className="flex-1">
              <div className="card">
                <div className="flex align-center between b-b-1 p-2">
                  <div className="text-sm text-bold">FOLDER(S)</div>
                </div>
                  <FolderList />
            </div>
          </div>
          </div>
        </div>
      </div>
    </>
  );
}
