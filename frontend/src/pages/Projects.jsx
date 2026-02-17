import React, { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard.jsx";
import InvestModal from "../components/InvestModal.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import useProjects from "../hooks/useProjects.js";
import ProjectCreateForm from "../components/ProjectCreateForm.jsx";
import {
  invest as investRequest,
  createProject as createProjectRequest,
  deleteProject as deleteProjectRequest,
} from "../services/api.js";
import { useToast } from "../context/ToastContext.jsx";

const Projects = () => {
  const { projects, loading, error, offline, reload } = useProjects();
  const { addToast } = useToast();
  const [query, setQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [role, setRole] = useState("investor");
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (role !== "investor") {
      setSelectedProject(null);
    }
  }, [role]);

  const roleCopy =
    role === "investor"
      ? {
          title: "Dealroom",
          description: "Scout the most promising AI-native software startups and deploy capital in seconds.",
        }
      : {
          title: "Founder control center",
          description: "Draft campaigns, publish them instantly, and prune inactive concepts on demand.",
        };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    reload(query.trim());
  };

  const handleRoleChange = (nextRole) => {
    if (nextRole !== role) {
      setRole(nextRole);
    }
  };

  const handleInvest = async (amount) => {
    if (!selectedProject) return;
    if (amount <= 0) {
      addToast({
        type: "error",
        title: "Invalid amount",
        message: "Please enter an investment amount greater than zero.",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const receipt = await investRequest(selectedProject.id, amount);
      const totalValue = Number(receipt.new_total);
      const totalLabel = Number.isFinite(totalValue) ? totalValue.toLocaleString() : receipt.new_total;
      addToast({
        type: "success",
        title: "Investment confirmed",
        message: `Transaction ${receipt.tx_id} • Total raised $${totalLabel}`,
      });
      setSelectedProject(null);
      reload(query.trim());
    } catch (err) {
      addToast({
        type: "error",
        title: "Investment failed",
        message: err.message || "We could not reach the backend. Try again shortly.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateProject = async (payload) => {
    setIsCreating(true);
    try {
      const created = await createProjectRequest(payload);
      addToast({
        type: "success",
        title: "Project published",
        message: `${created.name} is now live in the marketplace.`,
      });
      await reload(query.trim());
      return true;
    } catch (err) {
      addToast({
        type: "error",
        title: "Creation failed",
        message: err.message || "We could not publish your project. Try again shortly.",
      });
      return false;
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteProject = async (project) => {
    setDeletingId(project.id);
    try {
      await deleteProjectRequest(project.id);
      addToast({
        type: "success",
        title: "Project removed",
        message: `${project.name} has been withdrawn.`,
      });
      await reload(query.trim());
    } catch (err) {
      addToast({
        type: "error",
        title: "Removal failed",
        message: err.message || "We could not reach the backend. Try again shortly.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="space-y-10">
      <div className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-4">
            <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1 shadow-inner dark:border-slate-700 dark:bg-slate-800/70">
              <button
                type="button"
                onClick={() => handleRoleChange("investor")}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  role === "investor"
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                Investor tools
              </button>
              <button
                type="button"
                onClick={() => handleRoleChange("entrepreneur")}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  role === "entrepreneur"
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                Entrepreneur tools
              </button>
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">{roleCopy.title}</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{roleCopy.description}</p>
            </div>
          </div>
          <form onSubmit={handleSearchSubmit} className="w-full sm:w-80">
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 shadow-sm focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/20 dark:border-slate-700 dark:bg-slate-800">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="h-5 w-5 text-slate-400"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 105.5 5.5a7.5 7.5 0 0011.15 11.15z"
                />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name or category"
                className="w-full bg-transparent text-sm text-slate-600 outline-none dark:text-slate-200"
              />
            </div>
          </form>
        </div>
        {offline && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-1.5 text-xs font-medium text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">
            Offline mode — showing curated fallback data
          </div>
        )}
      </div>

      {role === "entrepreneur" && (
        <ProjectCreateForm onSubmit={handleCreateProject} isSubmitting={isCreating} />
      )}

      {loading && <LoadingSpinner />}

      {!loading && error && projects.length === 0 ? (
        <ErrorState message={error} onRetry={() => reload(query.trim())} />
      ) : (
        !loading &&
        (projects.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onInvest={role === "investor" ? () => setSelectedProject(project) : undefined}
                onDelete={() => handleDeleteProject(project)}
                mode={role === "entrepreneur" ? "entrepreneur" : "investor"}
                isDeleting={deletingId === project.id}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white/50 p-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300">
            We couldn&apos;t find projects for “{query}”. Try adjusting your filters or explore the latest deals on the home
            page.
          </div>
        ))
      )}

      {role === "investor" && (
        <InvestModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onConfirm={handleInvest}
          isSubmitting={isSubmitting}
        />
      )}
    </section>
  );
};

export default Projects;
