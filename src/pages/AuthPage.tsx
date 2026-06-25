import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRightCircle,
  Bot,
  BrainCircuit,
  Fingerprint,
  LockKeyhole,
  Menu,
  Network,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import Button from "../components/Button";
import FormField from "../components/FormField";
import Notice from "../components/Notice";
import { useAuth } from "../context/useAuth";
import { useAsyncAction } from "../hooks/useAsyncAction";
import { api } from "../services/api";
import { passwordLabel, passwordScore } from "../utils/validation";
import NexorithmLogo from "../components/NexorithmLogo";
import { backgroundVideo } from "../constants/visuals";

const navItems = ["Lab", "Questions", "Signals", "Progress", "Help"];

const views = {
  signIn: "signIn",
  signUp: "signUp",
  otp: "otp",
  forgot: "forgot",
  reset: "reset",
} as const;

type View = (typeof views)[keyof typeof views];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: index * 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get("token") || "";
  const navigate = useNavigate();
  const { isAuthenticated, signIn: signInUser } = useAuth();
  const { loading, error, run, reset: resetError } = useAsyncAction();
  const [view, setView] = useState<View>(tokenFromUrl ? views.reset : views.signIn);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [signIn, setSignIn] = useState({ email: "", password: "" });
  const [signUp, setSignUp] = useState({
    first_name: "",
    last_name: "",
    username: "",
    email: "",
    password: "",
    password_confirm: "",
  });
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetPassword, setResetPassword] = useState({
    token: tokenFromUrl,
    new_password: "",
    password_confirm: "",
  });

  const signUpScore = useMemo(() => passwordScore(signUp.password), [signUp.password]);
  const resetScore = useMemo(() => passwordScore(resetPassword.new_password), [resetPassword.new_password]);

  useEffect(() => {
    if (!tokenFromUrl) return;
    setResetPassword((current) => ({ ...current, token: tokenFromUrl }));
    setView(views.reset);
  }, [tokenFromUrl]);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const switchView = (nextView: View) => {
    setView(nextView);
    setMessage("");
    resetError();
  };

  const submitSignIn = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(async () => {
      await signInUser(signIn);
      navigate("/", { replace: true });
    });
  };

  const submitSignUp = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(async () => {
      await api.signUp(signUp);
      setPendingEmail(signUp.email);
      setMessage("Account created. Check your inbox for the six digit OTP.");
      setView(views.otp);
    });
  };

  const submitOtp = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(async () => {
      await api.verifyOtp({ email: pendingEmail, otp_code: otpCode });
      setMessage("Email verified. You can sign in now.");
      setView(views.signIn);
    });
  };

  const resendOtp = () => {
    run(async () => {
      await api.resendOtp({ email: pendingEmail });
      setMessage("A fresh OTP is on its way.");
    });
  };

  const submitForgot = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(async () => {
      await api.forgotPassword({ email: forgotEmail });
      setMessage("If that email exists, a reset link will arrive shortly.");
    });
  };

  const submitReset = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (resetPassword.new_password !== resetPassword.password_confirm) return;
    run(async () => {
      await api.resetPassword({
        token: resetPassword.token,
        new_password: resetPassword.new_password,
      });
      setMessage("Password updated. Sign in with the new one.");
      setResetPassword({ token: "", new_password: "", password_confirm: "" });
      if (searchParams.has("token")) {
        searchParams.delete("token");
        setSearchParams(searchParams, { replace: true });
      }
      setView(views.signIn);
    });
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden font-[var(--font-body)] text-[var(--color-text)]">
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src={backgroundVideo}
        autoPlay
        muted
        loop
        playsInline
      />
      <div className="absolute inset-0 bg-[#e7ddd7]/55" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_24%,rgba(115,66,226,0.18),transparent_32%),linear-gradient(90deg,rgba(242,242,238,0.94)_0%,rgba(242,242,238,0.78)_48%,rgba(242,242,238,0.35)_100%)]" />

      <nav className="relative z-10 mx-auto flex max-w-[1280px] items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
        <NexorithmLogo />
        <div className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <a key={item} href="#auth-panel" className="text-sm font-medium opacity-80 transition hover:opacity-100">
              {item}
            </a>
          ))}
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <button
            className="rounded-full bg-[var(--color-accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_24px_rgba(115,66,226,0.24)] transition hover:brightness-110"
            onClick={() => switchView(views.signUp)}
          >
            Start For Free
          </button>
          <button
            className="rounded-full bg-[var(--color-login-bg)] px-5 py-2.5 text-sm font-semibold text-[#192837] transition hover:brightness-95"
            onClick={() => switchView(views.signIn)}
          >
            Sign In
          </button>
        </div>
        <button className="grid size-11 place-items-center rounded-full bg-[#F2F2EE] md:hidden" onClick={() => setMobileOpen(true)}>
          <Menu size={22} />
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen && <MobileMenu onClose={() => setMobileOpen(false)} switchView={switchView} />}
      </AnimatePresence>

      <section className="relative z-10 mx-auto grid min-h-[calc(100vh-82px)] max-w-[1280px] grid-cols-1 items-center gap-8 px-5 pb-8 pt-[clamp(40px,8vw,72px)] sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(380px,460px)]">
        <div className="max-w-[620px]">
          <motion.p
            className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/40 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] shadow-[0_16px_40px_rgba(25,40,55,0.08)] backdrop-blur-md"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
          >
            <Sparkles size={15} />
            AI interview prep engine
          </motion.p>
          <motion.h1
            className="mb-6 max-w-[560px] text-[clamp(1.65rem,5vw,3rem)] leading-[1.05] tracking-[-0.01em] text-[#192837]"
            style={{ fontFamily: "var(--font-heading)" }}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
          >
            <InlineIcon icon={Zap} /> Unlock Interview Mastery with Adaptive AI Practice{" "}
            <InlineIcon icon={LockKeyhole} /> Built for Serious Developers <InlineIcon icon={Fingerprint} />
          </motion.h1>
          <motion.p
            className="max-w-[560px] text-[clamp(0.9rem,2.5vw,1.1rem)] leading-[1.65] opacity-80"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={1}
          >
            Skip random prep. Nexorithm turns your target company, topic, and difficulty into structured interview
            questions with hints, answers, and backend-powered problem context.
          </motion.p>
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={2} className="mt-9 flex flex-wrap gap-4">
            <motion.button
              className="flex min-w-[210px] items-center justify-between gap-8 rounded-[50px] bg-[var(--color-accent)] px-6 py-[17px] text-[clamp(0.9rem,2vw,1rem)] font-semibold text-white shadow-[0_4px_24px_rgba(115,66,226,0.28)]"
              whileHover={{ scale: 1.04, filter: "brightness(1.1)" }}
              whileTap={{ scale: 0.96 }}
              onClick={() => switchView(views.signUp)}
            >
              Start Practicing
              <ArrowRightCircle size={20} />
            </motion.button>
            <motion.a
              href="#auth-panel"
              className="flex min-w-[180px] items-center justify-center rounded-[50px] bg-[#F2F2EE]/80 px-6 py-[17px] text-sm font-semibold text-[#192837] backdrop-blur-md"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              Open account
            </motion.a>
          </motion.div>
          <InterviewSignalVisual />
        </div>

        <motion.section
          id="auth-panel"
          className="rounded-[28px] border border-white/55 bg-white/70 p-5 shadow-[0_28px_80px_rgba(25,40,55,0.18)] backdrop-blur-2xl sm:p-7"
          initial={{ opacity: 0, x: 36, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ delay: 0.35, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow">Nexorithm Access</p>
          <h2 className="mb-3 text-[clamp(1.6rem,3vw,2.35rem)] leading-tight" style={{ fontFamily: "var(--font-heading)" }}>
            {copyFor(view).title}
          </h2>
          <p className="text-sm text-[#192837]/70">{copyFor(view).subtitle}</p>
          <Notice tone="success">{message}</Notice>
          <Notice tone="error">{error}</Notice>
          {renderAuthForm({
            view,
            loading,
            signUpScore,
            resetScore,
            tokenFromUrl,
            signIn,
            setSignIn,
            signUp,
            setSignUp,
            otpCode,
            setOtpCode,
            pendingEmail,
            setPendingEmail,
            forgotEmail,
            setForgotEmail,
            resetPassword,
            setResetPassword,
            showPassword,
            setShowPassword,
            showConfirm,
            setShowConfirm,
            switchView,
            submitSignIn,
            submitSignUp,
            submitOtp,
            resendOtp,
            submitForgot,
            submitReset,
          })}
        </motion.section>
      </section>
    </main>
  );
}

