import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import api from "../../api/client";

const schema = z.object({
  title: z.string().min(1, "Title required"),
  description: z.string().min(1, "Description required"),
  dueDate: z.string().min(1, "Due date required"),
});

export default function AssignmentModal({ assignment, onClose, onSuccess }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: assignment
      ? {
          title: assignment.title,
          description: assignment.description,
          dueDate: assignment.dueDate.split("T")[0],
        }
      : {},
  });

  const onSubmit = async (data) => {
    if (assignment) {
      await api.put(`/assignments/${assignment._id}`, data);
    } else {
      await api.post("/assignments", data);
    }
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-bold mb-4">
          {assignment ? "Edit" : "Create"} Assignment
        </h3>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input
            {...register("title")}
            placeholder="Title"
            className="w-full px-3 py-2 border rounded"
          />
          {errors.title && (
            <p className="text-red-500 text-sm">{errors.title.message}</p>
          )}

          <textarea
            {...register("description")}
            rows={3}
            placeholder="Description"
            className="w-full px-3 py-2 border rounded"
          />
          {errors.description && (
            <p className="text-red-500 text-sm">{errors.description.message}</p>
          )}

          <input
            {...register("dueDate")}
            type="date"
            className="w-full px-3 py-2 border rounded"
          />
          {errors.dueDate && (
            <p className="text-red-500 text-sm">{errors.dueDate.message}</p>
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
              {assignment ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
