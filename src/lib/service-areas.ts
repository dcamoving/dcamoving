export interface ServiceAreaHighlight {
  title: string;
  desc: string;
}

export interface ServiceAreaFaq {
  question: string;
  answer: string;
}

export interface ServiceArea {
  slug: string;
  name: string;
  region: string;
  metaTitle: string;
  metaDescription: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  localIntro: string[];
  highlights: ServiceAreaHighlight[];
  serviceFocus: string[];
  faqs: ServiceAreaFaq[];
  nearbySlugs: string[];
  isLuxuryEstateMarket: boolean;
  featuredReviewName?: string;
}

export const VERIFIED_REVIEWS_BY_NAME: Record<string, { name: string; text: string }> = {
  'Alayna Lea': {
    name: 'Alayna Lea',
    text: '"ABSOLUTELY PHENOMENAL service! Dennis and his team worked a tireless 16-hour day to ensure every item in our Leaside home was carefully wrapped and moved with precision."',
  },
  'Susanna Beyn': {
    name: 'Susanna Beyn',
    text: '"I\'ve used DCA twice now and honestly can\'t say enough great things. Denis and team are absolutely phenomenal from start to finish."',
  },
  'Shirley Katz': {
    name: 'Shirley Katz',
    text: '"I think I found the Moving Magician. They not only took very good care of my things, they also took care of me, easing the nerves of upheaval."',
  },
  'Douglas & Marina S': {
    name: 'Douglas & Marina S',
    text: '"We used Denis and his team for a big move from Vaughan to Barrie. A full 5-bedroom home and they handled everything incredibly professionally."',
  },
  'Bryan Passifiume': {
    name: 'Bryan Passifiume',
    text: '"Dennis moved my family from Toronto to Ottawa, quickly and carefully. In an industry full of scams and crooks, he\'s definitely somebody to trust."',
  },
  'Laura M': {
    name: 'Laura M',
    text: '"Denis and his team deserve all the stars - 5 isn\'t enough! They provided quality same-day last minute service at the best price. Communication was easy and consistent."',
  },
  'Vladimir Samoilov': {
    name: 'Vladimir Samoilov',
    text: '"Working with DCA Moving was a great pleasure from start to finish. Denis is a very pleasant person to deal with and verified the moving date multiple times."',
  },
  'Sharone Benegbi': {
    name: 'Sharone Benegbi',
    text: '"DCA movers are by far the best movers I have ever used! All my delicate items were handled with care, wrapped properly and protected from start to finish."',
  },
  'Olivia Corrado': {
    name: 'Olivia Corrado',
    text: '"Dennis and his team made the extremely stressful process of moving a lot less stressful! Wrapped our furniture with care, were fast and effective."',
  },
};

