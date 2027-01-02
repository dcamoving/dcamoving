export default function Methodology() {
  const steps = [
    {
      title: '1. Denis Walks Through Your Move',
      desc: 'For your estimate, Denis looks at your home, access points, elevators, and special pieces. For larger moves, we also review the destination.',
    },
    {
      title: '2. Your Home Is Protected First',
      desc: 'Floor runners and corner guards go in before the first item moves. Furniture is blanketed and shrink-wrapped before it leaves the room.',
    },
    {
      title: '3. Your Valuables Are Accounted For',
      desc: 'We note high-value items and their condition before moving them, then check them with you at final placement.',
    },
  ];

  return (
    <section className="methodology" aria-labelledby="methodology-heading">
      <div className="container">
        <div className="reveal" style={{ textAlign: 'center', marginBottom: '40px' }}>
          <span className="section-label">How We Protect Your Move</span>
          <h2 id="methodology-heading" className="section-title">
            Planned by the Owner. Protected From the Start.
          </h2>
          <p className="section-subtitle" style={{ marginInline: 'auto' }}>
            Since 2017, Denis has run DCA Moving on a simple idea: treat every home like your own.
          </p>
        </div>

        <div className="methodology__grid">
          {steps.map((step, idx) => (
            <article key={idx} className="methodology-card reveal">
              <h3 className="methodology-card__title">{step.title}</h3>
              <p className="methodology-card__desc">{step.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
