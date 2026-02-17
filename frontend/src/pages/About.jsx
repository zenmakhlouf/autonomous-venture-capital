import React from "react";

const About = () => {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-white/80 p-8 shadow-soft dark:bg-slate-900/70">
        <h2 className="text-3xl font-semibold text-slate-900 dark:text-white">Funding for Humans + Agents</h2>
        <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
          The AI Crowdfund demo showcases how human investors and autonomous agents can co-create conviction around early
          stage software startups. FastAPI powers the decision engine while this React dashboard renders a clean, data-rich
          experience for dealmakers.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        {[
          {
            title: "Agentic diligence",
            body: "AI agents scan repos, product telemetry, and customer feedback to generate risk-adjusted scores in minutes.",
          },
          {
            title: "Human storytelling",
            body: "Founders upload narrative decks and milestone videos so capital partners understand the mission instantly.",
          },
          {
            title: "Community alignment",
            body: "Smart vesting and milestone attestations keep angels, institutions, DAOs, and operators aligned from day one.",
          },
        ].map((item) => (
          <article key={item.title} className="rounded-2xl border border-slate-200 bg-white/70 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/60">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{item.title}</h3>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{item.body}</p>
          </article>
        ))}
      </section>

      <section className="rounded-3xl border border-brand/10 bg-brand/10 p-8 text-center shadow-inner dark:border-brand/30 dark:bg-brand/20">
        <h3 className="text-2xl font-semibold text-brand dark:text-brand-light">Bring this workflow to your fund</h3>
        <p className="mt-3 text-sm text-brand/80 dark:text-brand-light/80">
          Integrate the FastAPI backend with your existing deal pipeline, or plug in custom scoring models through your
          agent framework of choice.
        </p>
      </section>
    </div>
  );
};

export default About;
