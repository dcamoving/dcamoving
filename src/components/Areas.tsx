import Link from 'next/link';
import HashLink from '@/components/HashLink';
import { getServiceAreaSlugByName } from '@/lib/service-areas';

const AREA_GROUPS: { title: string; locations: string[] }[] = [
  {
    title: 'Toronto & Luxury Enclaves',
    locations: [
      'Bridle Path',
      'Etobicoke',
      'Forest Hill',
      'High Park',
      "Hogg's Hollow",
      'Lawrence Park',
      'Leaside',
      'North York',
      'Rosedale',
      'Toronto',
      'Yorkville',
    ],
  },
  {
    title: 'York Region',
    locations: [
      'Aurora',
      'Concord',
      'King City',
      'Kleinburg',
      'Markham',
      'Newmarket',
      'Richmond Hill',
      'Stouffville',
      'Thornhill',
      'Vaughan',
      'Woodbridge',
    ],
  },
  {
    title: 'Peel & Halton',
    locations: [
      'Burlington',
      'Mississauga',
      'Mississauga Road & Lorne Park',
      'Oakville',
    ],
  },
  {
    title: 'Escarpment & Niagara Estates',
    locations: [
      'Ancaster',
      'Niagara-on-the-Lake',
    ],
  },
];

const EXTENDED_AREAS = [
  'Ajax',
  'Barrie',
  'Belleville',
  'Bradford',
  'Brampton',
  'Brantford',
  'Caledon',
  'Cambridge',
  'Clarington',
  'Cobourg',
  'Collingwood',
  'Georgetown',
  'Grimsby',
  'Guelph',
  'Halton Hills',
  'Hamilton',
  'Huntsville',
  'Innisfil',
  'Kawartha Lakes',
  'Kitchener',
  'London',
  'Milton',
  'Niagara Falls',
  'Orangeville',
  'Orillia',
  'Oshawa',
  'Ottawa',
  'Peterborough',
  'Pickering',
  'Scarborough',
  'St. Catharines',
  'Stoney Creek',
  'Stratford',
  'Waterloo',
  'Welland',
  'Whitby',
  'Woodstock',
];

export default function Areas() {
  return (
    <section id="areas" className="areas" aria-labelledby="areas-heading">
      <div className="container">
        <div className="reveal">
          <span className="section-label">Service Areas</span>
          <h2 id="areas-heading" className="section-title">
            Serving Toronto &amp; Beyond
          </h2>
          <p className="section-subtitle">
            Dedicated local moving guides across Toronto&apos;s premier enclaves, York Region,
            Peel, Halton, and Niagara — plus long-distance moves across Ontario.
          </p>
        </div>

        <div className="areas__groups reveal">
          {AREA_GROUPS.map((group) => (
            <div key={group.title} className="areas__group">
              <h3 className="areas__group-title">{group.title}</h3>
              <div className="areas__chips">
                {group.locations.map((loc) => {
                  const areaSlug = getServiceAreaSlugByName(loc);
                  if (areaSlug) {
                    return (
                      <Link
                        key={loc}
                        href={`/movers/${areaSlug}`}
                        className="area-chip area-chip--page"
                      >
                        {loc}
                        <span className="area-chip__arrow" aria-hidden="true">→</span>
                      </Link>
                    );
                  }
                  return (
                    <HashLink key={loc} href="/#contact" className="area-chip">
                      {loc}
                    </HashLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="areas__extended reveal">
          <div className="areas__extended-label">Also Serving Across Southern Ontario &amp; Long-Distance</div>
          <div className="areas__chips">
            {EXTENDED_AREAS.map((city) => (
              <HashLink key={city} href="/#contact" className="area-chip">
                {city}
              </HashLink>
            ))}
          </div>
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
