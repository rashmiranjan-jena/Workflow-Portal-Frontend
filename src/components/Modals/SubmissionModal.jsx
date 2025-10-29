import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import api from "../../api/client";

const schema = z.object({
  answer: z.string().min(10, "Answer must be at least 10 characters"),
});

export default function SubmissionModal({
  assignment,
  existing,
  onClose,
  onSuccess,
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: existing ? { answer: existing.answer } : {},
  });

  const onSubmit = async (data) => {
    await api.post("/submissions", {
      assignmentId: assignment._id,
      answer: data.answer,
    });
    onSuccess();
    onClose();
  };

  const isView = !!existing;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-screen overflow-y-auto">
        <h3 className="text-lg font-bold">{assignment.title}</h3>
        <p className="text-gray-600 mt-2">{assignment.description}</p>
        <p className="text-sm text-gray-500">
          Due: {new Date(assignment.dueDate).toLocaleDateString()}
        </p>

        {!isView ? (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <textarea
              {...register("answer")}
              rows={8}
              className="w-full p-3 border rounded-lg"
              placeholder="Your answer..."
            />
            {errors.answer && (
              <p className="text-red-500 text-sm">{errors.answer.message}</p>
            )}
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded"
              >
                Submit
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6">
            <p className="font-medium mb-2">Your Answer:</p>
            <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap">
              {existing.answer}
            </div>
            {existing.reviewed && (
              <p className="mt-2 text-green-600 text-sm">Reviewed by teacher</p>
            )}
            <button
              onClick={onClose}
              className="mt-4 w-full px-4 py-2 border rounded"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
