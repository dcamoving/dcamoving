import ScrollReveal from '@/components/ScrollReveal';
import Hero from '@/components/Hero';
import TrustBar from '@/components/TrustBar';
import Services from '@/components/Services';
import Methodology from '@/components/Methodology';
import WhyUs from '@/components/WhyUs';
import HowItWorks from '@/components/HowItWorks';
import Areas from '@/components/Areas';
import Reviews from '@/components/Reviews';
import About from '@/components/About';
import FAQ from '@/components/FAQ';
import QuoteFormV2 from '@/components/QuoteFormV2';

export default function Home() {
  return (
    <main id="main">
      <ScrollReveal />
      <Hero />
      <TrustBar />
      <Services />
      <Methodology />
      <WhyUs />
      <HowItWorks />
      <Areas />
      <Reviews />
      <About />
      <FAQ />

      {/* Bottom Quote Form Section */}
      <div id="contact" style={{ backgroundColor: 'var(--navy)', paddingTop: '60px' }}>
        <QuoteFormV2 idPrefix="bottom" />
      </div>
    </main>
  );
}
