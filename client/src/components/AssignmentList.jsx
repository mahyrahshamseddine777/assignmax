import { useState, useEffect } from "react";
import { useUser } from "../context/AuthContext.jsx";
import { Link } from "react-router-dom";

export default function AssignmentList({ filter = "ALL" }) {
  const { user } = useUser();
  const [assignList, setAssignList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) {
      setAssignList([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchAssignments = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(
            `/api/getAssignmentList?user=${user.id}`,
            {
              method: "GET",
              credentials: "include",
              signal: controller.signal
            }
        );

        if (!res.ok) {
          throw new Error("Unable to load assignments.");
        }

        const data = await res.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid assignment data.");
        }

        setAssignList(data);

      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchAssignments();

    return () => controller.abort();
  }, [user?.id]);

  const filteredAssignments =
      filter === "ALL"
          ? assignList
          : assignList.filter(
              assignment => assignment.status === filter
          );

  if (loading) {
    return <div className="p-2">Loading assignments...</div>;
  }

  if (error) {
    return (
        <div className="p-2">
          <div className="error message" role="alert">
            {error}
          </div>
        </div>
    );
  }

  return (
      <div className="p-2">
        <div className="grid grid-cols-1 md-grid-cols-2 lg-grid-cols-3 gap-4">

          {filteredAssignments.length === 0 && (
              <div className="text-muted">
                No assignments found.
              </div>
          )}

          {filteredAssignments.map((assignment) => (
              <Link
                  to={`/assignment/${assignment.id}`}
                  key={assignment.id}
              >
                <div className="card flex-1">

                  {assignment.status === "NOTSTARTED" && (
                      <div className="bg-grey text-white w-full text-center p-4 rounded-top-md text-lg">
                        <i className="fa-solid fa-file"></i>
                      </div>
                  )}

                  {assignment.status === "INPROGRESS" && (
                      <div className="bg-yellow text-white w-full text-center p-4 rounded-top-md text-lg">
                        <i className="fa-solid fa-hourglass"></i>
                      </div>
                  )}

                  {assignment.status === "COMPLETED" && (
                      <div className="bg-green text-white w-full text-center p-4 rounded-top-md text-lg">
                        <i className="fa-solid fa-circle-check"></i>
                      </div>
                  )}

                  <div className="p-1 w-full">
                    <div className="flex align-center between">
                      <div className="text-sm w-half truncate">
                        {assignment.title}
                      </div>

                      <div className="text-xs text-muted text-bold">
                        <i className="fa-solid fa-calendar-days"></i>
                        {" "}
                        {assignment.dueDate}
                      </div>
                    </div>
                  </div>

                </div>
              </Link>
          ))}

        </div>
      </div>
  );
}