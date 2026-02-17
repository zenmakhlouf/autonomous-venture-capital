import { useCallback, useEffect, useState } from "react";
import { getProjects, searchProjects } from "../services/api.js";
import { fallbackProjects } from "../services/mockData.js";

const useProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [offline, setOffline] = useState(false);

  const loadProjects = useCallback(
    async (query = "") => {
      setLoading(true);
      setError(null);
      try {
        const response = query ? await searchProjects(query) : await getProjects();
        setProjects(response);
        setOffline(false);
      } catch (err) {
        setError(err.message || "Unable to reach the backend service.");
        if (query) {
          const normalized = query.toLowerCase();
          setProjects(
            fallbackProjects.filter(
              (project) =>
                project.name.toLowerCase().includes(normalized) ||
                project.category.toLowerCase().includes(normalized),
            ),
          );
        } else {
          setProjects(fallbackProjects);
        }
        setOffline(true);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  return {
    projects,
    loading,
    error,
    offline,
    reload: loadProjects,
  };
};

export default useProjects;
