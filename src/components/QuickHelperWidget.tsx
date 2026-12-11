import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, MessageCircle, X } from 'lucide-react';
import { QUICK_HELP_TOPICS } from '../data/portfolioData';

interface QuickHelperWidgetProps {
  onNavigate: (hash: string) => void;
}

export function QuickHelperWidget({ onNavigate }: QuickHelperWidgetProps) {
  const [open, setOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [messages, setMessages] = useState<{ id: number; who: 'bot' | 'me'; text: string }[]>([
    { id: 1, who: 'bot', text: 'Hi! Pick a quick topic below to jump to helpful details.' },
  ]);
  const logRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 520);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages, open]);

  const pickTopic = (topic: string) => {
    const now = Date.now();
    if (topic === 'Contact me') {
      setMessages((prev) => [
        ...prev,
        { id: now, who: 'me', text: topic },
        { id: now + 1, who: 'bot', text: 'Taking you to the Contact page.' },
      ]);
      onNavigate('#/contact');
      return;
    }
    const answer = QUICK_HELP_TOPICS[topic];
    setMessages((prev) => [
      ...prev,
      { id: now, who: 'me', text: topic },
      { id: now + 1, who: 'bot', text: answer },
    ]);
  };

  return (
    <div className="no-print fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2.5">
      <AnimatePresence>
        {open && (
          <motion.div
            key="quick-faq-panel"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="flex w-[310px] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)] shadow-2xl sm:w-[330px]"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3.5">
              <div>
                <p className="font-display text-sm font-bold">Quick FAQ</p>
                <p className="text-[11px] text-[var(--soft)]">Common portfolio answers</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close quick answers"
                className="grid h-8 w-8 place-items-center rounded-full hover:bg-[var(--surface-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div ref={logRef} className="flex max-h-[220px] flex-col gap-2 overflow-y-auto p-4 text-xs">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 leading-relaxed ${
                    m.who === 'me'
                      ? 'self-end bg-[var(--violet)] text-white'
                      : 'self-start bg-[var(--surface-subtle)] text-[var(--ink)]'
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-[var(--line)] p-3">
              {[...Object.keys(QUICK_HELP_TOPICS), 'Contact me'].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => pickTopic(topic)}
                  className="rounded-full border border-[var(--line)] px-3 py-1 text-[11px] font-semibold text-[var(--ink)] transition hover:border-[var(--violet)] hover:text-[var(--link)]"
                >
                  {topic}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-2">
        <AnimatePresence>
          {showTop && (
            <motion.button
              key="back-to-top-btn"
              type="button"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)] shadow-lg transition hover:-translate-y-0.5"
            >
              <ArrowUp className="h-4 w-4" />
            </motion.button>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle quick FAQ answers"
          className="grid h-12 w-12 place-items-center rounded-full text-white shadow-xl transition hover:-translate-y-0.5"
          style={{ background: 'var(--accent-grad)' }}
        >
          {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}
