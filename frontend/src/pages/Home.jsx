import React from "react";
import Hero from "../components/Hero.jsx";

const Home = () => {
  return (
    <div className="space-y-16">
      <Hero />
      <section className="grid gap-6 rounded-3xl bg-white/80 p-8 shadow-soft lg:grid-cols-3 dark:bg-slate-900/70">
        {[
          {
            title: "Curated Dealflow",
            description:
              "Machine learning scores every opportunity across traction, team velocity, and moat. Humans stay focused on conviction-building conversations.",
          },
          {
            title: "Agent Co-Investors",
            description:
              "Autonomous agents analyze product telemetry and market signals to recommend investment sizing and timing in real-time.",
          },
          {
            title: "Seamless Governance",
            description:
              "Smart contracts coordinate milestones, unlocks, and community feedback loops without sacrificing compliance or oversight.",
          },
        ].map((item) => (
          <article key={item.title} className="rounded-2xl border border-slate-200/80 bg-white/60 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800/70 dark:bg-slate-900/60">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{item.title}</h3>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
          </article>
        ))}
      </section>
    </div>
  );
};

export default Home;