function renderAuthForm(props: any) {
  const {
    view,
    loading,
    signUpScore,
    resetScore,
    tokenFromUrl,
    signIn,
    setSignIn,
    signUp,
    setSignUp,
    otpCode,
    setOtpCode,
    pendingEmail,
    setPendingEmail,
    forgotEmail,
    setForgotEmail,
    resetPassword,
    setResetPassword,
    showPassword,
    setShowPassword,
    showConfirm,
    setShowConfirm,
    switchView,
    submitSignIn,
    submitSignUp,
    submitOtp,
    resendOtp,
    submitForgot,
    submitReset,
  } = props;

  if (view === views.signIn) {
    return (
      <form onSubmit={submitSignIn} className="form-stack">
        <FormField label="Email" type="email" value={signIn.email} onChange={(event: any) => setSignIn((current: any) => ({ ...current, email: event.target.value }))} placeholder="you@example.com" required />
        <FormField
          label="Password"
          type={showPassword ? "text" : "password"}
          value={signIn.password}
          onChange={(event: any) => setSignIn((current: any) => ({ ...current, password: event.target.value }))}
          placeholder="Your password"
          required
          right={<button type="button" className="field-action" onClick={() => setShowPassword((value: boolean) => !value)}>{showPassword ? "Hide" : "Show"}</button>}
        />
        <button type="button" className="text-button align-right" onClick={() => switchView(views.forgot)}>Forgot password?</button>
        <Button type="submit" loading={loading}>Sign in</Button>
        <Button type="button" variant="secondary" onClick={() => switchView(views.signUp)}>Create account</Button>
      </form>
    );
  }

  if (view === views.signUp) {
    return (
      <form onSubmit={submitSignUp} className="form-stack">
        <div className="two-column">
          <FormField label="First name" value={signUp.first_name} onChange={(event: any) => setSignUp((current: any) => ({ ...current, first_name: event.target.value }))} required />
          <FormField label="Last name" value={signUp.last_name} onChange={(event: any) => setSignUp((current: any) => ({ ...current, last_name: event.target.value }))} required />
        </div>
        <FormField label="Username" value={signUp.username} onChange={(event: any) => setSignUp((current: any) => ({ ...current, username: event.target.value }))} required />
        <FormField label="Email" type="email" value={signUp.email} onChange={(event: any) => setSignUp((current: any) => ({ ...current, email: event.target.value }))} required />
        <FormField
          label="Password"
          type={showPassword ? "text" : "password"}
          value={signUp.password}
          onChange={(event: any) => setSignUp((current: any) => ({ ...current, password: event.target.value }))}
          hint={`Strength: ${passwordLabel(signUpScore)}`}
          required
          right={<button type="button" className="field-action" onClick={() => setShowPassword((value: boolean) => !value)}>{showPassword ? "Hide" : "Show"}</button>}
        />
        <div className="password-meter" aria-hidden="true"><span style={{ width: `${(signUpScore / 5) * 100}%` }} /></div>
        <FormField
          label="Confirm password"
          type={showConfirm ? "text" : "password"}
          value={signUp.password_confirm}
          onChange={(event: any) => setSignUp((current: any) => ({ ...current, password_confirm: event.target.value }))}
          required
          right={<button type="button" className="field-action" onClick={() => setShowConfirm((value: boolean) => !value)}>{showConfirm ? "Hide" : "Show"}</button>}
        />
        <Button type="submit" loading={loading}>Create account</Button>
        <Button type="button" variant="secondary" onClick={() => switchView(views.signIn)}>Back to sign in</Button>
      </form>
    );
  }

  if (view === views.otp) {
    return (
      <form onSubmit={submitOtp} className="form-stack">
        <FormField label="Email" type="email" value={pendingEmail} onChange={(event: any) => setPendingEmail(event.target.value)} required />
        <FormField label="OTP code" inputMode="numeric" value={otpCode} onChange={(event: any) => setOtpCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" required />
        <Button type="submit" loading={loading} disabled={otpCode.length !== 6}>Verify email</Button>
        <Button type="button" variant="secondary" onClick={resendOtp} loading={loading}>Resend OTP</Button>
        <button type="button" className="text-button" onClick={() => switchView(views.signIn)}>Back to sign in</button>
      </form>
    );
  }

  if (view === views.forgot) {
    return (
      <form onSubmit={submitForgot} className="form-stack">
        <FormField label="Email" type="email" value={forgotEmail} onChange={(event: any) => setForgotEmail(event.target.value)} required />
        <Button type="submit" loading={loading}>Send reset link</Button>
        <button type="button" className="text-button" onClick={() => switchView(views.signIn)}>Back to sign in</button>
      </form>
    );
  }

  const resetMismatch =
    resetPassword.password_confirm.length > 0 &&
    resetPassword.new_password !== resetPassword.password_confirm;

  return (
    <form onSubmit={submitReset} className="form-stack">
      {!tokenFromUrl && (
        <FormField
          label="Reset token"
          value={resetPassword.token}
          onChange={(event: any) => setResetPassword((current: any) => ({ ...current, token: event.target.value }))}
          required
        />
      )}
      <FormField
        label="New password"
        type={showPassword ? "text" : "password"}
        value={resetPassword.new_password}
        onChange={(event: any) => setResetPassword((current: any) => ({ ...current, new_password: event.target.value }))}
        hint={`Strength: ${passwordLabel(resetScore)}`}
        required
        right={<button type="button" className="field-action" onClick={() => setShowPassword((value: boolean) => !value)}>{showPassword ? "Hide" : "Show"}</button>}
      />
      <div className="password-meter" aria-hidden="true"><span style={{ width: `${(resetScore / 5) * 100}%` }} /></div>
      <FormField
        label="Confirm password"
        type={showConfirm ? "text" : "password"}
        value={resetPassword.password_confirm}
        onChange={(event: any) => setResetPassword((current: any) => ({ ...current, password_confirm: event.target.value }))}
        hint={resetMismatch ? "Passwords do not match." : undefined}
        required
        right={<button type="button" className="field-action" onClick={() => setShowConfirm((value: boolean) => !value)}>{showConfirm ? "Hide" : "Show"}</button>}
      />
      <Button type="submit" loading={loading} disabled={resetMismatch || !resetPassword.token}>
        Update password
      </Button>
      <button type="button" className="text-button" onClick={() => switchView(views.signIn)}>Back to sign in</button>
    </form>
  );
}

function InlineIcon({ icon: Icon }: { icon: typeof Zap }) {
  return <Icon className="relative top-[-2px] mx-1 inline-block align-middle text-[#192837]" size={24} strokeWidth={2.4} />;
}

function MobileMenu({ onClose, switchView }: { onClose: () => void; switchView: (view: View) => void }) {
  return (
    <>
      <motion.div
        className="fixed inset-0 z-40 bg-[rgba(25,40,55,0.35)] backdrop-blur-[4px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.aside
        className="fixed right-0 top-0 z-50 flex h-[100dvh] w-[min(88vw,360px)] flex-col bg-[#CFC8C5] p-6 shadow-[-12px_0_48px_rgba(25,40,55,0.18)]"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.45 }}
      >
        <div className="flex items-center justify-between">
          <NexorithmLogo />
          <button className="grid size-10 place-items-center rounded-full bg-[#F2F2EE]" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <div className="my-6 h-px bg-[#192837]/15" />
        <div className="grid gap-4">
          {navItems.map((item, index) => (
            <motion.a
              href="#auth-panel"
              key={item}
              className="text-2xl font-black text-[#192837]"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.18 + index * 0.07 }}
              onClick={onClose}
            >
              {item}
            </motion.a>
          ))}
        </div>
        <div className="mt-auto grid gap-3">
          <button className="rounded-full bg-[var(--color-accent)] px-5 py-3 font-semibold text-white" onClick={() => { switchView(views.signUp); onClose(); }}>Start For Free</button>
          <button className="rounded-full bg-[#F2F2EE] px-5 py-3 font-semibold text-[#192837]" onClick={() => { switchView(views.signIn); onClose(); }}>Sign In</button>
        </div>
      </motion.aside>
    </>
  );
}

