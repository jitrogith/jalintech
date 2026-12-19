'use strict';

const SERVICES = [
  {
    title: 'Company Profile Website',
    slug: 'company-profile-website',
    short_description: 'Present your business identity, services, and contact channels with credibility and clarity.',
    description: 'A modern, responsive company profile website designed to introduce your company, highlight core offerings, and convert visitors into inquiries via structured contact forms and WhatsApp.',
    icon: 'Globe',
    key_features: ['Custom brand-aligned UI design', 'Responsive desktop & mobile layouts', 'On-page SEO structure & metadata', 'Integrated inquiry & WhatsApp CTA'],
    business_benefits: ['Builds immediate trust with prospective partners', 'Centralizes accurate company and service details', 'Makes it easy for leads to reach your sales team'],
    use_cases: ['Corporate holdings & B2B suppliers', 'Consulting, legal & accounting firms', 'Contractors & service providers'],
    sort_order: 1,
  },
  {
    title: 'E-Commerce Website',
    slug: 'e-commerce-website',
    short_description: 'Launch an online storefront with organized product catalogs, cart flows, and order notifications.',
    description: 'Sell physical or digital products cleanly online with category navigation, search, shopping cart UI, and flexible checkout integrations tailored to your fulfillment workflow.',
    icon: 'ShoppingCart',
    key_features: ['Filterable product catalog & variants', 'Interactive shopping cart drawer', 'Order management & admin catalog', 'Payment gateway or WhatsApp checkout'],
    business_benefits: ['Expands sales reach beyond physical locations', 'Reduces manual order handling via chat', 'Showcases products cleanly on mobile devices'],
    use_cases: ['Apparel & lifestyle brands', 'Specialty food & retail stores', 'B2B wholesale product catalogs'],
    sort_order: 2,
  },
  {
    title: 'Landing Page',
    slug: 'landing-page',
    short_description: 'Focused single-page experiences built for product launches, campaigns, and lead generation.',
    description: 'High-clarity landing pages engineered to communicate one core offer, address visitor questions, and drive registrations or inquiries quickly.',
    icon: 'Layout',
    key_features: ['Conversion-focused section hierarchy', 'Fast initial load performance', 'Lead capture form with validation', 'Analytics & campaign tracking ready'],
    business_benefits: ['Supports paid ads and marketing campaigns effectively', 'Faster turnaround for new product launches', 'Clear call-to-action paths without distractions'],
    use_cases: ['Property project launches', 'Course & workshop registrations', 'Seasonal promotional campaigns'],
    sort_order: 3,
  },
  {
    title: 'Custom Web Application',
    slug: 'custom-web-application',
    short_description: 'Bespoke full-stack web software built around your exact business rules and data flows.',
    description: 'When off-the-shelf tools do not fit your operations, we architect custom React and Node.js applications backed by relational MySQL databases and role-based access control.',
    icon: 'Cpu',
    key_features: ['Role-based user authentication', 'RESTful API & relational MySQL schema', 'Custom dashboards & reporting views', 'Input validation & audit-ready structure'],
    business_benefits: ['Eliminates repetitive spreadsheet workarounds', 'Protects internal data with structured permissions', 'Scales cleanly as new modules are added'],
    use_cases: ['Client & partner portals', 'Booking & reservation platforms', 'Custom quotation & catalog engines'],
    sort_order: 4,
  },
  {
    title: 'Business Management System',
    slug: 'business-management-system',
    short_description: 'Internal operations dashboards for tracking inquiries, inventory, schedules, and team workflows.',
    description: 'Centralize day-to-day operational data into one secure web console—enabling managers and staff to track statuses, update records, and monitor key metrics in real time.',
    icon: 'Briefcase',
    key_features: ['Centralized KPI overview dashboard', 'Status pipeline & internal notes', 'Structured search, filtering & exports', 'Secure multi-role access control'],
    business_benefits: ['Improves visibility across teams and departments', 'Reduces missed follow-ups and manual errors', 'Keeps operational records organized in MySQL'],
    use_cases: ['Lead & inquiry CRM pipelines', 'Clinic & service scheduling desks', 'Dealer inventory & quotation tracking'],
    sort_order: 5,
  },
  {
    title: 'Website Maintenance',
    slug: 'website-maintenance',
    short_description: 'Ongoing technical support, security updates, backups, and iterative content improvements.',
    description: 'Keep your website reliable and up to date after launch with scheduled backups, dependency updates, uptime monitoring, and responsive technical assistance.',
    icon: 'Wrench',
    key_features: ['Routine security & dependency updates', 'Database & media backup routines', 'Performance & broken-link checks', 'Priority bug fixes & layout updates'],
    business_benefits: ['Prevents unexpected downtime or stale content', 'Frees internal staff from technical upkeep', 'Ensures continuous compatibility on modern browsers'],
    use_cases: ['Active corporate & marketing sites', 'E-commerce catalogs with regular promos', 'Growing web applications needing iterations'],
    sort_order: 6,
  },
];

