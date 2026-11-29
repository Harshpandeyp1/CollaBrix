import React, { useCallback, useEffect, useState } from "react";
import { CalendarDays, Check, LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";
import api from "../../Services/api";
import { getProfile } from "../../Services/Profile";
import MemberPicker from "./MemberPicker";

const emptyForm = {
  title: "",
  description: "",
  dueDate: "",
  assigneeType: "INDIVIDUAL",
  assigneeIds: [],
};

const getMilestones = (response) => {
  const data = response?.data ?? response;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.milestones)) return data.milestones;
  return [];
};

const getMilestoneId = (milestone) => milestone.id ?? milestone.milestoneId;

const getAssigneeIds = (milestone) => {
  const assignees = milestone.assigneeIds ?? milestone.assignees ?? [];
  if (Array.isArray(assignees)) {
    return assignees
      .map((assignee) =>
        typeof assignee === "object"
          ? assignee.userId ?? assignee.id
          : assignee
      )
      .filter((id) => id != null)
      .map(String);
  }
  return milestone.assigneeId == null ? [] : [String(milestone.assigneeId)];
};

const getAssigneeNames = (milestone) => {
  const assignees = milestone.assignees ?? milestone.assignedMembers ?? [];
  if (Array.isArray(assignees)) {
    return assignees
      .map((assignee) =>
        typeof assignee === "string"
          ? assignee
          : assignee.fullName || assignee.username
      )
      .filter(Boolean);
  }
  return milestone.assigneeUsername ? [milestone.assigneeUsername] : [];
};

const formatDate = (date) => {
  if (!date) return "No due date";
  const parsedDate = new Date(`${String(date).slice(0, 10)}T00:00:00`);
  return Number.isNaN(parsedDate.getTime())
    ? "No due date"
    : parsedDate.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
};

const isMilestoneAchieved = (milestone) =>
  milestone.status === "ACHIEVED" || milestone.achieved === true || Boolean(milestone.achievedAt);

