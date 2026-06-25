import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import NexorithmLogo from "./NexorithmLogo";
import { backgroundVideo } from "../constants/visuals";
import { useAuth } from "../context/useAuth";

const navItems = [
  { to: "/", label: "Home", end: true },
  { to: "/interview", label: "Practice Lab", end: false },
];

function navLinkClass({ isActive }) {
  return isActive ? "liquid-nav-link liquid-nav-link-active" : "liquid-nav-link";
}

export default function AppShell({ children, eyebrow, title, subtitle, action }) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = () => {
    signOut();
    navigate("/auth", { replace: true });
  };

  return (
    <div className="shell-layout">
      <div className="shell-bg" aria-hidden="true">
        <video className="shell-bg-video" src={backgroundVideo} autoPlay muted loop playsInline />
        <div className="shell-bg-tint" />
        <div className="shell-bg-gradient" />
        <div className="liquid-orb liquid-orb-a" />
        <div className="liquid-orb liquid-orb-b" />
        <div className="liquid-orb liquid-orb-c" />
      </div>

      <div className="shell-content font-[var(--font-body)] text-[var(--color-text)]">
        <div className="mx-auto max-w-[1280px] px-5 pt-4 sm:px-8 sm:pt-5">
          <header className="liquid-glass liquid-glass-bar">
            <NexorithmLogo asLink />

            <nav className="liquid-nav hidden md:inline-flex" aria-label="Main navigation">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="hidden items-center gap-2 md:flex">
              <button type="button" onClick={handleSignOut} className="liquid-btn liquid-btn-ghost">
                <LogOut size={16} />
                Sign out
              </button>
            </div>

            <button
              type="button"
              className="liquid-btn liquid-btn-ghost grid size-11 place-items-center p-0 md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
          </header>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                className="fixed inset-0 z-40 bg-[rgba(25,40,55,0.35)] backdrop-blur-[4px] md:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
              />
              <motion.aside
                className="fixed right-0 top-0 z-50 flex h-[100dvh] w-[min(88vw,360px)] flex-col p-6 liquid-glass-strong md:hidden"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.45 }}
              >
                <div className="flex items-center justify-between">
                  <NexorithmLogo />
                  <button type="button" className="liquid-btn liquid-btn-ghost grid size-10 place-items-center p-0" onClick={() => setMobileOpen(false)}>
                    <X size={20} />
                  </button>
                </div>
                <div className="my-6 h-px bg-[#192837]/10" />
                <nav className="liquid-nav flex flex-col gap-1">
                  {navItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) => `${navLinkClass({ isActive })} w-full`}
                      onClick={() => setMobileOpen(false)}
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </nav>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleSignOut();
                  }}
                  className="liquid-btn liquid-btn-ghost mt-auto w-full justify-center"
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="mx-auto max-w-[1280px] px-5 pb-10 pt-6 sm:px-8 sm:pb-14">
          <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              {eyebrow && <p className="liquid-chip liquid-glass mb-4">{eyebrow}</p>}
              <h1
                className="mb-3 text-[clamp(1.75rem,4vw,2.75rem)] leading-tight tracking-[-0.01em] text-[#192837]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                {title}
              </h1>
              {subtitle && <p className="max-w-xl text-sm leading-relaxed text-[#192837]/75 sm:text-base">{subtitle}</p>}
            </div>
            {action}
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}
