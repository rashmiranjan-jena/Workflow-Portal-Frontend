import { useEffect, useState } from "react";
import api from "../api/client";
import DashboardLayout from "../components/Layout/DashboardLayout";
import SubmissionModal from "../components/Modals/SubmissionModal";
import { CheckCircle, Send } from "lucide-react";

export default function StudentDashboard() {
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 3;

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const [assignRes, subRes] = await Promise.all([
        api.get(`/assignments/published?page=${page}&limit=${itemsPerPage}`),
        api.get("/submissions/my"),
      ]);

      setAssignments(assignRes.data.assignments || []);
      setTotalPages(assignRes.data.pages || 1);
      setSubmissions(subRes.data.submissions || subRes.data);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(currentPage);
  }, [currentPage]);

  const hasSubmitted = (id) => submissions.some((s) => s.assignment._id === id);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <DashboardLayout>
      <h2 className="text-2xl font-bold mb-6">Student Dashboard</h2>

      {loading ? (
        <p className="text-gray-500 text-center">Loading assignments...</p>
      ) : assignments.length === 0 ? (
        <div className="text-center text-gray-600 bg-gray-50 py-10 rounded-lg shadow-sm">
          <p className="text-lg font-medium">No assignments found.</p>
          <p className="text-sm text-gray-500 mt-2">
            Check back later for new assignments.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {assignments.map((a) => {
              const submitted = hasSubmitted(a._id);
              return (
                <div key={a._id} className="bg-white p-5 rounded-lg shadow">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold">{a.title}</h3>
                    {submitted && (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                  <p className="text-gray-600 text-sm">{a.description}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Due: {new Date(a.dueDate).toLocaleDateString()}
                  </p>

                  <button
                    onClick={() => {
                      setSelected(a);
                      setModalOpen(true);
                    }}
                    className={`mt-4 w-full py-2 rounded-lg flex items-center justify-center ${
                      submitted
                        ? "bg-gray-100 text-gray-700"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    {submitted ? (
                      "View Submission"
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" /> Submit
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center mt-8 space-x-2">
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => handlePageChange(index + 1)}
                  className={`px-3 py-1 rounded-md border ${
                    currentPage === index + 1
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {modalOpen && selected && (
        <SubmissionModal
          assignment={selected}
          existing={submissions.find((s) => s.assignment._id === selected._id)}
          onClose={() => {
            setModalOpen(false);
            setSelected(null);
          }}
          onSuccess={() => load(currentPage)}
        />
      )}
    </DashboardLayout>
  );
}
