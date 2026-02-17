import React from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@heroicons/react/24/outline";

const Hero = () => {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-hero-gradient px-6 py-16 shadow-soft sm:px-10 lg:px-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.35),_transparent_55%)]" />
      <div className="relative z-10 flex flex-col gap-6 text-white sm:w-3/4">
        <span className="inline-flex w-fit rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em]">
          Next-Gen Funding
        </span>
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
          AI-Powered Crowdfunding Platform
        </h1>
        <p className="text-lg text-white/80 sm:text-xl">
          Match visionary founders with autonomous investors. Blend human insight and AI intelligence to accelerate
          funding decisions for the world&apos;s boldest software ventures.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-base font-semibold text-brand shadow-lg transition hover:-translate-y-1 hover:bg-slate-100"
          >
            View Projects
            <ArrowRightIcon className="h-5 w-5" />
          </Link>
          <span className="text-sm text-white/70">
            Funding volume ↑ 240% thanks to agentic diligence workflows.
          </span>
        </div>
      </div>
    </section>
  );
};

export default Hero;
