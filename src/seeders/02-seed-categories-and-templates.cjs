'use strict';

const CATEGORIES = [
  { name: 'Automotive / Motorcycle Dealer', slug: 'automotive-motorcycle-dealer', description: 'Showroom catalogs, unit specifications, and financing estimators.', icon: 'Bike', sort_order: 1 },
  { name: 'Restaurant / Cafe', slug: 'restaurant-cafe', description: 'Menus, culinary galleries, and online table reservations.', icon: 'UtensilsCrossed', sort_order: 2 },
  { name: 'Property / Real Estate', slug: 'property-real-estate', description: 'Searchable property listings, agent profiles, and viewing inquiries.', icon: 'Home', sort_order: 3 },
  { name: 'E-Commerce', slug: 'ecommerce', description: 'Online storefronts with category navigation and shopping cart UI.', icon: 'ShoppingBag', sort_order: 4 },
  { name: 'Education / Course', slug: 'education-course', description: 'Course catalogs, mentor profiles, and cohort registration.', icon: 'GraduationCap', sort_order: 5 },
  { name: 'Healthcare / Clinic', slug: 'healthcare-clinic', description: 'Medical services, doctor schedules, and appointment inquiries.', icon: 'Stethoscope', sort_order: 6 },
  { name: 'Corporate / Company Profile', slug: 'corporate-company-profile', description: 'Enterprise divisions, leadership profiles, and partner inquiries.', icon: 'Building2', sort_order: 7 },
  { name: 'Hotel / Hospitality', slug: 'hotel-hospitality', description: 'Suite showcases, amenities, and stay availability requests.', icon: 'Bed', sort_order: 8 },
  { name: 'Construction / Contractor', slug: 'construction-contractor', description: 'Engineering capabilities, project track records, and RFQ forms.', icon: 'HardHat', sort_order: 9 },
  { name: 'Professional Services', slug: 'professional-services', description: 'Advisory packages, case studies, and consultation booking.', icon: 'Scale', sort_order: 10 },
];

