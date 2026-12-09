import React, { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { createPost, updatePost } from "../Services/Post";
import { aiErrorMessage, improveIdea } from "../Services/aiService";

const STATUS_OPTIONS = [
  { value: "IDEA", label: "Idea" },
  { value: "BUILDING", label: "Building" },
  { value: "MVP_READY", label: "MVP Ready" },
  { value: "COMPLETED", label: "Completed" },
];

const PostModal = ({ open, onClose, onSave, post }) => {
  const [errorMessage, setErrorMessage] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [suggestion, setSuggestion] = useState(null);
  const [bannerImageFile, setBannerImageFile] = useState(null);
  const [bannerImagePreview, setBannerImagePreview] = useState("");
  const restructureRequest = useRef(0);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    techStack: "",
    rolesNeeded: "",
    status: "IDEA",
    teamSizeNeeded: "",
    duration: "",
    githubUrl: "",
    demoUrl: "",
    bannerImage: "",
    tags: "",
  });

  useEffect(() => {
    restructureRequest.current += 1;
    setErrorMessage("");
    setAiError("");
    setSuggestion(null);
    setAiLoading(false);
    setBannerImageFile(null);

    if (post) {
      setFormData({
        title: post.title || "",
        description: post.description || "",
        techStack: post.techStack?.join(", ") || "",
        rolesNeeded: post.rolesNeeded?.join(", ") || "",
        status: post.status || "IDEA",
        teamSizeNeeded: post.teamSizeNeeded || "",
        duration: post.duration || "",
        githubUrl: post.githubUrl || "",
        demoUrl: post.demoUrl || "",
        bannerImage: post.bannerImage || "",
        tags: post.tags?.join(", ") || "",
      });
    } else {
      setFormData({
        title: "",
        description: "",
        techStack: "",
        rolesNeeded: "",
        status: "IDEA",
        teamSizeNeeded: "",
        duration: "",
        githubUrl: "",
        demoUrl: "",
        bannerImage: "",
        tags: "",
      });
    }
  }, [open, post]);

  useEffect(() => {
    if (!bannerImageFile) {
      setBannerImagePreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(bannerImageFile);
    setBannerImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [bannerImageFile]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleBannerImageChange = (e) => {
    setBannerImageFile(e.target.files?.[0] ?? null);
    setErrorMessage("");
  };

  const handleRestructure = async () => {
    if (aiLoading) return;
    if (!formData.title.trim() && !formData.description.trim()) {
      setAiError("Write a rough idea first, then restructure it.");
      return;
    }

    const requestId = ++restructureRequest.current;
    setAiLoading(true);
    setAiError("");
    setSuggestion(null);

    try {
      const result = await improveIdea({
        title: formData.title,
        description: formData.description,
      });
      if (requestId !== restructureRequest.current) return;
      setSuggestion(result);
    } catch (error) {
      if (requestId !== restructureRequest.current) return;
      console.error("Idea restructure failed:", error);
      setAiError(aiErrorMessage(error));
    } finally {
      if (requestId === restructureRequest.current) {
        setAiLoading(false);
      }
    }
  };

  const applySuggestion = () => {
    setFormData((current) => ({
      ...current,
      title: (suggestion?.title ?? "").slice(0, 150),
      description: (suggestion?.description ?? "").slice(0, 2000),
    }));
    setSuggestion(null);
    setAiError("");
  };

  const convertToArray = (value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const payload = new FormData();
    payload.append("title", formData.title);
    payload.append("description", formData.description);
    payload.append("status", formData.status);
    payload.append("teamSizeNeeded", String(Number(formData.teamSizeNeeded)));
    payload.append("duration", formData.duration);
    payload.append("githubUrl", formData.githubUrl);
    payload.append("demoUrl", formData.demoUrl);
    convertToArray(formData.techStack).forEach((value) =>
      payload.append("techStack", value)
    );
    convertToArray(formData.rolesNeeded).forEach((value) =>
      payload.append("rolesNeeded", value)
    );
    convertToArray(formData.tags).forEach((value) =>
      payload.append("tags", value)
    );
    if (bannerImageFile) payload.append("file", bannerImageFile);

    try {
      if (post) {
        await updatePost(post.id, payload);
      } else {
        await createPost(payload);
      }

      onSave();
      onClose();
    } catch (error) {
      setErrorMessage(
        error?.response?.data?.message ||
          "Unable to create post."
      );
    }
  };

  if (!open) return null;

  return (
    <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-5">

      <div role="dialog" aria-modal="true" aria-label={post ? "Edit idea" : "Share an idea"} className="modal-panel w-full max-w-3xl p-6 max-h-[90vh] overflow-y-auto">

        <h2 className="text-2xl font-bold mb-6">
          {post ? "Edit Idea" : "Share an Idea"}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          <input
            name="title"
            placeholder="Project Title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border rounded-xl p-3"
            required
          />

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="post-idea-description" className="text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Describe your idea
              </label>
              <button
                type="button"
                onClick={handleRestructure}
                disabled={aiLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-violet-700 hover:to-indigo-700 disabled:cursor-wait disabled:opacity-60"
              >
                <Sparkles size={14} />
                {aiLoading ? "Restructuring..." : "Restructure with AI"}
              </button>
            </div>
            <textarea
              id="post-idea-description"
              name="description"
              placeholder="Describe your idea..."
              rows={5}
              value={formData.description}
              onChange={handleChange}
              className="w-full border rounded-xl p-3"
              required
            />
            {aiError && (
              <p role="alert" className="mt-2 text-sm text-rose-600 dark:text-rose-400">
                {aiError}
              </p>
            )}
            {suggestion && (
              <div className="mt-3 rounded-2xl border border-violet-200 bg-violet-50/80 p-4 dark:border-violet-900 dark:bg-violet-950/20">
                <p className="text-xs font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">
                  Suggested restructure
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                  {suggestion.title}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-zinc-300">
                  {suggestion.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={applySuggestion}
                    className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-violet-700"
                  >
                    Apply restructure
                  </button>
                  <button
                    type="button"
                    onClick={() => setSuggestion(null)}
                    className="rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:bg-white dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Discard
                  </button>
                </div>
              </div>
            )}
          </div>

          <input
            name="techStack"
            placeholder="React, Spring Boot, MySQL..."
            value={formData.techStack}
            onChange={handleChange}
            className="w-full border rounded-xl p-3"
          />

          <input
            name="rolesNeeded"
            placeholder="Frontend Developer, UI Designer..."
            value={formData.rolesNeeded}
            onChange={handleChange}
            className="w-full border rounded-xl p-3"
          />

          <div className="grid md:grid-cols-3 gap-4">

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="border rounded-xl p-3"
            >
              {STATUS_OPTIONS.map((item) => (
                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>
              ))}
            </select>

            <input
              type="number"
              name="teamSizeNeeded"
              placeholder="Team Size"
              value={formData.teamSizeNeeded}
              onChange={handleChange}
              className="border rounded-xl p-3"
            />

            <input
              name="duration"
              placeholder="2 Months"
              value={formData.duration}
              onChange={handleChange}
              className="border rounded-xl p-3"
            />

          </div>

          <input
            name="githubUrl"
            placeholder="GitHub URL"
            value={formData.githubUrl}
            onChange={handleChange}
            className="w-full border rounded-xl p-3"
          />

          <input
            name="demoUrl"
            placeholder="Demo URL"
            value={formData.demoUrl}
            onChange={handleChange}
            className="w-full border rounded-xl p-3"
          />

          <label className="block space-y-2 text-sm font-medium text-slate-700 dark:text-zinc-300">
            Idea image
            <input
              type="file"
              name="file"
              accept="image/*"
              onChange={handleBannerImageChange}
              className="w-full border rounded-xl p-3"
            />
          </label>
          {(bannerImagePreview || formData.bannerImage) && (
            <img
              src={bannerImagePreview || formData.bannerImage}
              alt="Idea image preview"
              className="max-h-48 w-full rounded-xl object-cover"
            />
          )}

          <input
            name="tags"
            placeholder="AI, React, Startup..."
            value={formData.tags}
            onChange={handleChange}
            className="w-full border rounded-xl p-3"
          />

          {errorMessage && (
            <div className="bg-red-50 text-red-600 border border-red-200 rounded-lg p-3">
              {errorMessage}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">

            <button
              type="button"
              onClick={onClose}
              className="border rounded-xl px-5 py-2 hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="bg-sky-600 text-white rounded-xl px-5 py-2 hover:bg-sky-700"
            >
              {post ? "Update Post" : "Share Idea"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
};

export default PostModal;