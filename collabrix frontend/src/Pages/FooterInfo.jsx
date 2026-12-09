import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../Components/Navbar";

const FooterInfo = () => {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;

    const sectionId = decodeURIComponent(location.hash.slice(1));
    window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, [location.hash]);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#FDFBD4] px-4 py-10 dark:bg-black">
        <div className="mx-auto max-w-4xl">
          <header className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-wide text-sky-600 dark:text-sky-400">
              Collabrix
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
              Help &amp; Information
            </h1>
            <p className="mt-3 text-sm text-slate-600 dark:text-zinc-400">
              Learn about the platform, find help, and review important information.
            </p>
          </header>

          <div className="space-y-5">
            <section
              id="about"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                About Collabrix
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-zinc-400">
                Collabrix helps students and creators share ideas, discover
                projects, find collaborators, and work together in project
                spaces.
              </p>
            </section>

            <section
              id="accessibility"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Accessibility
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-zinc-400">
                The app uses labeled controls and keyboard-accessible navigation
                in its main workflows. If you run into an accessibility barrier,
                contact the team responsible for your Collabrix deployment.
              </p>
            </section>

            <section
              id="help"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Help Center
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-zinc-400">
                Explore projects and ideas, manage your own work, connect with
                other members, and message accepted connections. Project
                workspaces include discussions, tasks, files, and member tools.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-sky-700 dark:text-sky-400">
                <Link to="/explore" className="hover:underline">
                  Explore projects
                </Link>
                <Link to="/ideas" className="hover:underline">
                  My ideas
                </Link>
                <Link to="/project" className="hover:underline">
                  My projects
                </Link>
                <Link to="/Connection" className="hover:underline">
                  Connections
                </Link>
              </div>
            </section>

            <section
              id="privacy"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Privacy &amp; Terms
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-zinc-400">
                This app page does not replace an official privacy policy or
                terms of service. Sharing an idea or project makes it available
                to the connections you select. Avoid sharing sensitive
                information, and only upload content you own or have permission
                to share. Ask the team responsible for your deployment for its
                official policies.
              </p>
            </section>

            <section
              id="ad-choices"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Ad Choices
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-zinc-400">
                Ad preference controls are not currently available in Collabrix.
                If this changes, the controls will be provided here.
              </p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
};

export default FooterInfo;