function InterviewSignalVisual() {
  const items = [
    { icon: BrainCircuit, label: "RAG-matched problem context" },
    { icon: Bot, label: "FAANG-style interviewer prompt" },
    { icon: Network, label: "Structured hints and answers" },
  ];

  return (
    <motion.div
      className="relative mt-12 hidden h-[220px] max-w-[560px] overflow-hidden rounded-[28px] border border-white/50 bg-white/35 p-5 shadow-[0_28px_70px_rgba(25,40,55,0.12)] backdrop-blur-xl sm:block"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.55, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="absolute left-1/2 top-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#7342E2]/40"
        animate={{ scale: [1, 1.12, 1], rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      />
      <div className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#192837] text-white shadow-[0_16px_45px_rgba(25,40,55,0.28)]">
        <Sparkles size={28} />
      </div>
      {items.map((item, index) => {
        const Icon = item.icon;
        const positions = ["left-5 top-5", "right-5 top-16", "left-16 bottom-5"];
        return (
          <motion.div
            key={item.label}
            className={`absolute ${positions[index]} flex items-center gap-3 rounded-2xl bg-[#F2F2EE]/80 px-4 py-3 text-sm font700 text-[#192837] shadow-[0_12px_32px_rgba(25,40,55,0.12)] backdrop-blur-md`}
            animate={{ y: [0, -8, 0] }}
            transition={{ delay: index * 0.25, duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <Icon size={18} />
            {item.label}
          </motion.div>
        );
      })}
    </motion.div>
  );
}

function copyFor(view: View) {
  const content = {
    [views.signIn]: {
      title: "Welcome back.",
      subtitle: "Sign in and jump straight into your AI interview lab.",
    },
    [views.signUp]: {
      title: "Create your practice vault.",
      subtitle: "Verify your email and start generating tailored technical interview sessions.",
    },
    [views.otp]: {
      title: "Verify your email.",
      subtitle: "Enter the six digit code from your inbox to activate your account.",
    },
    [views.forgot]: {
      title: "Recover access.",
      subtitle: "Request a reset link without revealing whether the email exists.",
    },
    [views.reset]: {
      title: "Set a new password.",
      subtitle: "Choose a strong replacement password to finish resetting your account.",
    },
  };
  return content[view];
}
