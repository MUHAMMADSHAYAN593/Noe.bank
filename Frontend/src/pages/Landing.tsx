import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowRightLeft,
  FileText,
  CreditCard,
  Smartphone,
  BarChart3,
  Shield,
  CheckCircle,
  PlayCircle,
  Lock,
  Zap,
  Building2,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import BankCardVisual from "@/components/ui/BankCardVisual";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

/* ─── Navbar ─── */
function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-5xl rounded-full border border-foreground/10 px-6 py-3 flex items-center justify-between backdrop-blur-md transition-colors ${
        scrolled ? "bg-background/80" : "bg-foreground/5"
      }`}
    >
      <Link to="/" className="font-display italic text-lg text-foreground">
        ⚡ NeoBank
      </Link>

      <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
        <a href="#features" className="hover:text-foreground transition-colors">Features</a>
        <a href="#security" className="hover:text-foreground transition-colors">Security</a>
        <a href="#cards" className="hover:text-foreground transition-colors">Cards</a>
      </div>

      <div className="hidden md:flex items-center gap-3">
        <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          Sign In
        </Link>
        <Link to="/register">
          <Button size="sm" className="rounded-full bg-foreground text-background hover:bg-foreground/90">
            Open Account <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </Link>
      </div>

      <button className="md:hidden text-foreground" onClick={() => setOpen(!open)}>
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-2xl border border-border bg-background/95 backdrop-blur-xl p-6 flex flex-col gap-4 md:hidden">
          <a href="#features" className="text-muted-foreground" onClick={() => setOpen(false)}>Features</a>
          <a href="#security" className="text-muted-foreground" onClick={() => setOpen(false)}>Security</a>
          <a href="#cards" className="text-muted-foreground" onClick={() => setOpen(false)}>Cards</a>
          <hr className="border-border" />
          <Link to="/login" className="text-muted-foreground">Sign In</Link>
          <Link to="/register">
            <Button className="w-full rounded-full bg-foreground text-background">Open Account</Button>
          </Link>
        </div>
      )}
    </nav>
  );
}

/* ─── Hero ─── */
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-4">
      {/* Gradient blobs */}
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-primary/15 blur-[120px] animate-drift" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px] animate-drift" style={{ animationDelay: "-10s" }} />

      <motion.div
        className="relative z-10 text-center max-w-4xl mx-auto"
        initial="hidden"
        animate="visible"
        variants={stagger}
      >
        <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-foreground/10 bg-foreground/5 backdrop-blur-sm text-sm text-muted-foreground mb-8">
          ✦ Trusted by 10,000+ users
        </motion.div>

        <motion.h1 variants={fadeInUp} className="font-display text-5xl md:text-7xl lg:text-[80px] leading-[1.05] text-foreground">
          Banking That Moves
          <br />
          <span className="italic">As Fast As You Do</span>
        </motion.h1>

        <motion.p variants={fadeInUp} className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto">
          Open a free account in 60 seconds. Transfer money, pay bills, and manage your finances — all from one beautiful dashboard.
        </motion.p>

        <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
          <Link to="/register">
            <Button size="lg" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-8">
              Open Free Account <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Button variant="ghost" size="lg" className="rounded-full text-muted-foreground hover:text-foreground">
            <PlayCircle className="w-5 h-5 mr-2" /> See How It Works
          </Button>
        </motion.div>

        <motion.div variants={fadeInUp} className="flex items-center justify-center gap-6 mt-10 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> 256-bit SSL</span>
          <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> PKR Insured</span>
          <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> Instant Transfers</span>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ─── Card Showcase ─── */
function CardShowcase() {
  const [activeCard, setActiveCard] = useState(0);
  const cards = [
    { cardType: "DEBIT" as const, accountType: "SAVINGS" as const, holderName: "JOHN DOE", cardNumber: "•••• •••• •••• 4521", expiryDate: "02/29" },
    { cardType: "DEBIT" as const, accountType: "CURRENT" as const, holderName: "JANE SMITH", cardNumber: "•••• •••• •••• 8834", expiryDate: "11/28" },
    { cardType: "CREDIT" as const, accountType: "SAVINGS" as const, holderName: "ALEX KHAN", cardNumber: "•••• •••• •••• 7700", expiryDate: "06/30" },
  ];

  useEffect(() => {
    const timer = setInterval(() => setActiveCard((c) => (c + 1) % cards.length), 2500);
    return () => clearInterval(timer);
  }, [cards.length]);

  return (
    <section id="cards" className="py-24 px-4">
      <motion.div
        className="text-center max-w-4xl mx-auto"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
      >
        <motion.h2 variants={fadeInUp} className="font-display text-4xl md:text-5xl text-foreground">
          Cards That Work For You
        </motion.h2>
        <motion.p variants={fadeInUp} className="mt-4 text-muted-foreground text-lg">
          Debit and credit cards designed for modern banking
        </motion.p>

        <motion.div variants={fadeInUp} className="mt-12 flex justify-center">
          <div className="relative" style={{ width: 520, height: 360 }}>
            {cards.map((card, i) => (
              <motion.div
                key={i}
                className="absolute left-1/2"
                animate={{
                  x: "-50%",
                  y: i === activeCard ? 0 : i < activeCard ? -20 : 20,
                  scale: i === activeCard ? 1 : 0.92,
                  opacity: i === activeCard ? 1 : 0.4,
                  zIndex: i === activeCard ? 10 : 5 - Math.abs(i - activeCard),
                  rotateZ: i === activeCard ? 0 : (i - activeCard) * 3,
                }}
                transition={{ type: "spring", stiffness: 200, damping: 25 }}
              >
                <BankCardVisual {...card} size="lg" status="ACTIVE" />
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="flex justify-center gap-2 mt-6">
          {cards.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveCard(i)}
              className={`w-2 h-2 rounded-full transition-colors ${i === activeCard ? "bg-primary" : "bg-muted"}`}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
}

/* ─── Features Grid ─── */
const features = [
  { icon: ArrowRightLeft, title: "Instant Transfers", desc: "Send money to anyone by account number. Real-time.", span: "md:col-span-6" },
  { icon: FileText, title: "Bill Payments", desc: "LESCO, SSGC, PTCL — pay all your bills in one place.", span: "md:col-span-6" },
  { icon: CreditCard, title: "Smart Cards", desc: "Apply for debit or credit cards. Admin-approved in 24hrs.", span: "md:col-span-6" },
  { icon: Smartphone, title: "Mobile Top-Up", desc: "Top up Jazz, Telenor, Ufone, Zong, Warid instantly.", span: "md:col-span-3" },
  { icon: BarChart3, title: "Transaction History", desc: "Full immutable ledger. Every PKR accounted for.", span: "md:col-span-3" },
];

function FeaturesGrid() {
  return (
    <section id="features" className="py-24 px-4">
      <motion.div
        className="max-w-5xl mx-auto"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
      >
        <motion.h2 variants={fadeInUp} className="font-display text-4xl md:text-5xl text-foreground text-center">
          Everything a Bank Should Be
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-12">
          {features.map((f, i) => (
            <motion.div
              key={i}
              variants={fadeInUp}
              className={`${f.span} group relative rounded-2xl border border-border bg-card p-6 hover:border-primary/40 transition-colors overflow-hidden`}
            >
              {/* Glow effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-2xl"
                style={{ boxShadow: "inset 0 0 40px hsl(245 58% 61% / 0.08)" }}
              />
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-lg bg-neo-accentMuted flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

/* ─── How It Works ─── */
const steps = [
  { num: "01", title: "Create Account", desc: "Register in 60 seconds, get your account number instantly." },
  { num: "02", title: "Add Funds", desc: "Deposit PKR from anywhere. Funds available immediately." },
  { num: "03", title: "Spend & Send", desc: "Transfer to anyone, pay bills, top up mobile balances." },
];

function HowItWorks() {
  return (
    <section className="py-24 px-4">
      <motion.div
        className="max-w-5xl mx-auto"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
      >
        <motion.h2 variants={fadeInUp} className="font-display text-4xl md:text-5xl text-foreground text-center">
          How It Works
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 relative">
          {/* Connector line */}
          <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-[1px] bg-border" />

          {steps.map((s, i) => (
            <motion.div key={i} variants={fadeInUp} className="relative text-center">
              <div className="w-24 h-24 rounded-full bg-card border border-border flex items-center justify-center mx-auto relative z-10">
                <span className="font-display text-3xl text-primary">{s.num}</span>
              </div>
              <h3 className="mt-6 text-lg font-semibold text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

/* ─── Security Section ─── */
const securityBullets = [
  "Immutable transaction ledger",
  "JWT blacklisting on logout",
  "bcrypt password hashing",
  "Idempotency protection on transfers",
];

function SecuritySection() {
  return (
    <section id="security" className="py-24 px-4">
      <motion.div
        className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
      >
        <div>
          <motion.h2 variants={fadeInUp} className="font-display text-4xl md:text-5xl text-foreground leading-tight">
            Bank-Grade Security,
            <br />
            Built From Day One
          </motion.h2>
          <div className="mt-8 space-y-4">
            {securityBullets.map((b, i) => (
              <motion.div key={i} variants={fadeInUp} className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-neo-success flex-shrink-0" />
                <span className="text-muted-foreground">{b}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div variants={fadeInUp} className="flex justify-center">
          <div className="relative">
            <div className="w-32 h-32 rounded-full bg-neo-accentMuted flex items-center justify-center animate-pulse-ring">
              <Shield className="w-16 h-16 text-primary" />
            </div>
            <div className="absolute inset-0 rounded-full" style={{ boxShadow: "0 0 60px hsl(245 58% 61% / 0.2)" }} />
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ─── CTA Banner ─── */
function CTABanner() {
  return (
    <section className="py-24 px-4">
      <motion.div
        className="max-w-4xl mx-auto rounded-3xl border border-primary/20 bg-card p-12 md:p-16 text-center relative overflow-hidden"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
        style={{ boxShadow: "0 0 80px hsl(245 58% 61% / 0.1)" }}
      >
        <motion.h2 variants={fadeInUp} className="font-display text-4xl md:text-5xl text-foreground">
          Start Banking Smarter Today
        </motion.h2>
        <motion.p variants={fadeInUp} className="mt-4 text-muted-foreground">
          Free to join. No hidden fees. No minimum balance.
        </motion.p>
        <motion.div variants={fadeInUp} className="mt-8">
          <Link to="/register">
            <Button size="lg" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-10">
              Open Your Account <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ─── Footer ─── */
function Footer() {
  return (
    <footer className="border-t border-border py-12 px-4">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="font-display italic text-lg text-foreground">⚡ NeoBank</span>
          <p className="text-xs text-muted-foreground mt-1">Banking, Reimagined.</p>
        </div>
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition-colors">Features</a>
          <a href="#security" className="hover:text-foreground transition-colors">Security</a>
          <Link to="/login" className="hover:text-foreground transition-colors">Login</Link>
        </div>
      </div>
      <div className="max-w-5xl mx-auto mt-8 pt-6 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
        <span>© 2025 NeoBank. All rights reserved.</span>
        <div className="flex gap-4">
          <span className="hover:text-foreground cursor-pointer">Privacy</span>
          <span className="hover:text-foreground cursor-pointer">Terms</span>
        </div>
      </div>
    </footer>
  );
}

/* ─── Landing Page ─── */
export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <CardShowcase />
      <FeaturesGrid />
      <HowItWorks />
      <SecuritySection />
      <CTABanner />
      <Footer />
    </div>
  );
}