const TEMPLATES = [
  {
    categorySlug: 'automotive-motorcycle-dealer',
    name: 'Sinar Jaya Motor Dealer',
    slug: 'veloce-motorworks-dealer',
    short_description: 'Dealership showroom website featuring motorcycle catalog, category filtering, monthly credit simulator, dealer specs, and booking CTA.',
    full_description: 'Designed for motorcycle dealerships, powersports showrooms, and automotive retailers. Visitors can filter models by category, compare technical specifications, simulate down payment and tenor options, and request a test ride directly.',
    starting_price: 3500000,
    demo_route: '/demo/automotive',
    cover_image: '/assets/automotif/hero-showroom.webp',
    tech_stack: ['React', 'Tailwind CSS', 'Interactive Estimator', 'Express API'],
    pages_included: ['Showroom Hero', 'Vehicle Catalog', 'Specs Comparison', 'Installment Simulator', 'Test Ride Form'],
    popularity_score: 94,
    is_featured: false,
    features: [
      'Filterable motorcycle & vehicle catalog',
      'Interactive monthly financing & DP calculator',
      'Test ride booking request form',
      'Mobile-responsive showroom layout',
    ],
  },
  {
    categorySlug: 'restaurant-cafe',
    name: 'Santai Bistro & Roastery',
    slug: 'santai-bistro-roastery',
    short_description: 'Warm editorial restaurant and cafe template featuring filterable seasonal menus, dining gallery, and table reservation form.',
    full_description: 'Crafted for independent bistros, specialty coffee roasteries, and dining rooms. Pairs refined serif typography with interactive course filters and a clean table booking flow.',
    starting_price: 2500000,
    demo_route: '/demo/restaurant',
    cover_image: '/assets/demo-restaurant.svg',
    tech_stack: ['React', 'Tailwind CSS', 'Playfair Typography', 'Responsive UI'],
    pages_included: ['Editorial Hero', 'Course-Filtered Menu', 'Kitchen Story', 'Reservation Form', 'Hours & Location'],
    popularity_score: 89,
    is_featured: false,
    features: [
      'Category-filtered food & beverage menu',
      'Online table reservation request form',
      'Editorial typography & warm hospitality palette',
      'Opening hours and location showcase',
    ],
  },
  {
    categorySlug: 'property-real-estate',
    name: 'TerraVerde Realty Portal',
    slug: 'terraverde-realty-portal',
    short_description: 'Search-first real estate listing portal with property type filters, unit inspection modal, and senior advisor profile.',
    full_description: 'Built for property agencies, boutique developers, and real estate brokers who need searchable listings with bedroom/area metrics and private viewing inquiries.',
    starting_price: 4500000,
    demo_route: '/demo/property',
    cover_image: '/assets/demo-property.svg',
    tech_stack: ['React', 'Tailwind CSS', 'Search & Filter Engine', 'REST API Ready'],
    pages_included: ['Search Hero', 'Property Listings Grid', 'Property Detail Modal', 'Advisor Profile', 'Viewing Request'],
    popularity_score: 88,
    is_featured: false,
    features: [
      'Real-time keyword & property type filter',
      'Property detail inspection modal',
      'Agent / advisor profile highlight',
      'Private viewing inquiry workflow',
    ],
  },
  {
    categorySlug: 'ecommerce',
    name: 'Mono & Co. Storefront',
    slug: 'mono-co-storefront',
    short_description: 'Minimalist online retail storefront with category merchandising, promotional banner, and interactive slide-over shopping cart.',
    full_description: 'Ideal for apparel labels, lifestyle goods, and direct-to-consumer brands. Includes product category tabs, promotional bar, and a functioning slide-over cart drawer with live subtotal calculation.',
    starting_price: 4800000,
    demo_route: '/demo/ecommerce',
    cover_image: '/assets/demo-ecommerce.svg',
    tech_stack: ['React', 'Tailwind CSS', 'Cart State Management', 'Express Backend'],
    pages_included: ['Promo Bar', 'Featured Drop Banner', 'Filterable Product Grid', 'Slide-Over Cart Drawer'],
    popularity_score: 90,
    is_featured: false,
    features: [
      'Interactive slide-over shopping cart drawer',
      'Live quantity updates & subtotal calculation',
      'Category filter & promotional badges',
      'Clean retail product card layout',
    ],
  },
  {
    categorySlug: 'education-course',
    name: 'Akademi Digital Courses',
    slug: 'akademi-digital-courses',
    short_description: 'Modern course academy layout featuring track filtering, mentor highlights, learning benefits, and seat registration.',
    full_description: 'Designed for bootcamps, training centers, and online academies showcasing structured programs, instructor credentials, and student registration calls to action.',
    starting_price: 3200000,
    demo_route: '/demo/education',
    cover_image: '/assets/demo-education.svg',
    tech_stack: ['React', 'Tailwind CSS', 'Track Filter', 'Responsive Forms'],
    pages_included: ['Academy Hero', 'Program Highlights', 'Track-Filtered Catalog', 'Registration Flow'],
    popularity_score: 84,
    is_featured: false,
    features: [
      'Course catalog with track filtering',
      'Duration, level & instructor metadata',
      'Quick seat registration interaction',
      'Clean learning benefit breakdown',
    ],
  },
  {
    categorySlug: 'healthcare-clinic',
    name: 'Prima Care Clinic',
    slug: 'prima-care-clinic',
    short_description: 'Trustworthy medical clinic website with clinic hours bar, specialist doctor schedules, and online appointment requests.',
    full_description: 'Tailored for family clinics, dental studios, and specialist practices. Presents medical services clearly and lets patients select a doctor and submit appointment requests.',
    starting_price: 3500000,
    demo_route: '/demo/healthcare',
    cover_image: '/assets/demo-healthcare.svg',
    tech_stack: ['React', 'Tailwind CSS', 'Appointment Form', 'Accessible UI'],
    pages_included: ['Clinic Hours Bar', 'Medical Services', 'Doctor Schedule Directory', 'Appointment Request'],
    popularity_score: 87,
    is_featured: false,
    features: [
      'Specialist doctor directory & schedules',
      'Interactive appointment request form',
      'Clear medical services overview',
      'Mobile-friendly patient navigation',
    ],
  },
  {
    categorySlug: 'corporate-company-profile',
    name: 'Nusa Infrastructure Corporate',
    slug: 'nusa-infrastructure-corporate',
    short_description: 'Executive company profile template showcasing business divisions, governance stance, and leadership team.',
    full_description: 'Built for holding companies, B2B enterprises, and industrial groups seeking a structured, authoritative corporate presence for partners and stakeholders.',
    starting_price: 3500000,
    demo_route: '/demo/corporate',
    cover_image: '/assets/demo-corporate.svg',
    tech_stack: ['React', 'Tailwind CSS', 'Enterprise Layout', 'SEO Metadata'],
    pages_included: ['Executive Hero', 'Operating Divisions', 'Governance Card', 'Leadership Directory'],
    popularity_score: 86,
    is_featured: false,
    features: [
      'Numbered business division showcase',
      'Executive leadership team section',
      'Corporate governance highlight block',
      'Partner & investor inquiry CTA',
    ],
  },
  {
    categorySlug: 'hotel-hospitality',
    name: 'The Arundel Resort',
    slug: 'the-arundel-resort',
    short_description: 'Boutique resort & hotel website featuring suite comparisons, amenities strip, and real-time stay cost calculator.',
    full_description: 'Created for boutique hotels, villas, and coastal resorts. Combines warm sand-and-gold editorial styling with interactive room selection and multi-night stay estimation.',
    starting_price: 4200000,
    demo_route: '/demo/hotel',
    cover_image: '/assets/demo-hotel.svg',
    tech_stack: ['React', 'Tailwind CSS', 'Serif Typography', 'Booking Estimator'],
    pages_included: ['Resort Hero', 'Amenities Strip', 'Suite Selector', 'Stay Inquiry Calculator'],
    popularity_score: 85,
    is_featured: false,
    features: [
      'Interactive suite selection & rate estimator',
      'Amenities highlight strip',
      'Check-in & multi-night stay inquiry form',
      'Luxury boutique editorial aesthetic',
    ],
  },
  {
    categorySlug: 'construction-contractor',
    name: 'Garuda Konstruksi Mandiri',
    slug: 'garuda-konstruksi-mandiri',
    short_description: 'Industrial contractor showcase with engineering capabilities, project track record, and tender RFQ submission.',
    full_description: 'Engineered for civil contractors, steel fabricators, and industrial builders. Highlights capabilities, HSE readiness, ongoing and completed projects, and an RFQ brief form.',
    starting_price: 3500000,
    demo_route: '/demo/construction',
    cover_image: '/assets/demo-construction.svg',
    tech_stack: ['React', 'Tailwind CSS', 'Industrial Grid', 'RFQ Workflow'],
    pages_included: ['Contractor Hero', 'Capabilities Grid', 'Project Track Record', 'Tender RFQ Form'],
    popularity_score: 80,
    is_featured: false,
    features: [
      'Engineering & fleet capabilities grid',
      'Completed & ongoing project status list',
      'Direct tender / RFQ brief form',
      'Bold industrial dark & amber aesthetic',
    ],
  },
  {
    categorySlug: 'professional-services',
    name: 'Aditya & Partners Advisory',
    slug: 'aditya-partners-advisory',
    short_description: 'Consultancy & legal firm template with transparent advisory packages, representative case studies, and consultation booking.',
    full_description: 'Designed for law firms, tax consultants, and corporate advisory practices that want clear service tier presentation and credible case study summaries.',
    starting_price: 3500000,
    demo_route: '/demo/professional-services',
    cover_image: '/assets/demo-professional-services.svg',
    tech_stack: ['React', 'Tailwind CSS', 'Advisory Packages', 'Case Studies'],
    pages_included: ['Firm Header', 'Practice Focus', 'Advisory Packages', 'Case Studies'],
    popularity_score: 82,
    is_featured: false,
    features: [
      'Structured advisory & retainer packages',
      'Representative case study cards',
      'Executive consultation booking CTA',
      'Authoritative navy & serif visual system',
    ],
  },
];

