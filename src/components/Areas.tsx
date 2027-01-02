import Link from 'next/link';
import HashLink from '@/components/HashLink';
import { getServiceAreaSlugByName } from '@/lib/service-areas';

export default function Areas() {
  const chips = [
    // Toronto & Core
    'Toronto',
    'Rosedale',
    'Yorkville',
    'Forest Hill',
    'Bridle Path',
    'Lawrence Park',
    "Hogg's Hollow",
    'Leaside',
    'High Park',
    'North York',
    'Etobicoke',
    'Scarborough',
    // York Region
    'Vaughan',
    'Woodbridge',
    'Concord',
    'Thornhill',
    'Richmond Hill',
    'Markham',
    'Stouffville',
    'King City',
    'Aurora',
    'Newmarket',
    // Durham Region
    'Pickering',
    'Ajax',
    'Whitby',
    'Oshawa',
    'Clarington',
    // Peel & Halton
    'Mississauga',
    'Brampton',
    'Caledon',
    'Oakville',
    'Burlington',
    'Milton',
    'Halton Hills',
    'Georgetown',
    'Orangeville',
    // Hamilton & Niagara
    'Hamilton',
    'Ancaster',
    'Stoney Creek',
    'Grimsby',
    'St. Catharines',
    'Niagara Falls',
    'Niagara Region',
    'Niagara-on-the-Lake',
    'Welland',
    // Waterloo, Wellington & Southwestern Ontario (within 200 km)
    'Guelph',
    'Kitchener',
    'Waterloo',
    'Cambridge',
    'Brantford',
    'Woodstock',
    'Stratford',
    'London',
    // Simcoe, Kawarthas & East (within 200 km)
    'Bradford',
    'Innisfil',
    'Barrie',
    'Orillia',
    'Collingwood',
    'Peterborough',
    'Kawartha Lakes',
    'Cobourg',
    'Belleville',
    // Muskoka & Long-Distance
    'Huntsville',
    'Ottawa',
  ];

  return (
    <section id="areas" className="areas" aria-labelledby="areas-heading">
      <div className="container">
        <div className="reveal">
          <span className="section-label">Service Areas</span>
          <h2 id="areas-heading" className="section-title">
            Serving Toronto &amp; Beyond
          </h2>
          <p className="section-subtitle">
            From downtown condos to suburban homes. Local, long-distance, and everywhere in between.
          </p>
        </div>

        <div className="areas__chips reveal">
          {chips.map((chip, idx) => {
            const areaSlug = getServiceAreaSlugByName(chip);
            if (areaSlug) {
              return (
                <Link key={idx} href={`/movers/${areaSlug}`} className="area-chip area-chip--page">
                  {chip}
                  <span className="area-chip__arrow" aria-hidden="true">→</span>
                </Link>
              );
            }
            return (
              <HashLink key={idx} href="/#contact" className="area-chip">
                {chip}
              </HashLink>
            );
          })}
        </div>

        <div className="areas__map reveal">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d11520.5!2d-79.5098687!3d43.8344923!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDPCsDUwJzA0LjIiTiA3OcKwMzAnMzUuNSJX!5e0!3m2!1sen!2sca!4v1"
            width="100%"
            height="360"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            sandbox="allow-scripts allow-same-origin allow-popups"
            title="DCA Moving location on Google Maps"
          ></iframe>
        </div>
      </div>
    </section>
  );
}
