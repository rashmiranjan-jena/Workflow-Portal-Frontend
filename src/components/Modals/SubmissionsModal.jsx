import { useEffect, useState } from "react";
import api from "../../api/client";
import { format } from "date-fns";
import { CheckCircle, Clock, User, X } from "lucide-react";

export default function SubmissionsModal({ assignmentId, onClose }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      const res = await api.get(`/submissions/assignment/${assignmentId}`);
      setSubmissions(res.data);
    } catch (err) {
      setError("Failed to load submissions");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markReviewed = async (id) => {
    try {
      await api.patch(`/submissions/${id}/review`);
      load();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
  }, [assignmentId]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-screen overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
          <h3 className="text-xl font-bold">Student Submissions</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <p className="text-center text-gray-500">Loading submissions...</p>
          ) : error ? (
            <p className="text-center text-red-500">{error}</p>
          ) : submissions.length === 0 ? (
            <p className="text-center text-gray-500">No submissions yet.</p>
          ) : (
            <div className="space-y-6">
              {submissions.map((sub) => (
                <div key={sub._id} className="border rounded-lg p-5 bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center space-x-3">
                      <User className="w-6 h-6 text-blue-600" />
                      <div>
                        <p className="font-semibold text-lg">
                          {sub.student.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {sub.student.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {sub.reviewed ? (
                        <span className="flex items-center text-green-600 text-sm font-medium">
                          <CheckCircle className="w-5 h-5 mr-1" /> Reviewed
                        </span>
                      ) : (
                        <button
                          onClick={() => markReviewed(sub._id)}
                          className="text-blue-600 text-sm hover:underline font-medium"
                        >
                          Mark as Reviewed
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded border mb-3">
                    <p className="text-gray-800 whitespace-pre-wrap">
                      {sub.answer}
                    </p>
                  </div>

                  <div className="flex items-center text-sm text-gray-500">
                    <Clock className="w-4 h-4 mr-1" />
                    Submitted on{" "}
                    {format(new Date(sub.createdAt), "MMM d, yyyy 'at' h:mm a")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