const PRICING = [
  {
    name: 'Starter Website',
    slug: 'starter-website',
    subtitle: 'Ideal for personal brands, micro-businesses & focused campaigns.',
    starting_price: 1500000,
    price_label: 'Rp1.500.000',
    is_custom: false,
    is_highlighted: false,
    sort_order: 1,
    features: [
      'One-page responsive website',
      'Mobile & desktop friendly layout',
      'Contact form or WhatsApp CTA',
      'Basic on-page SEO setup',
    ],
  },
  {
    name: 'Business Website',
    slug: 'business-website',
    subtitle: 'Built for growing companies needing multi-page structure.',
    starting_price: 3500000,
    price_label: 'Rp3.500.000',
    is_custom: false,
    is_highlighted: true,
    sort_order: 2,
    features: [
      'Multi-page website architecture',
      'CMS-ready structure where applicable',
      'Lead inquiry & contact form',
      'Basic SEO & Google Maps integration',
    ],
  },
  {
    name: 'Professional Website',
    slug: 'professional-website',
    subtitle: 'Tailored for businesses requiring richer features & dynamic data.',
    starting_price: 6500000,
    price_label: 'Rp6.500.000',
    is_custom: false,
    is_highlighted: false,
    sort_order: 3,
    features: [
      'Advanced tailored UI/UX design',
      'Custom interactive sections',
      'Database integration where required',
      'Admin functionality where scoped',
    ],
  },
  {
    name: 'Custom Web Application',
    slug: 'custom-web-application',
    subtitle: 'Full-stack systems scoped around your unique operations.',
    starting_price: null,
    price_label: 'Custom Quotation',
    is_custom: true,
    is_highlighted: false,
    sort_order: 4,
    features: [
      'Custom system architecture & database',
      'Role-based access & secure APIs',
      'Tailored workflows & reporting',
      'Dedicated consultation & scoping',
    ],
  },
];

