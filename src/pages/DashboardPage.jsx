import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRightCircle, Bot, BrainCircuit, Network, Sparkles } from "lucide-react";
import AppShell from "../components/AppShell";
import PracticeHistorySection from "../components/PracticeHistorySection";

const highlights = [
  {
    icon: BrainCircuit,
    title: "Adaptive problem context",
    detail: "Questions matched to your target company and topic so every session feels intentional.",
  },
  {
    icon: Bot,
    title: "Interviewer-style prompts",
    detail: "Three focused technical questions calibrated to the difficulty you choose.",
  },
  {
    icon: Network,
    title: "Hints when you need them",
    detail: "Reveal structured hints and model answers after you've pushed your own reasoning.",
  },
];

const steps = [
  "Pick a company and topic you want to drill.",
  "Generate a fresh set of interview-caliber questions.",
  "Work through hints only when you need a nudge.",
  "Compare your approach with the model answer.",
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (index) => ({
    opacity: 1,
    y: 0,
    transition: { delay: index * 0.08, duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function DashboardPage() {
  return (
    <AppShell
      eyebrow="Your workspace"
      title="Ready to practice."
      subtitle="Jump into a focused interview session or explore how Nexorithm shapes each practice run."
    >
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)] lg:items-stretch">
        <motion.div
          className="liquid-card liquid-glass-strong sm:p-8 p-6"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0}
        >
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-accent)]">Start here</p>
          <h2 className="mb-3 text-2xl font-black leading-tight text-[#192837]" style={{ fontFamily: "var(--font-heading)" }}>
            Build your next interview session.
          </h2>
          <p className="mb-6 max-w-lg text-sm leading-relaxed text-[#192837]/70">
            Nexorithm blends problem retrieval with AI-generated prompts so each run feels like a real technical screen.
          </p>
          <Link to="/interview" className="liquid-btn liquid-btn-primary no-underline px-6 py-4">
            Open practice lab
            <ArrowRightCircle size={20} />
          </Link>
        </motion.div>

        <motion.div
          className="liquid-card liquid-glass relative hidden min-h-[280px] lg:block"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={1}
        >
          <motion.div
            className="absolute left-1/2 top-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#7342E2]/40"
            animate={{ scale: [1, 1.12, 1], rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          />
          <div className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#192837] text-white shadow-[0_16px_45px_rgba(25,40,55,0.28)]">
            <Sparkles size={28} />
          </div>
          {highlights.map((item, index) => {
            const Icon = item.icon;
            const positions = ["left-5 top-5", "right-5 top-16", "left-10 bottom-5"];
            return (
              <motion.div
                key={item.title}
                className={`absolute ${positions[index]} flex max-w-[200px] items-center gap-3 rounded-2xl px-4 py-3 text-xs font-semibold text-[#192837] liquid-glass`}
                animate={{ y: [0, -8, 0] }}
                transition={{ delay: index * 0.25, duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Icon size={16} />
                {item.title}
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        {highlights.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.article
              key={item.title}
              className="liquid-card liquid-glass"
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={index + 2}
            >
              <div className="liquid-icon-wrap mb-4">
                <Icon size={20} />
              </div>
              <h3 className="mb-2 text-base font-black text-[#192837]">{item.title}</h3>
              <p className="text-sm leading-relaxed text-[#192837]/65">{item.detail}</p>
            </motion.article>
          );
        })}
      </section>

      <motion.section
        className="liquid-card liquid-glass-strong mt-6 sm:p-8 p-6"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={5}
      >
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-accent)]">How it works</p>
        <h2 className="mb-6 text-2xl font-black text-[#192837]" style={{ fontFamily: "var(--font-heading)" }}>
          From setup to debrief in four steps.
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {steps.map((step, index) => (
            <div key={step} className="liquid-step">
              <span className="liquid-step-num">{index + 1}</span>
              <p>{step}</p>
            </div>
          ))}
        </div>
      </motion.section>

      <PracticeHistorySection />
    </AppShell>
  );
}
