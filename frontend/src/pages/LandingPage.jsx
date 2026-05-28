import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  FileText, 
  TrendingUp, 
  Languages, 
  Lock, 
  ArrowRight, 
  Check, 
  Play, 
  ChevronDown, 
  MessageSquare, 
  UserCheck, 
  Download 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage({ onNavigate }) {
  const { user, loginDemoUser } = useAuth();
  const [demoInput, setDemoInput] = useState("Aarav got 95% in Math. He was talking during writing class. Need him to focus more on spelling.");
  const [demoOutput, setDemoOutput] = useState("");
  const [demoLoading, setDemoLoading] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

  const runDemoGenerate = () => {
    if (!demoInput.trim()) return;
    setDemoLoading(true);
    setDemoOutput("");
    setTimeout(() => {
      setDemoOutput(
        "Today's consultation focused on Aarav's excellent academic performance and classroom focus. Aarav continues to excel in Mathematics, securing an impressive 95% on his recent evaluation. To support his literacy development, the teacher recommends structured spelling exercises. Overall, Aarav's progress remains highly commendable."
      );
      setDemoLoading(false);
    }, 1500);
  };

  const faqData = [
    {
      q: "Who is ParentConnect AI designed for?",
      a: "Our platform is custom-built for school teachers, daycare coordinators, tuition centers, coaching academies, and private instructors who want to provide professional, actionable feedback to parents without spending hours typing manual reports."
    },
    {
      q: "How does the AI maintain a positive and polite tone?",
      a: "We use advanced prompt engineering that analyzes your rough inputs and translates any constructive criticism or negative notes into positive, growth-oriented recommendation frameworks. This ensures parents feel encouraged rather than defensive."
    },
    {
      q: "Can I download summaries as PDFs?",
      a: "Yes! Every single meeting summary you generate can be instantly exported as a professional PDF, complete with school logos, organized student data, color-coded action points, and signature blocks."
    },
    {
      q: "Is there multi-language support?",
      a: "Yes! Currently, ParentConnect AI supports translation into English, Hindi, and Kannada, allowing schools to bridge language gaps with regional parent communities."
    }
  ];

  const handleStartApp = () => {
    if (user) {
      onNavigate('dashboard');
    } else {
      onNavigate('login');
    }
  };

  const handleTryDemo = () => {
    loginDemoUser();
    onNavigate('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 overflow-x-hidden">
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => onNavigate('landing')}>
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-brand-550 to-accent-500 flex items-center justify-center font-bold text-white shadow-lg shadow-brand-550/20">
              P
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              ParentConnect <span className="text-accent-400">AI</span>
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <button 
              onClick={handleTryDemo}
              className="hidden sm:inline-flex text-sm text-slate-300 hover:text-white px-3 py-2 transition"
            >
              Try Instant Demo
            </button>
            <button 
              onClick={handleStartApp}
              className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition shadow-md shadow-brand-600/10 flex items-center space-x-1"
            >
              <span>{user ? 'Go to Dashboard' : 'Teacher Login'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-20 md:pt-32 md:pb-24 flex flex-col items-center">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-accent-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 text-center">
          {/* Tagline */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 text-slate-300 text-xs font-medium mb-6 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-accent-400" />
            <span>Transforming Parent-Teacher Relationships</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight"
          >
            Turn Rough Meeting Notes into <br />
            <span className="text-glow-gradient">Professional Summaries</span> In Seconds
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto font-light leading-relaxed"
          >
            Enter bullet points, voice logs, or brief reminders. Instantly generate parent-friendly summaries, clear action plans, multi-language reports, and official PDFs.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4"
          >
            <button
              onClick={handleStartApp}
              className="w-full sm:w-auto bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-700 hover:to-accent-700 text-white font-semibold px-8 py-3 rounded-xl transition shadow-lg shadow-brand-500/20 flex items-center justify-center space-x-2"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={handleTryDemo}
              className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700/80 text-white border border-slate-700 font-semibold px-8 py-3 rounded-xl transition flex items-center justify-center space-x-2"
            >
              <span>Instant Interactive Demo</span>
            </button>
          </motion.div>
        </div>

        {/* Interactive Live Demo Preview Widget */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="w-full max-w-4xl mx-auto px-4 mt-16"
        >
          <div className="bg-slate-850/40 border border-slate-800 rounded-2xl p-6 glass-panel-dark shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-500 to-accent-500" />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Input Area */}
              <div className="flex flex-col">
                <div className="flex items-center space-x-2 text-slate-400 mb-3 text-xs font-semibold uppercase tracking-wider">
                  <Play className="w-3.5 h-3.5 text-brand-400" />
                  <span>Teacher's Rough Notes</span>
                </div>
                <textarea
                  value={demoInput}
                  onChange={(e) => setDemoInput(e.target.value)}
                  className="flex-1 min-h-[140px] bg-slate-900 border border-slate-700 rounded-xl p-4 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none"
                  placeholder="Enter rough comments about the parent-teacher discussion..."
                />
                <button
                  onClick={runDemoGenerate}
                  disabled={demoLoading}
                  className="mt-4 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold py-3 rounded-xl transition flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {demoLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>AI is rewriting...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-accent-300" />
                      <span>Convert to Parent-Friendly summary</span>
                    </>
                  )}
                </button>
              </div>

              {/* Output Preview */}
              <div className="flex flex-col border-t border-slate-800 md:border-t-0 md:border-l md:pl-6 pt-6 md:pt-0">
                <div className="flex items-center space-x-2 text-slate-400 mb-3 text-xs font-semibold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-accent-400" />
                  <span>Polite AI Summary Output</span>
                </div>
                <div className="flex-1 bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 min-h-[140px] flex items-center justify-center relative">
                  <AnimatePresence mode="wait">
                    {demoOutput ? (
                      <motion.p
                        key="output"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-sm text-slate-300 leading-relaxed text-left"
                      >
                        {demoOutput}
                      </motion.p>
                    ) : demoLoading ? (
                      <motion.div key="skeleton" className="w-full space-y-3">
                        <div className="h-4 bg-slate-800 rounded w-11/12 animate-pulse" />
                        <div className="h-4 bg-slate-800 rounded w-5/6 animate-pulse" />
                        <div className="h-4 bg-slate-800 rounded w-full animate-pulse" />
                        <div className="h-4 bg-slate-800 rounded w-2/3 animate-pulse" />
                      </motion.div>
                    ) : (
                      <motion.span key="placeholder" className="text-xs text-slate-500 text-center px-4">
                        Click "Convert" above to preview how the AI automatically corrects tone, generates structured items, and designs constructive guidance.
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Core Features Section */}
      <section className="py-24 border-t border-slate-800 bg-slate-950 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Smarter Features for Modern Educators
            </h2>
            <p className="mt-4 text-slate-400 font-light">
              We design toolkits specifically to make administrative tasks feel effortless, giving you more time to focus on teaching.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-6 bg-slate-900 border border-slate-800 hover:border-brand-500/50 rounded-2xl transition duration-300 shadow-xl group">
              <div className="w-10 h-10 rounded-xl bg-brand-600/10 flex items-center justify-center text-brand-400 group-hover:bg-brand-600 group-hover:text-white transition duration-300">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white mt-4">Advanced Tone AI Engine</h3>
              <p className="text-slate-400 text-sm mt-2 font-light leading-relaxed">
                Automatically convert negative reports into polite, encouraging steps. Select from Friendly, Formal, Concise, or Encouraging tones.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 bg-slate-900 border border-slate-800 hover:border-accent-500/50 rounded-2xl transition duration-300 shadow-xl group">
              <div className="w-10 h-10 rounded-xl bg-accent-600/10 flex items-center justify-center text-accent-400 group-hover:bg-accent-600 group-hover:text-white transition duration-300">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white mt-4">Professional PDF Exports</h3>
              <p className="text-slate-400 text-sm mt-2 font-light leading-relaxed">
                Generate downloadable summaries with school headings, teacher notes, signature requirements, and structured color indicators.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 bg-slate-900 border border-slate-800 hover:border-brand-500/50 rounded-2xl transition duration-300 shadow-xl group">
              <div className="w-10 h-10 rounded-xl bg-brand-600/10 flex items-center justify-center text-brand-400 group-hover:bg-brand-600 group-hover:text-white transition duration-300">
                <Languages className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white mt-4">Multi-Language Bridges</h3>
              <p className="text-slate-400 text-sm mt-2 font-light leading-relaxed">
                Connect and translate summaries instantly into English, Hindi, or Kannada. Remove language barriers between school and home.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 bg-slate-900 border border-slate-800 hover:border-accent-500/50 rounded-2xl transition duration-300 shadow-xl group">
              <div className="w-10 h-10 rounded-xl bg-accent-600/10 flex items-center justify-center text-accent-400 group-hover:bg-accent-600 group-hover:text-white transition duration-300">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white mt-4">Analytics Insights</h3>
              <p className="text-slate-400 text-sm mt-2 font-light leading-relaxed">
                Identify positive learning trends, attendance flags, and frequent classroom concerns automatically with our AI Analytics Dashboard.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 bg-slate-900 border border-slate-800 hover:border-brand-500/50 rounded-2xl transition duration-300 shadow-xl group">
              <div className="w-10 h-10 rounded-xl bg-brand-600/10 flex items-center justify-center text-brand-400 group-hover:bg-brand-600 group-hover:text-white transition duration-300">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white mt-4">Interactive AI Chatbot</h3>
              <p className="text-slate-400 text-sm mt-2 font-light leading-relaxed">
                A personal teacher consultant helper. Ask the chatbot to rewrite sentences, advise child plans, or suggest parent tips.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 bg-slate-900 border border-slate-800 hover:border-accent-500/50 rounded-2xl transition duration-300 shadow-xl group">
              <div className="w-10 h-10 rounded-xl bg-accent-600/10 flex items-center justify-center text-accent-400 group-hover:bg-accent-600 group-hover:text-white transition duration-300">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white mt-4">Draft Protection & History</h3>
              <p className="text-slate-400 text-sm mt-2 font-light leading-relaxed">
                Auto-save drafts locally so you never lose typing progress. Access a secure history archive to edit or resend summaries anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-slate-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-white">Loved by Educators Everywhere</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <div className="p-8 rounded-2xl bg-slate-850/60 border border-slate-800 glass-panel-dark">
              <p className="text-slate-300 italic font-light">
                "Writing summaries after 25 parent-teacher meetings used to take me two entire evenings. With ParentConnect AI, I write bullet points during the meetings, and generate beautiful, polite letters instantly. The parents love it!"
              </p>
              <div className="mt-6 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-brand-500/30 flex items-center justify-center font-bold text-brand-400">
                  MS
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Meera S.</h4>
                  <span className="text-xs text-slate-500">Grade 4 Homeroom Teacher</span>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-2xl bg-slate-850/60 border border-slate-800 glass-panel-dark">
              <p className="text-slate-300 italic font-light">
                "For our coaching institute, communication is key to retaining students. Having a professional summary sent home in regional languages (like Kannada) has increased parent engagement by 60%."
              </p>
              <div className="mt-6 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-accent-500/30 flex items-center justify-center font-bold text-accent-400">
                  RK
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Rajesh K.</h4>
                  <span className="text-xs text-slate-500">Director, Apex Coaching Centre</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 bg-slate-950 border-t border-slate-800 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-white">Simple, Transparent Pricing</h2>
            <p className="text-slate-400 mt-2 font-light">Start for free and scale as your academy grows.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Free */}
            <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition">
              <div>
                <h3 className="text-lg font-bold text-slate-300">Free Tier</h3>
                <p className="text-3xl font-extrabold text-white mt-4">$0 <span className="text-xs text-slate-500 font-light">/ teacher</span></p>
                <p className="text-slate-400 text-xs mt-2 font-light">Perfect for trial evaluation.</p>
                <ul className="mt-6 space-y-3.5 text-xs text-slate-400 font-light">
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Generate up to 10 summaries / month</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Tone customizer options</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Basic PDF exports</span>
                  </li>
                </ul>
              </div>
              <button 
                onClick={handleTryDemo}
                className="mt-8 w-full py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 transition text-xs font-semibold text-white"
              >
                Get Started
              </button>
            </div>

            {/* Pro */}
            <div className="p-8 rounded-2xl bg-slate-900 border-2 border-brand-550 flex flex-col justify-between relative shadow-2xl shadow-brand-600/10">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                Most Popular
              </span>
              <div>
                <h3 className="text-lg font-bold text-white">Pro Teacher</h3>
                <p className="text-3xl font-extrabold text-white mt-4">$9 <span className="text-xs text-slate-500 font-light">/ month</span></p>
                <p className="text-slate-400 text-xs mt-2 font-light">For educators needing regular plans.</p>
                <ul className="mt-6 space-y-3.5 text-xs text-slate-300 font-light">
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Unlimited generated summaries</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Complete Multi-Language translations</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Advanced AI Chatbot & Insights</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Custom Logo Upload branding</span>
                  </li>
                </ul>
              </div>
              <button 
                onClick={handleStartApp}
                className="mt-8 w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 transition text-xs font-semibold text-white shadow-lg shadow-brand-600/10"
              >
                Go Pro
              </button>
            </div>

            {/* School */}
            <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition">
              <div>
                <h3 className="text-lg font-bold text-slate-300">Institution</h3>
                <p className="text-3xl font-extrabold text-white mt-4">Custom</p>
                <p className="text-slate-400 text-xs mt-2 font-light">For full schools or multi-branch coaching institutes.</p>
                <ul className="mt-6 space-y-3.5 text-xs text-slate-400 font-light">
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Shared teacher dashboard metrics</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Enterprise database administration API</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>24/7 dedicated support team</span>
                  </li>
                </ul>
              </div>
              <button 
                onClick={handleTryDemo}
                className="mt-8 w-full py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 transition text-xs font-semibold text-white"
              >
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-24 bg-slate-900 border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-extrabold text-white text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqData.map((faq, idx) => (
              <div 
                key={idx} 
                className="bg-slate-850/40 border border-slate-800 rounded-xl overflow-hidden cursor-pointer transition hover:border-slate-700"
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
              >
                <div className="p-5 flex items-center justify-between text-left">
                  <span className="font-semibold text-white text-sm sm:text-base">{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${activeFaq === idx ? 'rotate-180' : ''}`} />
                </div>
                
                <AnimatePresence initial={false}>
                  {activeFaq === idx && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 text-sm text-slate-400 leading-relaxed font-light border-t border-slate-800 pt-3">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-12 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-brand-550 to-accent-500 flex items-center justify-center font-bold text-white text-xs">
              P
            </div>
            <span className="font-bold text-slate-300">ParentConnect AI</span>
          </div>
          <p className="mt-4 md:mt-0 font-light">
            © 2026 ParentConnect AI Corp. Built for educators, schools, and coaching centres globally.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <span className="hover:text-slate-300 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-300 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-300 cursor-pointer">Contact Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
