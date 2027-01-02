import Image from 'next/image';
import ConsultativeForm from '@/components/ConsultativeForm';

export default function WhiteGloveHero() {
  return (
    <section
      className="relative overflow-hidden bg-slate-950"
      aria-label="White-Glove Introduction"
    >
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop"
          alt="Luxury estate interior"
          fill
          style={{ objectFit: 'cover', objectPosition: 'center' }}
          preload
        />
      </div>

      {/* Gradients for depth and readability */}
      <div className="absolute inset-0 z-10 bg-slate-950/80 md:bg-gradient-to-r md:from-slate-950/95 md:via-slate-900/82 md:to-slate-900/50"></div>

      <div className="container relative z-20 flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-10 pt-8 pb-12 lg:pt-12 lg:pb-14">
        {/* Left Column: Premium Typography & Narrative */}
        <div className="flex-1 text-white w-full lg:pr-6 lg:pt-2 min-w-0">
          <div className="mb-5 flex items-center gap-3">
            <div className="h-[1px] w-10 bg-amber-500"></div>
            <span className="text-amber-400 uppercase tracking-widest text-xs font-semibold">
              Private Client Services
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-light leading-tight mb-5">
            Uncompromising Logistics for <br className="hidden md:block" />
            <span className="wg-serif-accent text-amber-400">High-Value Assets</span>.
          </h1>

          <p className="text-base md:text-lg text-slate-300 font-light leading-relaxed mb-7 max-w-xl">
            We partner with estate managers and private collectors to mitigate the risks of complex
            transitions. Enjoy flawless relocations through museum-grade protection, secure
            transport, and dedicated executive oversight.
          </p>

          {/* Mobile quick jump to consultation form */}
          <div className="mb-7 lg:hidden">
            <a href="#wg-consultation" className="wg-cta-btn">
              Request a Private Consultation
            </a>
          </div>

          <div className="flex flex-col sm:flex-row gap-5 sm:gap-8 mb-6">
            <div className="flex items-center gap-3.5">
              <div className="flex-shrink-0 flex items-center justify-center w-11 h-11 rounded-full bg-slate-900/80 border border-amber-500/35">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  className="w-5 h-5 text-amber-400"
                  strokeWidth="1.5"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                  Dedicated
                </p>
                <p className="text-base font-semibold text-white">Relocation Director</p>
              </div>
            </div>

            <div className="hidden sm:block w-px h-11 bg-white/10"></div>

            <div className="flex items-center gap-3.5">
              <div className="flex-shrink-0 flex items-center justify-center w-11 h-11 rounded-full bg-slate-900/80 border border-amber-500/35">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  className="w-5 h-5 text-amber-400"
                  strokeWidth="1.5"
                >
                  <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                  Absolute
                </p>
                <p className="text-base font-semibold text-white">Discretion &amp; Privacy</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-300/90 pt-4 border-t border-white/10">
            <span>5.0 ★ Google · 200+ Verified Reviews</span>
            <span className="text-slate-600" aria-hidden="true">
              •
            </span>
            <span>Owner-Operated by Denis Since 2017</span>
            <span className="text-slate-600" aria-hidden="true">
              •
            </span>
            <a href="tel:+14168327474" className="text-amber-400 hover:underline font-medium">
              Direct: (416) 832-7474
            </a>
          </div>
        </div>

        {/* Right Column: Compact 2-Column Consultative Form */}
        <div
          id="wg-consultation"
          className="w-full lg:w-[540px] flex-shrink-0 scroll-mt-24 min-w-0"
        >
          <ConsultativeForm />
        </div>
      </div>
    </section>
  );
}