const PORTFOLIO = [
  {
    title: 'Automotive Dealership & Finance Simulator Platform',
    slug: 'automotive-dealership-finance-platform',
    category_name: 'Automotive',
    summary: 'Demo architecture featuring filterable vehicle catalogs, technical spec sheets, and an interactive monthly installment estimator.',
    description: 'A representative dealership web platform built to demonstrate how automotive showrooms can present technical specifications and financing options cleanly on both desktop and mobile.',
    challenge: 'Prospective buyers often struggle to compare unit specs and estimate down payments without calling a sales representative.',
    solution: 'Built a responsive dark-theme showroom interface with instant category filters, interactive DP/tenor sliders, and a streamlined test-ride booking form.',
    technologies: ['React.js', 'Tailwind CSS', 'Interactive Calculators', 'Express REST API'],
    cover_image: '/assets/portfolio-1.svg',
    demo_url: '/demo/automotive',
    is_demo_sample: true,
    is_featured: true,
    sort_order: 1,
  },
  {
    title: 'Real Estate Search & Advisor Portal',
    slug: 'real-estate-search-advisor-portal',
    category_name: 'Property / Real Estate',
    summary: 'Sample property marketplace with keyword search, property type filtering, unit detail modals, and advisor lead capture.',
    description: 'Representative real estate portal engineered to help property agencies organize residential and commercial listings with quick inspection drawers.',
    challenge: 'Property shoppers need fast filtering by district and property category alongside clear contact paths to advisors.',
    solution: 'Implemented a search-first hero, responsive property cards displaying key room metrics, and an inspection modal tied to an inquiry workflow.',
    technologies: ['React.js', 'Tailwind CSS', 'Dynamic Filtering', 'MySQL'],
    cover_image: '/assets/portfolio-2.svg',
    demo_url: '/demo/property',
    is_demo_sample: true,
    is_featured: true,
    sort_order: 2,
  },
  {
    title: 'Direct-to-Consumer Minimalist Storefront',
    slug: 'dtc-minimalist-storefront',
    category_name: 'E-Commerce',
    summary: 'Demo retail storefront demonstrating category merchandising, live slide-over cart state, and streamlined checkout UX.',
    description: 'A sample e-commerce storefront crafted for lifestyle and apparel brands seeking fast navigation and friction-free cart management.',
    challenge: 'Heavy e-commerce themes often slow down mobile shoppers and hide cart summaries behind extra page reloads.',
    solution: 'Created a lightweight storefront with instant category switching and a slide-over cart drawer that updates quantities and subtotals immediately.',
    technologies: ['React.js', 'Tailwind CSS', 'Cart State Hooks', 'Node.js'],
    cover_image: '/assets/portfolio-3.svg',
    demo_url: '/demo/ecommerce',
    is_demo_sample: true,
    is_featured: true,
    sort_order: 3,
  },
  {
    title: 'Outpatient Clinic & Appointment Portal',
    slug: 'outpatient-clinic-appointment-portal',
    category_name: 'Healthcare',
    summary: 'Representative clinic profile highlighting specialist doctor schedules and a structured online appointment request flow.',
    description: 'A sample medical clinic website built to present clinic hours, specialist departments, and patient appointment requests clearly.',
    challenge: 'Patients visiting clinic websites primarily want doctor availability and a straightforward way to request a visit.',
    solution: 'Designed an accessible cyan-and-white clinical interface pairing doctor schedule cards with a pre-filled appointment request form.',
    technologies: ['React.js', 'Tailwind CSS', 'Form Validation', 'Sequelize / MySQL'],
    cover_image: '/assets/portfolio-4.svg',
    demo_url: '/demo/healthcare',
    is_demo_sample: true,
    is_featured: false,
    sort_order: 4,
  },
];

module.exports = {
  async up(queryInterface) {
    const existingServices = await queryInterface.sequelize.query(
      'SELECT slug FROM services',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const svcSlugs = new Set(existingServices.map((s) => s.slug));

    for (const svc of SERVICES) {
      if (svcSlugs.has(svc.slug)) continue;
      await queryInterface.bulkInsert('services', [
        {
          ...svc,
          key_features: JSON.stringify(svc.key_features),
          business_benefits: JSON.stringify(svc.business_benefits),
          use_cases: JSON.stringify(svc.use_cases),
          is_published: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }

    const existingPricing = await queryInterface.sequelize.query(
      'SELECT slug FROM pricing_packages',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const pkgSlugs = new Set(existingPricing.map((p) => p.slug));

    for (const pkg of PRICING) {
      if (pkgSlugs.has(pkg.slug)) continue;
      const { features, ...pkgData } = pkg;
      await queryInterface.bulkInsert('pricing_packages', [
        {
          ...pkgData,
          is_published: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
      const [created] = await queryInterface.sequelize.query(
        'SELECT id FROM pricing_packages WHERE slug = :slug LIMIT 1',
        { replacements: { slug: pkg.slug }, type: queryInterface.sequelize.QueryTypes.SELECT }
      );
      if (created && features.length > 0) {
        await queryInterface.bulkInsert(
          'pricing_features',
          features.map((text, idx) => ({
            pricing_package_id: created.id,
            feature_text: text,
            is_included: true,
            sort_order: idx,
            created_at: new Date(),
            updated_at: new Date(),
          }))
        );
      }
    }

    const existingPortfolio = await queryInterface.sequelize.query(
      'SELECT slug FROM portfolio_projects',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const portSlugs = new Set(existingPortfolio.map((p) => p.slug));

    for (const proj of PORTFOLIO) {
      if (portSlugs.has(proj.slug)) continue;
      await queryInterface.bulkInsert('portfolio_projects', [
        {
          ...proj,
          technologies: JSON.stringify(proj.technologies),
          is_published: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('portfolio_projects', null, {});
    await queryInterface.bulkDelete('pricing_features', null, {});
    await queryInterface.bulkDelete('pricing_packages', null, {});
    await queryInterface.bulkDelete('services', null, {});
  },
};
