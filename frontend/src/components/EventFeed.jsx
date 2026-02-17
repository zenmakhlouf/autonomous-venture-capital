import React from "react";
import PropTypes from "prop-types";

const formatTimestamp = (iso) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
};

const truncate = (value, limit = 160) => {
  if (!value) return "";
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return text.length > limit ? `${text.slice(0, limit)}…` : text;
};

const headlineForEvent = (event) => {
  const { type, data = {} } = event || {};
  switch (type) {
    case "crew_run_started":
      return data.message || "Crew run started";
    case "crew_run_completed":
      return data.status === "success" ? "Crew run completed" : "Crew run finished";
    case "crew_run_failed":
      return "Crew run failed";
    case "agent_execution_started":
      return `Agent started task`;
    case "agent_execution_completed":
      return "Agent completed task";
    case "agent_reasoning":
      return "Agent reasoning update";
    case "tool_usage_started":
      return `Tool call • ${data.tool_name}`;
    case "tool_usage_finished":
      return `Tool call finished • ${data.tool_name}`;
    case "fallback_triggered":
      return "Fallback triggered";
    case "fallback_failed":
      return "Fallback failed";
    case "api_call":
      return `API ${data.direction === "response" ? "response" : "request"} • ${data.tool}`;
    case "api_call_failed":
      return `API call failed • ${data.tool}`;
    case "project_created":
    case "project_created_by_agent":
      return `Project registered`;
    case "investment_made":
    case "investment_confirmed":
      return `Investment recorded`;
    case "investment_heuristic_selection":
      return "Heuristic investment plan";
    case "investment_heuristic_failed":
      return "Heuristic investment failed";
    case "investment_payload_invalid":
      return "Invalid investment payload";
    default:
      return type || "Event";
  }
};

const renderDetails = (event) => {
  const { type, data = {} } = event || {};
  if (type === "agent_reasoning") {
    return <p className="mt-2 whitespace-pre-wrap text-slate-200">{truncate(data.logs || data.message, 2000)}</p>;
  }
  if (type === "agent_execution_started") {
    return <p className="mt-2 text-slate-200">{truncate(data.task_description || "Task started", 280)}</p>;
  }
  if (type === "agent_execution_completed") {
    return <p className="mt-2 text-slate-200">{truncate(data.output_preview, 280)}</p>;
  }
  if (type === "tool_usage_started") {
    return (
      <p className="mt-2 text-slate-300">
        Arguments:
        <span className="ml-1 text-slate-200">{truncate(JSON.stringify(data.tool_args), 220)}</span>
      </p>
    );
  }
  if (type === "tool_usage_finished") {
    return (
      <p className="mt-2 text-slate-300">
        Result:
        <span className="ml-1 text-slate-200">{truncate(data.output_preview, 220)}</span>
      </p>
    );
  }
  if (type === "api_call_failed") {
    return <p className="mt-2 text-red-300">{data.error}</p>;
  }
  if (type === "fallback_triggered" || type === "investment_heuristic_selection") {
    return <p className="mt-2 text-slate-200">{truncate(data.reflection || JSON.stringify(data.payload), 280)}</p>;
  }
  if (type === "project_created" || type === "project_created_by_agent" || type === "investment_confirmed" || type === "investment_made") {
    return (
      <pre className="mt-2 max-h-44 overflow-auto rounded-xl bg-slate-800/70 px-3 py-2 text-xs text-slate-100">
        {JSON.stringify(data, null, 2)}
      </pre>
    );
  }
  if (type === "api_call") {
    return (
      <pre className="mt-2 max-h-44 overflow-auto rounded-xl bg-slate-800/70 px-3 py-2 text-xs text-slate-100">
        {JSON.stringify(data, null, 2)}
      </pre>
    );
  }
  return null;
};

const EventFeed = ({ events, connected }) => {
  return (
    <section className="flex h-full flex-col rounded-3xl bg-slate-900 text-slate-100 shadow-xl">
      <header className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold">Live Agent Events</h2>
          <p className="text-xs text-slate-400">Streaming from backend event bus</p>
        </div>
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
            connected ? "bg-emerald-500/20 text-emerald-200" : "bg-slate-700 text-slate-300"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`} />
          {connected ? "Connected" : "Reconnecting..."}
        </span>
      </header>
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {events.length === 0 ? (
          <p className="text-sm text-slate-400">Waiting for agent activity…</p>
        ) : (
          <ul className="space-y-3 text-sm">
            {events.map((event, idx) => {
              const headline = headlineForEvent(event);
              const agentRole = event?.data?.agent_role;
              const phase = event?.data?.phase;
              return (
                <li
                  key={`${event.timestamp || idx}-${event?.type || idx}`}
                  className="rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-emerald-300">{headline}</span>
                      {agentRole && (
                        <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-300">
                          {agentRole}
                        </span>
                      )}
                      {phase && (
                        <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] uppercase tracking-wide text-indigo-200">
                          {phase}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500">{formatTimestamp(event.timestamp)}</span>
                  </div>
                  {renderDetails(event)}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
};

EventFeed.propTypes = {
  events: PropTypes.arrayOf(PropTypes.object).isRequired,
  connected: PropTypes.bool.isRequired,
};

export default EventFeed;
