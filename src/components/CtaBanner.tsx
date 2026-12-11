import { ArrowRight, Mail } from 'lucide-react';
import { OWNER_INFO } from '../data/portfolioData';

interface CtaBannerProps {
  title?: string;
  subtitle?: string;
  onNavigate: (hash: string) => void;
}

export function CtaBanner({
  title = 'Have a project in mind?',
  subtitle = "Tell me about your goals, timeline, or design idea and let's build something clear and welcoming.",
  onNavigate,
}: CtaBannerProps) {
  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="cta-gradient relative overflow-hidden rounded-[32px] p-8 text-white shadow-xl sm:p-12 lg:p-14">
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_auto]">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.6rem]">
                {title}
              </h2>
              <p className="mt-3 max-w-[48ch] text-base text-white/90">{subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('#/contact')}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#121526] transition hover:-translate-y-0.5 hover:bg-white/95"
              >
                Start a project <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={`mailto:${OWNER_INFO.email}`}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-white/70 px-6 py-2.5 text-sm font-semibold text-white no-underline transition hover:bg-white/15"
              >
                <Mail className="h-4 w-4" /> Email me
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