module.exports = {
  async up(queryInterface) {
    const existingCats = await queryInterface.sequelize.query(
      'SELECT id, slug FROM categories',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const catMap = {};
    if (existingCats.length === 0) {
      await queryInterface.bulkInsert(
        'categories',
        CATEGORIES.map((c) => ({
          ...c,
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        }))
      );
      const inserted = await queryInterface.sequelize.query(
        'SELECT id, slug FROM categories',
        { type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      inserted.forEach((row) => {
        catMap[row.slug] = row.id;
      });
    } else {
      existingCats.forEach((row) => {
        catMap[row.slug] = row.id;
      });
    }

    const existingTpls = await queryInterface.sequelize.query(
      'SELECT slug FROM templates',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const existingSlugs = new Set(existingTpls.map((t) => t.slug));

    for (const tpl of TEMPLATES) {
      if (existingSlugs.has(tpl.slug)) continue;
      const categoryId = catMap[tpl.categorySlug];
      if (!categoryId) continue;

      await queryInterface.bulkInsert('templates', [
        {
          category_id: categoryId,
          name: tpl.name,
          slug: tpl.slug,
          short_description: tpl.short_description,
          full_description: tpl.full_description,
          starting_price: tpl.starting_price,
          demo_route: tpl.demo_route,
          cover_image: tpl.cover_image,
          tech_stack: JSON.stringify(tpl.tech_stack),
          pages_included: JSON.stringify(tpl.pages_included),
          responsive_support: true,
          popularity_score: tpl.popularity_score,
          is_featured: tpl.is_featured,
          is_published: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);

      const [created] = await queryInterface.sequelize.query(
        'SELECT id FROM templates WHERE slug = :slug LIMIT 1',
        { replacements: { slug: tpl.slug }, type: queryInterface.sequelize.QueryTypes.SELECT }
      );

      if (created && tpl.features.length > 0) {
        await queryInterface.bulkInsert(
          'template_features',
          tpl.features.map((feat, idx) => ({
            template_id: created.id,
            feature_text: feat,
            sort_order: idx,
            created_at: new Date(),
            updated_at: new Date(),
          }))
        );
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('template_features', null, {});
    await queryInterface.bulkDelete('templates', null, {});
    await queryInterface.bulkDelete('categories', null, {});
  },
};
