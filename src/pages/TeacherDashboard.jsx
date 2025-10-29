import { useEffect, useState } from "react";
import api from "../api/client";
import DashboardLayout from "../components/Layout/DashboardLayout";
import AssignmentModal from "../components/Modals/AssignmentModal";
import SubmissionsModal from "../components/Modals/SubmissionsModal";
import { Plus, Edit, Trash2, Eye } from "lucide-react";

export default function TeacherDashboard() {
  const [assignments, setAssignments] = useState([]);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submissionsModal, setSubmissionsModal] = useState(null);

  const limit = 6;

  const load = async () => {
    const res = await api.get(
      `/assignments/my?page=${page}&limit=${limit}&status=${filter}`
    );
    setAssignments(res.data.assignments);
    setTotal(res.data.total);
  };

  useEffect(() => {
    load();
  }, [filter, page]);

  const handleStatus = async (id, status) => {
    await api.patch(`/assignments/${id}/status`, { status });
    load();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete draft?")) {
      await api.delete(`/assignments/${id}`);
      load();
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Teacher Dashboard</h2>
        <button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" /> <span>New Assignment</span>
        </button>
      </div>

      {/* Filter Buttons */}
      <div className="flex space-x-2 mb-6">
        {["all", "draft", "published", "completed"].map((s) => (
          <button
            key={s}
            onClick={() => {
              setFilter(s);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg font-medium ${
              filter === s ? "bg-blue-600 text-white" : "bg-white border"
            }`}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {/* Assignment Cards */}
      {assignments.length === 0 ? (
        <div className="text-center text-gray-600 py-10 bg-white rounded-lg shadow">
          {filter === "all" && <p>No assignments found.</p>}
          {filter === "draft" && <p>No draft assignments found.</p>}
          {filter === "published" && <p>No published assignments found.</p>}
          {filter === "completed" && <p>No completed assignments found.</p>}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {assignments.map((a) => (
            <div key={a._id} className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between mb-3">
                <h3 className="font-semibold text-lg">{a.title}</h3>
                <span
                  className={`text-xs px-3 py-1 rounded-full ${
                    a.status === "draft"
                      ? "bg-gray-100 text-gray-700"
                      : a.status === "published"
                      ? "bg-green-100 text-green-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {a.status}
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-3">{a.description}</p>
              <p className="text-xs text-gray-500 mb-4">
                Due: {new Date(a.dueDate).toLocaleDateString()}
              </p>

              {/* Action Buttons */}
              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  {a.status === "draft" && (
                    <>
                      <button
                        onClick={() => {
                          setEditing(a);
                          setModalOpen(true);
                        }}
                      >
                        <Edit className="w-5 h-5 text-blue-600" />
                      </button>
                      <button onClick={() => handleDelete(a._id)}>
                        <Trash2 className="w-5 h-5 text-red-600" />
                      </button>
                    </>
                  )}
                  <button>
                    <Eye className="w-5 h-5 text-gray-600" />
                  </button>
                </div>

                <div className="text-right space-y-1">
                  {a.status === "draft" && (
                    <button
                      onClick={() => handleStatus(a._id, "published")}
                      className="text-green-600 text-sm"
                    >
                      Publish
                    </button>
                  )}
                  {a.status === "published" && (
                    <button
                      onClick={() => handleStatus(a._id, "completed")}
                      className="text-blue-600 text-sm"
                    >
                      Complete
                    </button>
                  )}
                  {a.status !== "draft" && (
                    <button
                      onClick={() => setSubmissionsModal(a._id)}
                      className="text-indigo-600 text-sm hover:underline block"
                    >
                      View Submissions ({a.submissionsCount})
                    </button>
                  )}
                </div>
              </div>

              {a.submissionsCount > 0 && (
                <div className="mt-3 pt-3 border-t text-sm text-gray-600">
                  {a.submissionsCount} submission
                  {a.submissionsCount > 1 ? "s" : ""}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > limit && (
        <div className="flex justify-center mt-8 space-x-2">
          {Array.from({ length: Math.ceil(total / limit) }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`px-3 py-1 rounded ${
                page === i + 1 ? "bg-blue-600 text-white" : "bg-white border"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* Modals */}
      {modalOpen && (
        <AssignmentModal
          assignment={editing}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          onSuccess={load}
        />
      )}

      {submissionsModal && (
        <SubmissionsModal
          assignmentId={submissionsModal}
          onClose={() => setSubmissionsModal(null)}
        />
      )}
    </DashboardLayout>
  );
}
