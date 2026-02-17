import React, { useState } from "react";
import PropTypes from "prop-types";

const initialState = {
  title: "",
  description: "",
  funding_goal: "",
  category: "",
};

const ProjectCreateForm = ({ onSubmit, isSubmitting }) => {
  const [formData, setFormData] = useState(initialState);
  const [localError, setLocalError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "funding_goal" ? value.replace(/[^0-9.]/g, "") : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalError("");
    const { title, description, funding_goal, category } = formData;
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const parsedFundingGoal = parseFloat(funding_goal);

    if (!trimmedTitle || !trimmedDescription) {
      setLocalError("Title and description are required.");
      return;
    }

    if (!Number.isFinite(parsedFundingGoal) || parsedFundingGoal <= 0) {
      setLocalError("Funding goal must be a positive number.");
      return;
    }

    const success = await onSubmit({
      title: trimmedTitle,
      description: trimmedDescription,
      funding_goal: parsedFundingGoal,
      category: category.trim(),
    });

    if (success) {
      setFormData(initialState);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl border border-dashed border-slate-300 bg-white/70 p-6 shadow-inner dark:border-slate-700 dark:bg-slate-900/50"
    >
      <div className="flex flex-col gap-3">
        <label className="text-sm font-medium text-slate-600 dark:text-slate-300" htmlFor="title">
          Project title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          placeholder="Eg. Neural Supply Chain Co-Pilot"
          value={formData.title}
          onChange={handleChange}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          disabled={isSubmitting}
          required
        />
      </div>
      <div className="flex flex-col gap-3">
        <label className="text-sm font-medium text-slate-600 dark:text-slate-300" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          placeholder="Describe your product, traction, and why backers should care."
          value={formData.description}
          onChange={handleChange}
          rows={4}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          disabled={isSubmitting}
          required
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-slate-600 dark:text-slate-300" htmlFor="funding_goal">
            Funding goal (USD)
          </label>
          <input
            id="funding_goal"
            name="funding_goal"
            type="text"
            inputMode="decimal"
            placeholder="500000"
            value={formData.funding_goal}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            disabled={isSubmitting}
            required
          />
        </div>
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-slate-600 dark:text-slate-300" htmlFor="category">
            Category (optional)
          </label>
          <input
            id="category"
            name="category"
            type="text"
            placeholder="AI, fintech, robotics..."
            value={formData.category}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            disabled={isSubmitting}
          />
        </div>
      </div>
      {localError && <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{localError}</p>}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-full border border-brand bg-brand px-6 py-2 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:border-brand-dark hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Submitting..." : "Publish project"}
        </button>
      </div>
    </form>
  );
};

ProjectCreateForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  isSubmitting: PropTypes.bool,
};

ProjectCreateForm.defaultProps = {
  isSubmitting: false,
};

export default ProjectCreateForm;
