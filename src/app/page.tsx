"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Heart, Clock, Shield, Video, Mic, Ghost, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";

export default function LandingPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
        setErrorMessage(data.error || "Something went wrong.");
      }
    } catch (err) {
      setStatus("error");
      setErrorMessage("Network error. Please check your connection.");
    }
  };

  return (
    <div className="min-h-screen bg-deep-black text-soft-white selection:bg-royal-violet/30 font-sans">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-deep-black/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="text-2xl font-bold tracking-tighter flex items-center gap-2">
            <div className="w-8 h-8 bg-royal-violet rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(98,0,238,0.5)]">
              <Send className="w-5 h-5 text-white" />
            </div>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">LAST MESSAGE</span>
          </div>
          <a
            href="#waitlist"
            className="bg-royal-violet hover:bg-royal-violet/90 hover:shadow-[0_0_20px_rgba(98,0,238,0.4)] transition-all px-6 py-2 rounded-full font-medium text-sm hidden sm:block"
          >
            Join Waitlist
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        {/* Animated Background Orbs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-royal-violet/20 blur-[120px] rounded-full"
          />
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.05, 0.1, 0.05],
            }}
            transition={{ duration: 10, repeat: Infinity, delay: 1 }}
            className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-electric-green/10 blur-[100px] rounded-full"
          />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-block px-4 py-1 rounded-full border border-royal-violet/30 bg-royal-violet/10 text-royal-violet text-sm font-medium mb-8 backdrop-blur-sm"
            >
              The Future of Emotional Legacy
            </motion.span>
            <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold tracking-tight mb-8 leading-[1]">
              Don't let your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-royal-violet via-royal-violet to-electric-green animate-gradient">
                voice fade away.
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-soft-white/60 max-w-3xl mx-auto mb-16 leading-relaxed font-light">
              Last Message is an AI-powered emotional memory platform. Program messages for the future, preserve your identity, and stay connected with those you love—even when you're gone.
            </p>

            <div id="waitlist" className="max-w-xl mx-auto relative">
              <motion.form
                onSubmit={handleSubmit}
                className="relative flex flex-col sm:flex-row gap-3 p-2 bg-white/[0.03] border border-white/10 rounded-[2rem] focus-within:border-royal-violet/50 focus-within:bg-white/[0.05] transition-all duration-500 backdrop-blur-xl group"
              >
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  className="bg-transparent border-none focus:ring-0 px-8 py-5 flex-1 text-lg outline-none placeholder:text-white/20"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button
                  disabled={status === "loading" || status === "success"}
                  className={`px-10 py-5 rounded-[1.5rem] font-bold text-white transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 overflow-hidden relative ${
                    status === "success" ? "bg-electric-green" : "bg-royal-violet hover:bg-royal-violet/90 shadow-[0_10px_20px_rgba(98,0,238,0.3)]"
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {status === "loading" ? (
                      <motion.div
                        key="loading"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"
                      />
                    ) : status === "success" ? (
                      <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-5 h-5" /> Secured
                      </motion.div>
                    ) : (
                      <motion.span
                        key="default"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center gap-2"
                      >
                        Get Early Access <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </motion.form>

              <AnimatePresence>
                {status === "success" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute -bottom-12 left-0 right-0 flex items-center justify-center gap-2 text-electric-green font-medium"
                  >
                    <CheckCircle2 className="w-4 h-4" /> You're on the list. Welcome to the future of memory.
                  </motion.div>
                )}
                {status === "error" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute -bottom-12 left-0 right-0 flex items-center justify-center gap-2 text-red-400 font-medium"
                  >
                    <AlertCircle className="w-4 h-4" /> {errorMessage}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Narrative Section */}
      <section className="py-32 relative bg-gradient-to-b from-deep-black to-night-blue/20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                title: "The Mother",
                quote: "“If you are watching this video… it means I'm no longer here.”",
                desc: "A mother leaves a legacy of wisdom and love for her children, to be delivered on their 18th birthdays.",
                icon: <Heart className="w-6 h-6 text-red-400" />,
                delay: 0.1
              },
              {
                title: "The Lover",
                quote: "“Send this message if she ever blocks me.”",
                desc: "Sometimes closure is needed when emotions are too high to speak. A pre-programmed message for when silence is broken.",
                icon: <Ghost className="w-6 h-6 text-blue-400" />,
                delay: 0.2
              },
              {
                title: "The Father",
                quote: "“Tell my son I'm proud of the man he became.”",
                desc: "Preserve your voice and face to guide your family through life's milestones, even from the beyond.",
                icon: <Clock className="w-6 h-6 text-amber-400" />,
                delay: 0.3
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, delay: item.delay }}
                className="relative p-10 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:border-royal-violet/40 hover:bg-white/[0.04] transition-all duration-500 group"
              >
                <div className="mb-8 p-4 rounded-2xl bg-white/5 w-fit group-hover:bg-royal-violet/20 group-hover:scale-110 transition-all duration-500">
                  {item.icon}
                </div>
                <h3 className="text-2xl font-bold mb-4">{item.title}</h3>
                <p className="italic text-soft-white/90 mb-6 font-serif text-lg leading-relaxed border-l-2 border-royal-violet/30 pl-4">
                  {item.quote}
                </p>
                <p className="text-soft-white/40 text-base leading-relaxed">{item.desc}</p>

                <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-2 h-2 rounded-full bg-royal-violet animate-pulse" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features Section */}
      <section className="py-40 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-24">
            <motion.h2
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-5xl md:text-7xl font-bold mb-8 tracking-tight"
            >
              Powered by <span className="text-royal-violet italic">Emotional AI</span>
            </motion.h2>
            <p className="text-soft-white/40 text-xl max-w-2xl mx-auto font-light">
              Our advanced engines don't just store data; they preserve your essence, your voice, and your personality.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                title: "Voice Cloning",
                desc: "High-fidelity vocal reproduction that captures your unique tone, breath, and emotion.",
                icon: <Mic className="w-6 h-6" />,
              },
              {
                title: "Video Generation",
                desc: "AI-generated avatars that speak your messages with breathtaking cinematic quality.",
                icon: <Video className="w-6 h-6" />,
              },
              {
                title: "Style Analysis",
                desc: "Our LLM learns your quirks and linguistic patterns to generate authentic responses.",
                icon: <Send className="w-6 h-6" />,
              },
              {
                title: "Legacy AI",
                desc: "A persistent digital identity that can converse with loved ones for generations.",
                icon: <Shield className="w-6 h-6" />,
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-10 rounded-3xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] hover:translate-y-[-8px] transition-all duration-500 cursor-default group"
              >
                <div className="w-14 h-14 rounded-2xl bg-royal-violet/10 flex items-center justify-center text-royal-violet mb-8 group-hover:bg-royal-violet group-hover:text-white transition-all duration-500 shadow-lg">
                  {feature.icon}
                </div>
                <h4 className="text-xl font-bold mb-4">{feature.title}</h4>
                <p className="text-soft-white/30 text-sm leading-relaxed group-hover:text-soft-white/60 transition-colors">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Abstract Background Element */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-royal-violet/5 blur-[150px] rounded-full pointer-events-none" />
      </section>

      {/* Final CTA */}
      <section className="py-40 relative px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="p-16 md:p-32 rounded-[4rem] bg-gradient-to-br from-royal-violet/10 to-electric-green/5 border border-white/10 backdrop-blur-3xl relative overflow-hidden text-center group"
          >
            <div className="relative z-10">
              <h2 className="text-5xl md:text-8xl font-bold mb-12 italic tracking-tighter leading-tight">
                Your story shouldn't <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/40">have an end date.</span>
              </h2>
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href="#waitlist"
                className="inline-flex items-center gap-3 bg-white text-deep-black px-12 py-6 rounded-full font-black text-xl hover:shadow-[0_20px_40px_rgba(255,255,255,0.2)] transition-all"
              >
                Claim Your Legacy <ArrowRight className="w-6 h-6" />
              </motion.a>
            </div>

            <div className="absolute top-0 right-0 w-96 h-96 bg-electric-green/10 blur-[120px] rounded-full -mr-48 -mt-48 group-hover:bg-electric-green/20 transition-all duration-1000" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-royal-violet/10 blur-[120px] rounded-full -ml-48 -mb-48 group-hover:bg-royal-violet/20 transition-all duration-1000" />
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-white/5 relative bg-deep-black">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="flex flex-col items-center md:items-start gap-4">
            <div className="text-2xl font-bold tracking-tighter flex items-center gap-2 opacity-80">
              <div className="w-6 h-6 bg-white/10 rounded flex items-center justify-center">
                <Send className="w-3 h-3" />
              </div>
              <span>LAST MESSAGE</span>
            </div>
            <p className="text-soft-white/30 text-sm max-w-xs text-center md:text-left">
              The world's first AI-powered legacy platform. Secure your identity for the generations to come.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-6">
             <div className="flex gap-8 text-soft-white/40 text-sm font-medium">
               <a href="#" className="hover:text-royal-violet transition-colors">Twitter</a>
               <a href="#" className="hover:text-royal-violet transition-colors">TikTok</a>
               <a href="#" className="hover:text-royal-violet transition-colors">Privacy</a>
               <a href="#" className="hover:text-royal-violet transition-colors">Terms</a>
             </div>
             <p className="text-soft-white/20 text-[10px] uppercase tracking-[0.2em]">© 2024 LAST MESSAGE. Memory is Eternity.</p>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient {
          background-size: 200% auto;
          animation: gradient 5s linear infinite;
        }
      `}</style>
    </div>
  );
}
