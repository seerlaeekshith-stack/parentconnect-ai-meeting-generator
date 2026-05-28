import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Bot, User } from 'lucide-react';
import { chatWithMessage } from '../services/api';

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I am your ParentConnect AI helper. Ask me for tips on phrasing remarks constructively, brainstorming home study plans, or advising on child behavior."
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  const quickQuestions = [
    "How to rephrase 'lazy student'?",
    "Math difficulty home action items?",
    "Tips for handling attendance issues?"
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    // Add user message
    const userMsg = { role: 'teacher', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Build history (limit to last 6 messages to keep tokens small)
      const chatHistory = messages.slice(-6);
      
      const response = await chatWithMessage(chatHistory, text);
      
      setMessages(prev => [...prev, { role: 'assistant', content: response.reply }]);
    } catch (error) {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: "Sorry, I had trouble connecting. Please try again in a moment." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-gradient-to-tr from-brand-600 to-accent-600 hover:from-brand-700 hover:to-accent-700 text-white rounded-full flex items-center justify-center shadow-xl shadow-brand-600/20 hover:scale-105 transition transform duration-150 relative group"
        >
          <MessageSquare className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent-400 rounded-full border-2 border-slate-900 animate-ping" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent-400 rounded-full border-2 border-slate-900" />
          
          {/* Tooltip */}
          <span className="absolute right-16 bg-slate-900 text-slate-100 text-[10px] font-semibold tracking-wide py-1.5 px-3 rounded-lg border border-slate-800 shadow opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none">
            Ask AI Assistant
          </span>
        </button>
      )}

      {/* Chat Window Panel */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[480px] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl glass-panel-dark flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200">
          {/* Header */}
          <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-lg bg-brand-600/20 flex items-center justify-center text-brand-400">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-white">Teacher AI Consultant</h3>
                <span className="text-[9px] text-emerald-400 flex items-center space-x-0.5">
                  <span className="w-1 h-1 bg-emerald-400 rounded-full inline-block animate-pulse" />
                  <span>Online & Ready</span>
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-1 hover:bg-slate-850 rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Scroll Panel */}
          <div 
            ref={scrollRef}
            className="flex-1 p-4 overflow-y-auto space-y-3 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-800"
          >
            {messages.map((msg, index) => {
              const isAI = msg.role === 'assistant';
              return (
                <div key={index} className={`flex ${isAI ? 'justify-start' : 'justify-end'} items-start space-x-2`}>
                  {isAI && (
                    <div className="w-6 h-6 rounded-md bg-brand-600/10 text-brand-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                    isAI 
                      ? 'bg-slate-850 text-slate-200 border border-slate-800/80 rounded-tl-none' 
                      : 'bg-brand-600 text-white rounded-tr-none'
                  }`}>
                    {msg.content}
                  </div>
                  {!isAI && (
                    <div className="w-6 h-6 rounded-md bg-accent-600/15 text-accent-400 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* AI Typing Indicator */}
            {loading && (
              <div className="flex justify-start items-center space-x-2">
                <div className="w-6 h-6 rounded-md bg-brand-600/10 text-brand-400 flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="bg-slate-850 rounded-2xl rounded-tl-none px-3.5 py-3 border border-slate-800/80 flex items-center space-x-1">
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
          </div>

          {/* Quick Click Question Chips */}
          {messages.length === 1 && (
            <div className="px-4 pb-2 pt-1 border-t border-slate-850">
              <span className="text-[10px] text-slate-500 font-medium">Quick suggestions:</span>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {quickQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(q)}
                    className="text-[10px] bg-slate-850 border border-slate-800 text-slate-400 hover:text-white hover:border-brand-500/30 py-1 px-2 rounded-lg transition text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Panel */}
          <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-transparent"
              placeholder="Ask for communication tips..."
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="p-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl transition disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
