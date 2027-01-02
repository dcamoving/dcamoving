export default function Services() {
  const services = [
    {
      title: 'Fine Art & Antiques',
      desc: "Careful wrapping and custom crating for the pieces you can't replace. Tell Denis what they are, and we'll plan around them.",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8.5 5L12 2.5L15.5 5" />
          <rect x="4" y="5" width="16" height="16" rx="1.5" />
          <rect x="7" y="8" width="10" height="10" rx="0.5" />
          <path d="M12 10.2l1.2 2.4 2.4.4-1.8 1.6.4 2.2-2.2-1.1-2.2 1.1.4-2.2-1.8-1.6 2.4-.4L12 10.2z" />
        </svg>
      ),
    },
    {
      title: 'Estate & Multi-Residence',
      desc: 'Large homes and multiple addresses, planned room by room and in the right order, with owner-led coordination.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 9.5L12 3.5l9.5 6" />
          <line x1="3.5" y1="9.5" x2="20.5" y2="9.5" />
          <line x1="6" y1="9.5" x2="6" y2="18.5" />
          <line x1="10" y1="9.5" x2="10" y2="18.5" />
          <line x1="14" y1="9.5" x2="14" y2="18.5" />
          <line x1="18" y1="9.5" x2="18" y2="18.5" />
          <line x1="3" y1="18.5" x2="21" y2="18.5" />
          <line x1="2" y1="21" x2="22" y2="21" />
        </svg>
      ),
    },
    {
      title: 'Local & Long-Distance',
      desc: 'Toronto, the GTA, and beyond. Clear hourly rates for local home and apartment moves, and a direct conversation about longer routes.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="5.5" cy="18.5" r="2.2" />
          <path d="M7.5 17.5c2.8-1 4-3.8 2.2-6s-1-4.8 2.5-5.5" strokeDasharray="2.2 2" />
          <path d="M17.5 13.5c2.2-2.4 3.5-4.3 3.5-6.2a3.5 3.5 0 10-7 0c0 1.9 1.3 3.8 3.5 6.2z" />
          <circle cx="17.5" cy="7.3" r="1.1" />
        </svg>
      ),
    },
    {
      title: 'Office & Commercial',
      desc: 'We plan around your working hours to limit downtime, from desks and executive suites to servers and equipment.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 20.5V5a1.5 1.5 0 011.5-1.5h7A1.5 1.5 0 0113 5v6.5" />
          <line x1="6.5" y1="7" x2="9.5" y2="7" />
          <line x1="6.5" y1="10.5" x2="9.5" y2="10.5" />
          <line x1="6.5" y1="14" x2="8.5" y2="14" />
          <line x1="2" y1="20.5" x2="10" y2="20.5" />
          <rect x="11.5" y="13.5" width="10" height="7" rx="1.2" />
          <path d="M14.5 13.5v-1.3a1 1 0 011-1h2a1 1 0 011 1v1.3" />
        </svg>
      ),
    },
    {
      title: 'Unpacking & Placement',
      desc: 'We unpack and set furniture where you want it, following your floor plan, so your new place feels like home sooner.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 10.5v7.2a1.5 1.5 0 00.8 1.3l6 3.2a1.5 1.5 0 001.4 0l6-3.2a1.5 1.5 0 00.8-1.3v-7.2" />
          <path d="M12 14.2v8.2" />
          <path d="M12 14.2l7.5-3.7 2-3.2-7.5 3.3L12 14.2z" />
          <path d="M12 14.2L4.5 10.5l-2-3.2 7.5 3.3L12 14.2z" />
          <path d="M12 3.2v3.6M10.2 5h3.6" />
        </svg>
      ),
    },
    {
      title: 'Storage Options',
      desc: 'Between homes? Ask us about POD loading and climate-controlled storage options.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 9.5L12 4l9.5 5.5" />
          <path d="M4 9.5V20h7.5" />
          <path d="M20 9.5v2" />
          <line x1="7" y1="12.5" x2="13" y2="12.5" />
          <line x1="7" y1="15.5" x2="11" y2="15.5" />
          <rect x="14" y="14.5" width="7" height="5.5" rx="1" />
          <path d="M15.7 14.5v-1.6a1.8 1.8 0 013.6 0v1.6" />
        </svg>
      ),
    },
  ];

  return (
    <section id="services" className="services" aria-labelledby="services-heading">
      <div className="container">
        <div className="reveal">
          <span className="section-label">What We Do</span>
          <h2 id="services-heading" className="section-title">
            Every Move, Handled With Care.
          </h2>
          <p className="section-subtitle">
            From apartment moves to estate transitions across Toronto and the GTA, Denis and the
            team treat your home like their own.
          </p>
        </div>

        <div className="services__grid">
          {services.map((service, idx) => (
            <article key={idx} className="service-card reveal">
              <div className="service-card__icon">{service.icon}</div>
              <h3 className="service-card__title">{service.title}</h3>
              <p className="service-card__desc">{service.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
