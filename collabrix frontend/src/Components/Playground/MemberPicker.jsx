import React, { useEffect, useState } from "react";
import { Check, LoaderCircle, Users } from "lucide-react";
import api from "../../Services/api";
import { getProfileImageUrl } from "../../Services/Profile";

const getMembers = (response) => {
  const data = response?.data ?? response;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.members)) return data.members;
  return [];
};

const getMemberId = (member) => member.userId ?? member.id;

const MemberPicker = ({
  projectId,
  selectedIds = [],
  mode = "single",
  onChange,
  label = "Assign members",
}) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api
      .get(`/playground/${projectId}/members`)
      .then((response) => {
        if (active) setMembers(getMembers(response.data));
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load Playground members."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  const selected = new Set(selectedIds.map(String));

  const toggleMember = (memberId) => {
    const id = String(memberId);
    if (mode === "single") {
      onChange(selected.has(id) ? [] : [id]);
      return;
    }

    onChange(
      selected.has(id)
        ? selectedIds.filter((selectedId) => String(selectedId) !== id)
        : [...selectedIds, id]
    );
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {label}
        </p>
        {mode === "single" && selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-xs font-medium text-zinc-500 underline hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <div role="status" className="flex items-center gap-2 py-4 text-sm text-zinc-500 dark:text-zinc-400">
          <LoaderCircle size={16} className="animate-spin" />
          Loading members...
        </div>
      ) : error ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          {error}
        </p>
      ) : members.length === 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-zinc-300 px-3 py-4 text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          <Users size={16} />
          No Playground members found.
        </div>
      ) : (
        <div
          role="group"
          aria-label={label}
          className="flex snap-x gap-2 overflow-x-auto pb-2 scrollbar-thin"
        >
          {members.map((member) => {
            const memberId = getMemberId(member);
            if (memberId == null) return null;

            const isSelected = selected.has(String(memberId));
            const name = member.fullName || member.username || "Playground member";
            const imageUrl = getProfileImageUrl(member);

            return (
              <button
                key={memberId}
                type="button"
                onClick={() => toggleMember(memberId)}
                aria-pressed={isSelected}
                title={member.username ? `@${member.username}` : name}
                className={`relative flex min-w-32 snap-start items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                  isSelected
                    ? "border-sky-500 bg-sky-50 ring-1 ring-sky-500/30 dark:border-sky-700 dark:bg-sky-950/40"
                    : "border-zinc-200 bg-white hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-500"
                }`}
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt=""
                    className="h-9 w-9 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                    {name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {name}
                  </span>
                  <span className="block truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                    {member.username ? `@${member.username}` : member.role || "Member"}
                  </span>
                </span>
                {isSelected && (
                  <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-sky-600 text-white">
                    <Check size={11} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MemberPicker;