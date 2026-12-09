import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check, Loader2, UserPlus } from "lucide-react";
import Navbar from "../Components/Navbar";
import { getMyProjectInterest, getPostById, sendProjectInterest } from "../Services/Post";
import { getProjectById } from "../Services/Project";
import { getProfile } from "../Services/Profile";

const SharedItemPage = ({ itemType }) => {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [interestState, setInterestState] = useState("loading");
  const [interestError, setInterestError] = useState("");
  const [sendingInterest, setSendingInterest] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchItem = async () => {
      setLoading(true);
      setError("");

      try {
        const response =
          itemType === "POST" || itemType === "IDEA"
            ? await getPostById(itemId)
            : await getProjectById(itemId);
        const data =
          response?.data ??
          response?.post ??
          response?.project ??
          response;

        if (active) setItem(data);
      } catch (requestError) {
        console.error(`Failed to load shared ${itemType.toLowerCase()}:`, requestError);
        if (active) {
          setError(
            requestError.response?.data?.message ||
              `Unable to load this ${itemType.toLowerCase()}.`
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchItem();
    return () => {
      active = false;
    };
  }, [itemId, itemType]);

  useEffect(() => {
    if (itemType !== "PROJECT" || !item) return undefined;

    let active = true;
    setInterestState("loading");
    setInterestError("");

    Promise.all([getProfile(), getMyProjectInterest()])
      .then(([profile, interestsResponse]) => {
        if (!active) return;

        const interests = Array.isArray(interestsResponse)
          ? interestsResponse
          : interestsResponse?.data ??
            interestsResponse?.interests ??
            [];
        const projectId = item.id ?? item._id;
        const ownerId =
          item.userId ??
          item.ownerId ??
          item.createdById ??
          item.user?.id ??
          item.owner?.id ??
          item.createdBy?.id;

        if (ownerId != null && String(ownerId) === String(profile.id)) {
          setInterestState("owner");
          return;
        }

        const alreadyInterested =
          Array.isArray(interests) &&
          interests.some((interest) => {
            const interestedProjectId =
              interest.projectId ??
              interest.project?.id ??
              interest.project?._id;
            return String(interestedProjectId) === String(projectId);
          });

        setInterestState(alreadyInterested ? "interested" : "available");
      })
      .catch((requestError) => {
        console.error("Failed to load project interest status:", requestError);
        if (active) {
          setInterestState("error");
          setInterestError(
            requestError.response?.data?.message ||
              "Unable to check your project interest status."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [item, itemType]);

  const handleInterest = async () => {
    const projectId = item?.id ?? item?._id;
    if (
      projectId == null ||
      interestState !== "available" ||
      sendingInterest
    ) {
      return;
    }

    setSendingInterest(true);
    setInterestError("");

    try {
      await sendProjectInterest(projectId);
      setInterestState("interested");
    } catch (requestError) {
      console.error("Failed to send project interest:", requestError);
      setInterestError(
        requestError.response?.data?.message ||
          "Unable to send your interest. Please try again."
      );
    } finally {
      setSendingInterest(false);
    }
  };

  const techStack = Array.isArray(item?.techStack)
    ? item.techStack
    : typeof item?.techStack === "string"
      ? item.techStack.split(",").map((technology) => technology.trim()).filter(Boolean)
      : [];

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#FDFBD4] px-4 py-8 dark:bg-black">
        <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-5 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Back
          </button>

          {loading ? (
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Loading {itemType.toLowerCase()}...
            </p>
          ) : error ? (
            <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
              {error}
            </p>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                Shared {itemType.toLowerCase()}
              </p>
              <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {item?.title || `Untitled ${itemType.toLowerCase()}`}
              </h1>
              {item?.image && (
                <img
                  src={item.image}
                  alt={item.title || ""}
                  className="mt-5 max-h-96 w-full rounded-xl object-cover"
                />
              )}
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                {item?.description || item?.content || "No description available."}
              </p>
              {techStack.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {techStack.map((technology, index) => (
                    <span
                      key={`${technology}-${index}`}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700 dark:bg-zinc-800 dark:text-zinc-200"
                    >
                      {technology}
                    </span>
                  ))}
                </div>
              )}
              {itemType === "PROJECT" && (item?.githubUrl || item?.liveUrl) && (
                <div className="mt-5 flex flex-wrap gap-3">
                  {item.githubUrl && (
                    <a
                      href={item.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Source repository
                    </a>
                  )}
                  {item.liveUrl && (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Live project
                    </a>
                  )}
                </div>
              )}
              {itemType === "PROJECT" && interestState !== "owner" && (
                <div className="mt-6 border-t border-slate-100 pt-5 dark:border-zinc-800">
                  {interestState === "loading" ? (
                    <span className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-zinc-400">
                      <Loader2 size={16} className="animate-spin" />
                      Checking interest status...
                    </span>
                  ) : interestState === "interested" ? (
                    <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      <Check size={16} />
                      Interest sent
                    </span>
                  ) : interestState === "available" ? (
                    <button
                      type="button"
                      onClick={handleInterest}
                      disabled={sendingInterest}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
                    >
                      {sendingInterest ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <UserPlus size={16} />
                      )}
                      {sendingInterest ? "Sending..." : "I'm Interested"}
                    </button>
                  ) : null}
                  {interestError && (
                    <p role="alert" className="mt-3 text-sm text-rose-600 dark:text-rose-400">
                      {interestError}
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          <Link
            to="/Messages"
            className="mt-8 inline-block text-sm font-semibold text-slate-500 hover:underline dark:text-zinc-400"
          >
            Return to messages
          </Link>
        </article>
      </main>
    </>
  );
};

export default SharedItemPage;
