
import { useState, useEffect } from "react";
import { useUser } from "../context/AuthContext.jsx";
import { Link } from "react-router-dom";

// formats the date without changing the time zone
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export default function UpcomingDueDates() {
    const { user } = useUser();
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!user?.id) {
            setAssignments([]);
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
                    { signal: controller.signal }
                );

                if (!res.ok) {
                    throw new Error("Unable to load due dates");
                }

                const data = await res.json();

                if (!Array.isArray(data)) {
                    throw new Error("Invalid assignment data");
                }

                setAssignments(data);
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

    const today = new Date();
    const nextWeek = new Date();

    nextWeek.setDate(today.getDate() + 7);

    const startDate = formatDate(today);
    const endDate = formatDate(nextWeek);

    // only displays incomplete assignments due within 7 days
    const upcoming = assignments.filter((assignment) => {
        const dueDate = String(assignment.dueDate).slice(0, 10);

        return (
            /^\d{4}-\d{2}-\d{2}$/.test(dueDate) &&
            String(assignment.status).toUpperCase() !== "COMPLETED" &&
            dueDate >= startDate &&
            dueDate <= endDate
        );
    });

    // sorts assignments by the closest due date
    upcoming.sort((a, b) =>
        String(a.dueDate).localeCompare(String(b.dueDate))
    );

    if (loading) {
        return <div className="text-muted">Loading...</div>;
    }

    if (error) {
        return <div className="text-sm">{error}</div>;
    }

    return (
        <div>
            {upcoming.length === 0 && (
                <div className="text-muted text-sm">
                    No upcoming due dates.
                </div>
            )}

            {upcoming.map((assignment) => (
                <Link
                    to={`/assignment/${assignment.id}`}
                    key={assignment.id}
                >
                    <div className="b-b-1 p-2">
                        <div className="text-bold">
                            {assignment.title}
                        </div>

                        <div className="text-sm text-muted">
                            {assignment.class}
                        </div>

                        <div className="text-sm">
                            <i className="fa-solid fa-calendar-days"></i>
                            {" "}
                            {String(assignment.dueDate).slice(0, 10)}
                            {String(assignment.dueDate).slice(0, 10) === startDate
                                ? " - Due today"
                                : ""}
                        </div>
                    </div>
                </Link>
            ))}
        </div>
    );
}