export const SERVICE_AREAS: ServiceArea[] = [
  {
    "slug": "toronto",
    "name": "Toronto",
    "region": "City of Toronto",
    "metaTitle": "Toronto Movers for Condos & Houses | DCA Moving",
    "metaDescription": "Owner-operated Toronto movers for condos, semis and houses. 5.0★ on Google, 200+ reviews. Call Denis at (416) 832-7474.",
    "heroEyebrow": "Toronto Moving Company",
    "heroTitle": "Toronto moves, planned around your building and your block",
    "heroSubtitle": "Condo towers, narrow semis and laneway access each need a different plan. Denis has run DCA Moving as an owner-operator since 2017.",
    "localIntro": [
      "Toronto packs very different homes into short distances. A single move can start in a downtown high-rise with a booked service elevator and end at a Victorian or Edwardian semi in the Annex, Cabbagetown or Leslieville, with a steep staircase, a tight landing and a small front yard between the door and the street.",
      "Access usually shapes the day more than distance does. Condo boards often set elevator windows, loading dock rules and insurance paperwork requirements, while older residential streets may offer only permit or time-limited parking. Confirm these details before moving day and share them with Denis at the estimate, so truck placement and loading order can be planned around them."
    ],
    "highlights": [
      {
        "title": "Fixed elevator windows",
        "desc": "Many condo buildings reserve the service elevator in set blocks. Denis plans wrapping, disassembly and loading order around your booking, so large pieces are ready when the elevator is."
      },
      {
        "title": "Curb space on busy streets",
        "desc": "Streetcar routes, bike lanes and permit parking can limit where a truck may stop. We go over the frontage with you in advance so you can check what the City allows and arrange it if needed."
      },
      {
        "title": "Narrow stairs in older homes",
        "desc": "Tight turns in century-old semis can stop a sofa or wardrobe. The crew identifies oversized pieces early, disassembles what can come apart and wraps everything before it hits the stairwell."
      }
    ],
    "serviceFocus": [
      "Condo Moving",
      "House Moving",
      "Full-Service Packing",
      "Long-Distance Moving"
    ],
    "faqs": [
      {
        "question": "Do I need to book my condo's service elevator?",
        "answer": "In most buildings, yes. Ask property management for the reservation window, deposit, loading dock rules and any insurance certificate requirements, then pass them to Denis as early as possible."
      },
      {
        "question": "Can you move me from Toronto to another city?",
        "answer": "Yes. DCA Moving handles local and long-distance moves. Reviewer Bryan Passifiume described Denis moving their family from Toronto to Ottawa quickly and carefully."
      },
      {
        "question": "How do I get a quote for a Toronto move?",
        "answer": "Call (416) 832-7474 or email hello@dcamoving.ca. Denis offers free in-home estimates and moving quotes, which are especially useful for checking stairs, elevators and parking."
      }
    ],
    "nearbySlugs": [
      "leaside",
      "forest-hill",
      "north-york",
      "mississauga"
    ],
    "isLuxuryEstateMarket": false,
    "featuredReviewName": "Bryan Passifiume"
  },
  {
    "slug": "forest-hill",
    "name": "Forest Hill",
    "region": "Midtown Toronto",
    "metaTitle": "Forest Hill Movers | White-Glove Care | DCA Moving",
    "metaDescription": "Careful Forest Hill moving for period and custom homes, art and antiques. Owner-operated since 2017. Call (416) 832-7474.",
    "heroEyebrow": "Forest Hill Movers",
    "heroTitle": "Discreet, detail-first moving in Forest Hill",
    "heroSubtitle": "For period homes, new custom builds and the furniture, art and heirlooms inside them, with Denis involved from the estimate onward.",
    "localIntro": [
      "Forest Hill is known for substantial houses from the interwar years, many in Tudor or Georgian styles, standing alongside newer custom builds. The older homes often have formal staircases with turned banisters, plaster walls, original millwork and doorways that were never sized for today's oversized sectionals.",
      "Logistics here are about finesse. Mature trees overhang many streets and driveways, parking near Forest Hill Village and the local schools can tighten at certain hours, and renovations often mean furniture moves out to storage before it moves back. A walkthrough lets Denis note fragile finishes, high-value pieces and the sequence rooms should be cleared."
    ],
    "highlights": [
      {
        "title": "Protecting original millwork",
        "desc": "Banisters, panelling and plaster mark easily. Denis reviews the carry route during the estimate, and the crew wraps furniture and takes tight turns deliberately, disassembling pieces where that is safer."
      },
      {
        "title": "Art, antiques and heirlooms",
        "desc": "Framed work, mirrors and antique case goods need more than a blanket. DCA offers archival wrapping and custom wooden crating for the pieces that warrant it."
      },
      {
        "title": "Moves around renovations",
        "desc": "When a remodel splits one move into two, we can arrange storage options, including climate-controlled space, and plan the return by room so pieces go back where they belong."
      }
    ],
    "serviceFocus": [
      "White-Glove Estate Moving",
      "Fine Art & Antique Handling",
      "Packing & Unpacking",
      "Renovation Storage"
    ],
    "faqs": [
      {
        "question": "Can you pack and unpack the whole house?",
        "answer": "Yes. DCA offers full-service packing and unpacking, including wardrobe boxes and materials. Discuss room priorities and placement preferences with Denis at the in-home estimate."
      },
      {
        "question": "How are antiques and artwork handled?",
        "answer": "Pieces are assessed individually. Options include archival wrapping and custom wooden crates. Point out anything irreplaceable or recently appraised so it can be planned for in advance."
      },
      {
        "question": "Can my furniture be stored during a renovation?",
        "answer": "Storage options, including climate-controlled storage, are available. Tell Denis your expected renovation timeline so the move out and the move back can both be planned."
      }
    ],
    "nearbySlugs": [
      "lawrence-park",
      "toronto",
      "leaside",
      "north-york"
    ],
    "isLuxuryEstateMarket": true
  },
  {
    "slug": "bridle-path",
    "name": "Bridle Path",
    "region": "North York, Toronto",
    "metaTitle": "Bridle Path Estate Movers | DCA Moving",
    "metaDescription": "Private estate moving on the Bridle Path: fine art, antiques, pianos and floor plan coordination. Call (416) 832-7474.",
    "heroEyebrow": "Bridle Path Estate Relocation",
    "heroTitle": "Estate-scale moves, handled privately",
    "heroSubtitle": "Large residences call for staging, inventory priorities and discretion. Plan it directly with Denis, owner-operator since 2017.",
    "localIntro": [
      "The Bridle Path, near Bayview and Lawrence, is one of Toronto's best-known estate districts. Homes sit on unusually large lots, set well back from the road, and range from mid-century residences to very large recent builds with multiple wings, lower-level recreation space and separate garages or outbuildings.",
      "The challenge is scale. Gated entries and long driveways affect where the truck can park and how far each item is carried. Gyms, wine rooms, libraries, pianos and art collections each need their own approach, and a household may be coordinating designers, contractors or a second residence at the same time. An on-site estimate is the sensible starting point."
    ],
    "highlights": [
      {
        "title": "Long carries and gated access",
        "desc": "Distance from door to truck adds time. Denis checks gate widths, driveway turns and entrance options in person, then plans truck position and staging areas before the crew arrives."
      },
      {
        "title": "Many rooms, many destinations",
        "desc": "Large homes lose track of items without a system. Floor plan coordination assigns pieces to rooms at the new residence, including items going to storage or a second property."
      },
      {
        "title": "Specialty and oversized items",
        "desc": "Pianos, pool tables, safes and gym equipment are identified at the estimate so the right handling equipment is planned, with custom crating for fine art where needed."
      }
    ],
    "serviceFocus": [
      "Luxury Estate Relocation",
      "Fine Art Crating",
      "Piano & Specialty Items",
      "Multi-Residence Moves"
    ],
    "faqs": [
      {
        "question": "How do you protect client privacy?",
        "answer": "DCA's private client service is built around strict discretion. Raise any specific requirements, such as timing, site contacts or photography restrictions, with Denis before the move is scheduled."
      },
      {
        "question": "Can you coordinate with our designer or house manager?",
        "answer": "Yes, floor plan coordination is part of the private client service. Share drawings and the designated contact person so placement decisions are settled before unloading."
      },
      {
        "question": "Should an estate move be quoted over the phone?",
        "answer": "An in-home estimate is strongly recommended. Room count alone does not capture carry distances, specialty items or crating needs. Estimates are free: call (416) 832-7474."
      }
    ],
    "nearbySlugs": [
      "lawrence-park",
      "leaside",
      "north-york",
      "forest-hill"
    ],
    "isLuxuryEstateMarket": true
  },
  {
    "slug": "lawrence-park",
    "name": "Lawrence Park",
    "region": "Midtown Toronto",
    "metaTitle": "Lawrence Park Movers | Period Homes | DCA Moving",
    "metaDescription": "Lawrence Park movers for hillside lots, front steps and character homes. 5.0★ Google, 200+ reviews. (416) 832-7474.",
    "heroEyebrow": "Lawrence Park Movers",
    "heroTitle": "Made for Lawrence Park's slopes, steps and character homes",
    "heroSubtitle": "A calm, planned move for a neighbourhood where the walk to the truck can be as tricky as the stairs inside.",
    "localIntro": [
      "Lawrence Park was laid out in the early twentieth century as a garden suburb, and its curving streets still follow the land. Tudor Revival and Georgian-style houses are common, mixed with careful additions and newer replacements, many with gardens and stonework that owners have invested in for years.",
      "Ravine edges and hills mean some front doors sit well above street level, reached by exterior steps or sloped walks. Curving roads can limit where a large truck sits comfortably, and rain, ice or wet leaves change footing quickly. Looking at the approach beforehand is as important as counting rooms."
    ],
    "highlights": [
      {
        "title": "Exterior steps and grades",
        "desc": "Heavy furniture on a sloped walk is where care matters most. Denis assesses the approach at the estimate and plans the carry route and handling equipment around the grade."
      },
      {
        "title": "Curving, treed streets",
        "desc": "Bends and low branches can restrict truck placement. We look at the frontage in advance and agree on where to load so neighbours' driveways stay clear."
      },
      {
        "title": "Decades of accumulated contents",
        "desc": "Long-held family homes often have full basements and attics. Packing help lets you sort keep, store and pass-on items before loading, with labels carried through to the new home."
      }
    ],
    "serviceFocus": [
      "Family Home Moving",
      "Full-Service Packing",
      "Antique Handling",
      "Downsizing Support"
    ],
    "faqs": [
      {
        "question": "My house has many front steps. Does that affect the quote?",
        "answer": "It can affect how long the move takes, and DCA uses transparent hourly pricing. A free in-home estimate lets Denis see the steps and give you a realistic picture."
      },
      {
        "question": "What happens if the weather turns on moving day?",
        "answer": "Discuss a wet or icy day plan when you book. Clearing and salting walks beforehand helps, and wrapping protects furniture on the way to the truck."
      },
      {
        "question": "Can you help us downsize from a long-time family home?",
        "answer": "Yes. DCA can pack, move to the new residence and direct other pieces to storage options. Decide early which items are going where so each is labelled correctly."
      }
    ],
    "nearbySlugs": [
      "forest-hill",
      "bridle-path",
      "north-york",
      "leaside"
    ],
    "isLuxuryEstateMarket": true
  },
  {
    "slug": "leaside",
    "name": "Leaside",
    "region": "East York, Toronto",
    "metaTitle": "Leaside Movers | Owner-Operated | DCA Moving",
    "metaDescription": "Leaside movers who plan for shared drives, snug stairs and full basements. Owner-operated since 2017. (416) 832-7474.",
    "heroEyebrow": "Leaside Movers",
    "heroTitle": "Leaside homes, wrapped and moved with precision",
    "heroSubtitle": "Brick houses, shared driveways and busy family schedules, handled by an owner-operated crew with a Leaside review to show for it.",
    "localIntro": [
      "Leaside was planned as its own town and largely built out in the 1930s and 1940s, leaving a consistent streetscape of brick detached and semi-detached houses. Many have been renovated with rear additions and finished basements, so there can be far more to move than the front of the house suggests.",
      "The practical pinch points are familiar: mutual driveways too tight for a moving truck, street parking shared with neighbours and Bayview Avenue shoppers, and basement or upper-floor stairs with low headroom and sharp turns. Measuring large furniture against those openings ahead of time prevents surprises."
    ],
    "highlights": [
      {
        "title": "Mutual driveways",
        "desc": "A truck often cannot use a shared drive, and blocking it affects the neighbour. We plan curbside loading and ask you to give next door notice of the date."
      },
      {
        "title": "Basement stair squeeze",
        "desc": "Sectionals and treadmills that went in during a renovation may not come out whole. Denis flags them at the estimate and the crew disassembles what can be taken apart."
      },
      {
        "title": "Full family households",
        "desc": "Toys, sports gear and kitchen contents add up. Optional packing and clear room labels keep essentials easy to find on the first night."
      }
    ],
    "serviceFocus": [
      "House Moving",
      "Furniture Wrapping & Protection",
      "Packing Services",
      "Family Relocation"
    ],
    "faqs": [
      {
        "question": "Have you moved homes in Leaside before?",
        "answer": "Yes. Reviewer Alayna Lea described Denis and the team working a 16-hour day to carefully wrap and move every item in their Leaside home."
      },
      {
        "question": "Can the truck park in a shared driveway?",
        "answer": "Usually it is better not to count on it. Check the frontage with Denis during the estimate, and let your neighbour know the date in case access is needed."
      },
      {
        "question": "Can a large home be moved in one day?",
        "answer": "It depends on volume, packing readiness and access. An in-home estimate gives the best indication. Finishing packing early, or booking packing help, makes the day more predictable."
      }
    ],
    "nearbySlugs": [
      "toronto",
      "lawrence-park",
      "bridle-path",
      "north-york"
    ],
    "isLuxuryEstateMarket": false,
    "featuredReviewName": "Alayna Lea"
  },
  {
    "slug": "north-york",
    "name": "North York",
    "region": "Toronto",
    "metaTitle": "North York Movers | Condos & Homes | DCA Moving",
    "metaDescription": "North York movers for Yonge corridor condos, townhomes, bungalows and new builds. 5.0★ on Google. (416) 832-7474.",
    "heroEyebrow": "North York Movers",
    "heroTitle": "From Willowdale towers to Don Mills townhomes",
    "heroSubtitle": "One district, many building types. Your move is planned around the home you are leaving and the one you are entering.",
    "localIntro": [
      "North York covers a wide spread of housing. High-rise condos cluster along Yonge Street around Sheppard and North York Centre, Don Mills offers townhomes and apartments from its mid-century planned community, and many neighbourhoods have post-war bungalows and split-levels next to large new infill houses.",
      "That variety means access rules change from one address to the next. Towers often require elevator reservations and use of a loading area, townhouse complexes may have narrow internal lanes and visitor parking limits, and split-levels turn every room into a short flight of stairs. Moves along major arteries also benefit from timing that avoids peak traffic."
    ],
    "highlights": [
      {
        "title": "Shared loading areas",
        "desc": "Tower docks can be booked by several residents. Confirm your window with management, and Denis will sequence the load to make full use of it."
      },
      {
        "title": "Townhouse complex access",
        "desc": "Internal roads and overhead clearances can keep a truck away from your door. We ask about site rules at the estimate and plan the parking spot and carry accordingly."
      },
      {
        "title": "Split-level layouts",
        "desc": "Repeated short stairs slow a move and tire a crew. Loading is organized level by level, with furniture wrapped first and bulky pieces disassembled where practical."
      }
    ],
    "serviceFocus": [
      "Condo Moving",
      "Townhouse Moving",
      "House Moving",
      "Office Relocation"
    ],
    "faqs": [
      {
        "question": "Do you move condos near Yonge and Sheppard?",
        "answer": "Yes, DCA moves condos across North York. Send Denis your building's elevator, dock and insurance certificate rules for both addresses before the date."
      },
      {
        "question": "Can you move a small office as well as a home?",
        "answer": "Yes. DCA handles low-downtime office relocations, including workstations, executive furniture and equipment. Share building access hours when requesting a quote."
      },
      {
        "question": "We are moving out before a rebuild. Is storage available?",
        "answer": "Yes, storage options including climate-controlled storage are available. Separate what you need in your temporary home from what can stay stored."
      }
    ],
    "nearbySlugs": [
      "lawrence-park",
      "bridle-path",
      "vaughan",
      "richmond-hill"
    ],
    "isLuxuryEstateMarket": false
  },
  {
    "slug": "vaughan",
    "name": "Vaughan",
    "region": "York Region",
    "metaTitle": "Vaughan Movers Based in Concord | DCA Moving",
    "metaDescription": "Vaughan movers headquartered in Concord. Family homes, condos and long-distance moves. Call Denis at (416) 832-7474.",
    "heroEyebrow": "Based in Concord, Vaughan",
    "heroTitle": "Your Vaughan movers, headquartered in Vaughan",
    "heroSubtitle": "DCA Moving is based at 53 Sherwood Park Dr in Concord and serves Maple, Woodbridge, Kleinburg and Thornhill.",
    "localIntro": [
      "This is DCA Moving's home city, with headquarters at 53 Sherwood Park Dr, Concord, ON L4K 4X7. Vaughan's housing is dominated by roomy detached and semi-detached family homes and townhouses, with larger properties in places such as Kleinburg and a growing set of condo towers around Vaughan Metropolitan Centre.",
      "Suburban does not always mean simple. Big houses carry a lot of volume across two storeys and a basement, newer subdivisions may have unfinished roads or busy construction access, and closing days can leave a gap between handing over one set of keys and receiving the next. Condo moves near the subway add elevator booking to the list."
    ],
    "highlights": [
      {
        "title": "High-volume family homes",
        "desc": "Garages, basements and five bedrooms fill a truck fast. An in-home estimate sizes the job properly, so truck space and time are planned before moving day."
      },
      {
        "title": "Closing-day key gaps",
        "desc": "Possession times do not always line up. Tell Denis your lawyer's expected timing and ask about POD loading or storage options if there may be a longer gap."
      },
      {
        "title": "New-build conditions",
        "desc": "Mud, gravel and fresh floors are common at a new address. Confirm driveway and builder access in advance so the crew can plan a clean route inside."
      }
    ],
    "serviceFocus": [
      "Large Family Home Moving",
      "Long-Distance Moving",
      "Packing Services",
      "Storage & POD Loading"
    ],
    "faqs": [
      {
        "question": "Where is DCA Moving located?",
        "answer": "At 53 Sherwood Park Dr, Concord, ON L4K 4X7, in Vaughan. You can reach Denis at (416) 832-7474 or hello@dcamoving.ca."
      },
      {
        "question": "Can you handle a large move from Vaughan to another city?",
        "answer": "Yes. Douglas & Marina S reviewed a move of a full 5-bedroom home from Vaughan to Barrie, saying Denis and the team handled everything very professionally."
      },
      {
        "question": "Do you move pianos, safes and home gyms?",
        "answer": "Yes. DCA has experience and equipment for pianos, pool tables, safes and home gyms. Mention them when requesting your estimate, with their locations in the house."
      }
    ],
    "nearbySlugs": [
      "richmond-hill",
      "north-york",
      "toronto",
      "mississauga"
    ],
    "isLuxuryEstateMarket": false,
    "featuredReviewName": "Douglas & Marina S"
  },
  {
    "slug": "richmond-hill",
    "name": "Richmond Hill",
    "region": "York Region",
    "metaTitle": "Richmond Hill Movers | DCA Moving",
    "metaDescription": "Richmond Hill movers for Mill Pond, Bayview Hill and Oak Ridges homes. Owner-operated, 5.0★ Google. (416) 832-7474.",
    "heroEyebrow": "Richmond Hill Movers",
    "heroTitle": "Richmond Hill moving, from Mill Pond to Oak Ridges",
    "heroSubtitle": "Older village-area houses, large suburban homes and Yonge Street condos, each planned on its own terms by a nearby Concord company.",
    "localIntro": [
      "Richmond Hill grew outward from its village core on Yonge Street. Around Mill Pond you find older and heritage houses on established lots, Bayview Hill is known for large detached homes, Oak Ridges blends newer subdivisions with rolling moraine landscape, and condos and townhomes continue to rise along the main corridors.",
      "Each setting brings its own wrinkle. Heritage homes can have narrow doorways and uneven steps, large houses often have curved staircases and two-storey foyers with heavy light fixtures nearby, and sloped driveways in hillier pockets affect how a truck is parked and loaded. DCA's Concord headquarters is a short trip away."
    ],
    "highlights": [
      {
        "title": "Curved staircases",
        "desc": "Long furniture on a curve needs clearance overhead and at the railing. The crew measures doubtful pieces, removes legs or components where possible and wraps before carrying."
      },
      {
        "title": "Sloped driveways",
        "desc": "A steep drive can make curbside loading the safer choice. Denis looks at the grade during the estimate and plans the truck position and equipment."
      },
      {
        "title": "Older doorways and floors",
        "desc": "Village-era homes reward patience. Doors and tight corners are checked ahead, and oversized items are disassembled instead of forced through."
      }
    ],
    "serviceFocus": [
      "House Moving",
      "Townhouse & Condo Moving",
      "Specialty Item Handling",
      "Packing Services"
    ],
    "faqs": [
      {
        "question": "Do you serve Oak Ridges as well as central Richmond Hill?",
        "answer": "Yes. DCA serves Richmond Hill, including Oak Ridges. Include both addresses in your quote request so access and travel are considered."
      },
      {
        "question": "Will a sloped driveway cause problems?",
        "answer": "Not usually, but it should be planned for. Mention it at booking, and keep the surface clear of ice and snow on winter moving days."
      },
      {
        "question": "Can you move just a few heavy pieces?",
        "answer": "Ask Denis. DCA handles specialty items such as pianos, safes and pool tables. Send dimensions, approximate weight if known, and the stairs involved."
      }
    ],
    "nearbySlugs": [
      "vaughan",
      "north-york",
      "toronto"
    ],
    "isLuxuryEstateMarket": false
  },
  {
    "slug": "oakville",
    "name": "Oakville",
    "region": "Halton Region",
    "metaTitle": "Oakville Movers | Estate & Home Moves | DCA Moving",
    "metaDescription": "Oakville moving for lakeside estates, heritage homes and new townhomes. Fine art care available. (416) 832-7474.",
    "heroEyebrow": "Oakville Movers",
    "heroTitle": "Lakeside estates and new townhomes, moved with equal care",
    "heroSubtitle": "Owner-operated moving with white-glove options for Oakville households, from Old Oakville to north of Dundas.",
    "localIntro": [
      "Oakville has a distinct split in its housing. South of the highway, Old Oakville and the lakeshore areas include heritage houses and substantial estate homes on deep, treed lots, while Bronte mixes lakeside condos with established streets. To the north, newer communities around Dundas Street feature townhomes and compact detached houses.",
      "Moves in the older south end often involve antiques, art, long driveways and heritage details worth protecting. Newer townhomes present a different puzzle: three or more levels, narrow stairwells and limited visitor parking. Since Oakville is a cross-region trip from DCA's Concord base, confirming inventory and access early helps the day start efficiently."
    ],
    "highlights": [
      {
        "title": "Collections and antiques",
        "desc": "Lakeshore households may have pieces that cannot be replaced. Archival wrapping and custom crating are planned after Denis has seen the items."
      },
      {
        "title": "Tall, narrow townhomes",
        "desc": "Several flights and tight turns add time. The crew disassembles large furniture where possible and stages by floor to keep stairwells clear."
      },
      {
        "title": "Highway travel timing",
        "desc": "QEW and 403 traffic can shift a schedule. Start time and loading order are agreed in advance, with essentials loaded to come off first."
      }
    ],
    "serviceFocus": [
      "White-Glove Estate Moving",
      "Fine Art & Antique Handling",
      "Townhouse Moving",
      "Packing & Storage"
    ],
    "faqs": [
      {
        "question": "Do your Concord-based movers serve Oakville?",
        "answer": "Yes. Oakville is part of DCA's service area. Ask Denis how travel time is reflected in your quote so there are no surprises."
      },
      {
        "question": "Can you crate artwork for an Oakville estate move?",
        "answer": "Yes, custom wooden crating and archival wrapping are available. Share dimensions and any condition concerns before moving day so crates can be prepared."
      },
      {
        "question": "What should I check before a townhome move?",
        "answer": "Check visitor parking rules, any condo or management requirements, and whether large furniture fits the stair turns. Mention all three at your estimate."
      }
    ],
    "nearbySlugs": [
      "mississauga",
      "toronto",
      "vaughan"
    ],
    "isLuxuryEstateMarket": true
  },
  {
    "slug": "mississauga",
    "name": "Mississauga",
    "region": "Peel Region",
    "metaTitle": "Mississauga Movers | Condos & Homes | DCA Moving",
    "metaDescription": "Mississauga movers for City Centre condos, Port Credit, Lorne Park and family homes. 200+ Google reviews. (416) 832-7474.",
    "heroEyebrow": "Mississauga Movers",
    "heroTitle": "City Centre high-rise or Lorne Park lot, planned properly",
    "heroSubtitle": "Owner-operated moving across Mississauga, with Denis scoping elevators, driveways and volume before the truck arrives.",
    "localIntro": [
      "Mississauga is large and varied. The City Centre around Square One is a dense cluster of condo towers, Port Credit and Streetsville keep a village feel with a mix of older houses and newer infill, Lorne Park is known for big wooded lots, and Erin Mills and Meadowvale offer established family subdivisions.",
      "For tower residents the move turns on elevator bookings, loading docks and long corridor carries. For houses it turns on volume, basements and garages, plus mature trees and long driveways in the lakeside pockets. Cross-town distances and highway traffic make a clear schedule worthwhile, particularly when both addresses have time restrictions."
    ],
    "highlights": [
      {
        "title": "Long condo corridors",
        "desc": "A unit far from the service elevator adds minutes to every trip. Items are boxed, wrapped and staged so the crew can make the most of your elevator booking."
      },
      {
        "title": "Two timed buildings",
        "desc": "Elevator windows at both ends must line up with the drive between them. Send both sets of rules to Denis so the schedule is realistic."
      },
      {
        "title": "Wooded lots and long drives",
        "desc": "Branches and gravel or narrow drives can limit truck access in lakeside areas. Denis checks the approach and plans parking and carry distance."
      }
    ],
    "serviceFocus": [
      "High-Rise Condo Moving",
      "Family Home Moving",
      "Packing Services",
      "Office Relocation"
    ],
    "faqs": [
      {
        "question": "What do I arrange before a City Centre condo move?",
        "answer": "Reserve the service elevator, ask about the loading dock and deposit, and request any insurance certificate requirements from management. Forward them to Denis early."
      },
      {
        "question": "Is packing available for a Mississauga move?",
        "answer": "Yes. DCA offers full-service packing and unpacking, materials and wardrobe boxes. You can also pack yourself and book moving only."
      },
      {
        "question": "How is a local move priced?",
        "answer": "DCA uses transparent hourly pricing. Volume, stairs, elevator access and packing readiness affect the time required, so request a free estimate at (416) 832-7474."
      }
    ],
    "nearbySlugs": [
      "oakville",
      "toronto",
      "vaughan"
    ],
    "isLuxuryEstateMarket": false
  }
];

const AREA_BY_SLUG = new Map(SERVICE_AREAS.map((area) => [area.slug, area]));
const SLUG_BY_NAME = new Map(SERVICE_AREAS.map((area) => [area.name.toLowerCase(), area.slug]));

export function getServiceAreaBySlug(slug: string): ServiceArea | undefined {
  return AREA_BY_SLUG.get(slug);
}

export function getServiceAreaSlugByName(name: string): string | undefined {
  return SLUG_BY_NAME.get(name.toLowerCase());
}