const isMilestoneOverdue = (milestone) => {
  if (!milestone.dueDate || isMilestoneAchieved(milestone)) return false;
  const dueDate = new Date(`${String(milestone.dueDate).slice(0, 10)}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return !Number.isNaN(dueDate.getTime()) && dueDate < today;
};

const Milestones = ({ projectId, ownerId, ownerUsername }) => {
  const [milestones, setMilestones] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [achievingIds, setAchievingIds] = useState({});
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchMilestones = useCallback(async () => {
    setError("");
    try {
      const response = await api.get(`/playground/${projectId}/milestones`);
      setMilestones(getMilestones(response.data));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to load milestones."
      );
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    let active = true;
    fetchMilestones();
    getProfile()
      .then((profile) => {
        if (active) setCurrentUser(profile);
      })
      .catch(() => {
        if (active) setCurrentUser(null);
      });

    return () => {
      active = false;
    };
  }, [fetchMilestones]);

  const currentUserId = currentUser?.id ?? currentUser?.userId;
  const isOwner =
    ownerId != null && currentUserId != null
      ? String(ownerId) === String(currentUserId)
      : Boolean(
          ownerUsername &&
            currentUser?.username &&
            ownerUsername.replace(/^@/, "").toLowerCase() ===
              currentUser.username.replace(/^@/, "").toLowerCase()
        );
  const canMarkAchieved = (milestone) =>
    currentUserId != null &&
    getAssigneeIds(milestone).includes(String(currentUserId));

  const openCreateForm = () => {
    setEditingMilestone(null);
    setForm({ ...emptyForm, assigneeIds: [] });
    setError("");
    setFormOpen(true);
  };

  const openEditForm = (milestone) => {
    setEditingMilestone(milestone);
    setForm({
      title: milestone.title ?? "",
      description: milestone.description ?? "",
      dueDate: milestone.dueDate?.slice(0, 10) ?? "",
      assigneeType:
        milestone.assigneeType ??
        (getAssigneeIds(milestone).length > 1 ? "GROUP" : "INDIVIDUAL"),
      assigneeIds: getAssigneeIds(milestone),
    });
    setError("");
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditingMilestone(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || saving) return;

    const minimumAssignees = form.assigneeType === "GROUP" ? 2 : 1;
    if (form.assigneeIds.length < minimumAssignees) {
      setError(
        form.assigneeType === "GROUP"
          ? "Choose at least two members for a group milestone."
          : "Choose the member responsible for this milestone."
      );
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate || null,
      assigneeType: form.assigneeType,
      assigneeIds: form.assigneeIds.map(Number),
    };

    try {
      setSaving(true);
      setError("");
      if (editingMilestone) {
        await api.put(
          `/playground/milestones/${getMilestoneId(editingMilestone)}`,
          payload
        );
      } else {
        await api.post(`/playground/${projectId}/milestones`, payload);
      }
      setFormOpen(false);
      setEditingMilestone(null);
      setForm(emptyForm);
      await fetchMilestones();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to save milestone."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (milestone) => {
    const milestoneId = getMilestoneId(milestone);
    if (milestoneId == null || !window.confirm(`Delete “${milestone.title}”?`)) {
      return;
    }

    try {
      setError("");
      await api.delete(`/playground/milestones/${milestoneId}`);
      setMilestones((current) =>
        current.filter(
          (item) => String(getMilestoneId(item)) !== String(milestoneId)
        )
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to delete milestone."
      );
    }
  };

  const handleMarkAchieved = async (milestone) => {
    const milestoneId = getMilestoneId(milestone);
    if (
      milestoneId == null ||
      isMilestoneAchieved(milestone) ||
      achievingIds[milestoneId]
    ) {
      return;
    }

    try {
      setError("");
      setAchievingIds((current) => ({ ...current, [milestoneId]: true }));
      const response = await api.post(
        `/playground/milestones/${milestoneId}/achieve`
      );
      setMilestones((current) =>
        current.map((item) =>
          String(getMilestoneId(item)) === String(milestoneId)
            ? {
                ...item,
                ...(response.data && typeof response.data === "object"
                  ? response.data
                  : {}),
                status: "ACHIEVED",
                achieved: true,
                achievedAt:
                  response.data?.achievedAt ?? new Date().toISOString(),
              }
            : item
        )
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to mark this milestone as achieved."
      );
    } finally {
      setAchievingIds((current) => ({ ...current, [milestoneId]: false }));
    }
  };

  const sortedMilestones = [...milestones].sort((first, second) => {
    if (!first.dueDate) return 1;
    if (!second.dueDate) return -1;
    return first.dueDate.localeCompare(second.dueDate);
  });

  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
            Milestones
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Key goals and target dates for this project.
          </p>
        </div>
        {isOwner && (
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <Plus size={16} />
            Add milestone
          </button>
        )}
      </header>

      {error && (
        <div role="alert" className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          <span>{error}</span>
          <button type="button" onClick={fetchMilestones} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div role="status" className="py-16 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Loading milestones...
        </div>
      ) : sortedMilestones.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 px-6 py-14 text-center dark:border-zinc-700">
          <CalendarDays className="mx-auto text-zinc-400 dark:text-zinc-500" size={28} />
          <p className="mt-3 text-sm font-medium text-zinc-800 dark:text-zinc-200">
            No milestones yet
          </p>
          {isOwner && (
            <button
              type="button"
              onClick={openCreateForm}
              className="mt-3 text-sm font-medium text-sky-700 underline dark:text-sky-300"
            >
              Add the first milestone
            </button>
          )}
        </div>
      ) : (
        <ol className="space-y-3">
          {sortedMilestones.map((milestone) => (
            <li
              key={getMilestoneId(milestone)}
              className="flex items-start gap-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
                <CalendarDays size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-zinc-900 dark:text-white">
                  {milestone.title}
                </h3>
                {milestone.description && (
                  <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-300">
                    {milestone.description}
                  </p>
                )}
                <p className="mt-3 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <CalendarDays size={14} />
                  Due {formatDate(milestone.dueDate)}
                </p>
                <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                  {milestone.assigneeType === "GROUP" ? "Group" : "Responsible"}: {getAssigneeNames(milestone).join(", ") || "Assignee details unavailable"}
                </p>
                <p
                  className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    isMilestoneAchieved(milestone)
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                      : isMilestoneOverdue(milestone)
                        ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
                        : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                  }`}
                >
                  {isMilestoneAchieved(milestone) ? (
                    <>
                      <Check size={13} />
                      Achieved
                    </>
                  ) : isMilestoneOverdue(milestone) ? (
                    "Overdue · Not achieved"
                  ) : (
                    "Not achieved"
                  )}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {!isMilestoneAchieved(milestone) && canMarkAchieved(milestone) && (
                  <button
                    type="button"
                    onClick={() => handleMarkAchieved(milestone)}
                    disabled={Boolean(achievingIds[getMilestoneId(milestone)])}
                    aria-label={`Mark ${milestone.title} achieved`}
                    title="Mark milestone achieved and notify the owner"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-200 px-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-60 dark:border-emerald-900 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                  >
                    {achievingIds[getMilestoneId(milestone)] ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <Check size={15} />
                    )}
                    <span className="hidden sm:inline">Mark achieved</span>
                  </button>
                )}
                {isOwner && (
                  <>
                  <button
                    type="button"
                    onClick={() => openEditForm(milestone)}
                    aria-label={`Edit ${milestone.title}`}
                    title="Edit milestone"
                    className="grid h-9 w-9 place-items-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(milestone)}
                    aria-label={`Delete ${milestone.title}`}
                    title="Delete milestone"
                    className="grid h-9 w-9 place-items-center rounded-lg text-zinc-500 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}

      {formOpen && (
        <div className="modal-backdrop fixed inset-0 z-1100 flex items-center justify-center overflow-y-auto p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="milestone-form-title" className="modal-panel w-full max-w-lg p-6">
            <header className="flex items-start justify-between gap-4">
              <div>
                <h3 id="milestone-form-title" className="text-lg font-semibold text-zinc-900 dark:text-white">
                  {editingMilestone ? "Edit milestone" : "Add milestone"}
                </h3>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Set a goal and target date for the project.
                </p>
              </div>
              <button type="button" onClick={closeForm} aria-label="Close" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X size={18} />
              </button>
            </header>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="milestone-title" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Title
                </label>
                <input
                  id="milestone-title"
                  required
                  maxLength={120}
                  value={form.title}
                  onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-sky-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="milestone-description" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Description
                </label>
                <textarea
                  id="milestone-description"
                  rows={3}
                  maxLength={2000}
                  value={form.description}
                  onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                  className="w-full resize-y rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-sky-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="milestone-due-date" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Due date
                </label>
                <input
                  id="milestone-due-date"
                  type="date"
                  value={form.dueDate}
                  onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-sky-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                />
              </div>
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Responsibility
                </legend>
                <div className="mb-3 inline-flex rounded-lg border border-zinc-200 p-1 dark:border-zinc-700">
                  {[
                    { value: "INDIVIDUAL", label: "One person" },
                    { value: "GROUP", label: "Group" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={form.assigneeType === option.value}
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          assigneeType: option.value,
                          assigneeIds:
                            option.value === "INDIVIDUAL"
                              ? current.assigneeIds.slice(0, 1)
                              : current.assigneeIds,
                        }))
                      }
                      className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                        form.assigneeType === option.value
                          ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                          : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <MemberPicker
                  projectId={projectId}
                  mode={form.assigneeType === "GROUP" ? "multiple" : "single"}
                  label={
                    form.assigneeType === "GROUP"
                      ? "Choose the responsible group"
                      : "Choose the responsible person"
                  }
                  selectedIds={form.assigneeIds}
                  onChange={(assigneeIds) =>
                    setForm((current) => ({ ...current, assigneeIds }))
                  }
                />
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {form.assigneeType === "GROUP"
                    ? "Select at least two members. Only assigned members can mark it achieved."
                    : "Select one responsible member. Only that member can mark it achieved."}
                </p>
              </fieldset>
              <div className="flex justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                <button type="button" onClick={closeForm} disabled={saving} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800">
                  Cancel
                </button>
                <button type="submit" disabled={saving || !form.title.trim() || form.assigneeIds.length < (form.assigneeType === "GROUP" ? 2 : 1)} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200">
                  {saving ? "Saving..." : editingMilestone ? "Save changes" : "Create milestone"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
};

export default Milestones;