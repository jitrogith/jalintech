const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { sequelize, ClientWebsite, Category, Template } = require('../models');
const {
  CLIENT_ADMIN_USERNAME,
  CLIENT_ADMIN_PASSWORD,
} = require('../utils/ensureClientAdminUser');

const SHOWROOM_SLUGS = new Set(['carshowroom', 'carshowroom1', 'carshowroom2', 'carshowroom3']);
const SERVICEAC_SLUGS = new Set(['serviceac', 'serviceac1', 'serviceac2', 'serviceac3']);
const FLORIST_SLUGS = new Set([
  'ecomflorist1',
  'ecomflorist2',
  'ecomflorist3',
  'ecomflorist4',
  'ecomflorist5',
  'ecomflorist6',
  'ecomflorist7',
  'ecomflorist8',
  'ecomflorist9',
  'bungapapan1',
  'bungapapan2',
  'bungapapan3',
  'bungapapan4',
  'bungapapan5',
]);

function firstExisting(candidates) {
  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }
  return null;
}

function resolvePaths() {
  const appRoot = path.resolve(__dirname, '../..');
  const isHostingLayout =
    fs.existsSync(path.join(appRoot, 'public_web')) ||
    fs.existsSync(path.join(appRoot, 'production'));

  const productionRoot = process.env.PRODUCTION_EXPORT_DIR
    ? path.resolve(process.env.PRODUCTION_EXPORT_DIR)
    : isHostingLayout
      ? path.join(appRoot, 'production')
      : path.join(path.resolve(appRoot, '..'), 'production');

  const backendSrcDir = path.join(appRoot, 'src');
  const publicWebSource = firstExisting([
    path.join(appRoot, 'public_web'),
    path.resolve(appRoot, '../deploy-jalintech/public_web'),
    path.resolve(appRoot, '../frontend/dist'),
  ]);
  const uploadsSource = path.join(appRoot, 'uploads');
  const packageJsonSource = path.join(appRoot, 'package.json');
  const packageLockSource = firstExisting([
    path.join(appRoot, 'package-lock.json'),
    path.resolve(appRoot, '../deploy-jalintech/package-lock.json'),
  ]);
  const htaccessSource = firstExisting([
    path.join(appRoot, '.htaccess'),
    path.resolve(appRoot, '../deploy-jalintech/.htaccess'),
  ]);

  return {
    appRoot,
    productionRoot,
    backendSrcDir,
    publicWebSource,
    uploadsSource,
    packageJsonSource,
    packageLockSource,
    htaccessSource,
  };
}

function getChosenDemoKey(site) {
  const cfg = site?.custom_config && typeof site.custom_config === 'object' ? site.custom_config : {};
  const demoRoute = String(cfg.template_demo_route || '').trim();
  if (demoRoute.startsWith('/demo/')) return demoRoute.slice('/demo/'.length).toLowerCase();
  const slug = String(cfg.template_slug || '').trim().toLowerCase();
  if (slug === 'autoprime-car-showroom') return 'carshowroom';
  return slug;
}

function sqlVal(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'boolean') return val ? '1' : '0';
  if (typeof val === 'number') return Number.isFinite(val) ? String(val) : 'NULL';
  if (val instanceof Date) {
    if (Number.isNaN(val.getTime())) return 'NULL';
    const pad = (n) => String(n).padStart(2, '0');
    return `'${val.getUTCFullYear()}-${pad(val.getUTCMonth() + 1)}-${pad(val.getUTCDate())} ${pad(
      val.getUTCHours()
    )}:${pad(val.getUTCMinutes())}:${pad(val.getUTCSeconds())}'`;
  }
  if (typeof val === 'object') {
    return sequelize.escape(JSON.stringify(val));
  }
  return sequelize.escape(String(val));
}

async function queryTableExists(tableName) {
  const [rows] = await sequelize.query('SHOW TABLES LIKE :t', {
    replacements: { t: tableName },
  });
  return Array.isArray(rows) && rows.length > 0;
}

async function buildCreateTableSql(tableName) {
  const exists = await queryTableExists(tableName);
  if (!exists) return '';
  const [rows] = await sequelize.query(`SHOW CREATE TABLE \`${tableName}\``);
  const createStmt = rows?.[0]?.['Create Table'];
  if (!createStmt) return '';
  return `DROP TABLE IF EXISTS \`${tableName}\`;\n${createStmt};\n`;
}

function buildInsertSql(tableName, rows) {
  if (!Array.isArray(rows) || rows.length === 0) return '';
  const cols = Object.keys(rows[0]);
  const colList = cols.map((c) => `\`${c}\``).join(', ');
  const valuesSql = rows
    .map((row) => `(${cols.map((c) => sqlVal(row[c])).join(', ')})`)
    .join(',\n');
  return `INSERT INTO \`${tableName}\` (${colList}) VALUES\n${valuesSql};\n`;
}

async function generateClientDatabaseSql({ site, chosenDemoKey, safeSubdomain }) {
  const now = new Date();
  const passwordHash = await bcrypt.hash(CLIENT_ADMIN_PASSWORD, 12);
  const cfg = site.custom_config && typeof site.custom_config === 'object' ? site.custom_config : {};
  const isFlorist = FLORIST_SLUGS.has(chosenDemoKey);
  const isShowroom = SHOWROOM_SLUGS.has(chosenDemoKey);
  const isServiceAc = SERVICEAC_SLUGS.has(chosenDemoKey);

  const lines = [
    `-- JalinTech Standalone Client Database Export`,
    `-- Client Company : ${site.company_name}`,
    `-- Subdomain / User : ${safeSubdomain}`,
    `-- Template         : ${cfg.template_name || chosenDemoKey || 'category-default'}`,
    `-- Generated At     : ${now.toISOString()}`,
    '',
    'SET NAMES utf8mb4;',
    'SET FOREIGN_KEY_CHECKS = 0;',
    '',
  ];

  const tables = [
    'users',
    'categories',
    'templates',
    'template_features',
    'template_images',
    'website_settings',
    'client_websites',
  ];

  if (isFlorist) {
    tables.push(
      'florist_settings',
      'florist_categories',
      'florist_products',
      'florist_delivery_slots',
      'florist_blocked_dates',
      'florist_testimonials',
      'florist_custom_menus',
      'florist_customers',
      'florist_orders',
      'florist_order_items',
      'florist_payments',
      'florist_delivery_proofs',
      'florist_status_history'
    );
  } else if (isShowroom) {
    tables.push('car_brands', 'car_models', 'car_listings');
  } else if (isServiceAc) {
    tables.push(
      'serviceac_services',
      'serviceac_portfolios',
      'serviceac_testimonials',
      'serviceac_customers',
      'serviceac_requests',
      'serviceac_conversion_events'
    );
  }

  for (const tbl of tables) {
    const ddl = await buildCreateTableSql(tbl);
    if (ddl) {
      lines.push(ddl);
    }
  }

  // 1. Single client admin user (adminuser / Adminuser123#)
  lines.push(
    buildInsertSql('users', [
      {
        id: 1,
        name: site.company_name,
        email: CLIENT_ADMIN_USERNAME,
        password_hash: passwordHash,
        role: 'super_admin',
        is_active: 1,
        last_login_at: null,
        created_at: now,
        updated_at: now,
      },
    ])
  );

  // 2. Category + selected template metadata
  const [catRows] = await sequelize.query('SELECT * FROM categories WHERE id = :id LIMIT 1', {
    replacements: { id: site.category_id },
  });
  lines.push(buildInsertSql('categories', catRows));

  if (cfg.template_id) {
    const [tplRows] = await sequelize.query('SELECT * FROM templates WHERE id = :id LIMIT 1', {
      replacements: { id: Number(cfg.template_id) },
    });
    if (tplRows.length > 0) {
      lines.push(buildInsertSql('templates', tplRows));
      const [featRows] = await sequelize.query(
        'SELECT * FROM template_features WHERE template_id = :id',
        { replacements: { id: Number(cfg.template_id) } }
      );
      lines.push(buildInsertSql('template_features', featRows));
      const [imgRows] = await sequelize.query(
        'SELECT * FROM template_images WHERE template_id = :id',
        { replacements: { id: Number(cfg.template_id) } }
      );
      lines.push(buildInsertSql('template_images', imgRows));
    }
  }

  // 3. Website settings tailored to client company
  const digits = String(site.phone || '').replace(/[^0-9]/g, '');
  const waDigits = digits.startsWith('0') ? `62${digits.slice(1)}` : digits || '6281234567890';
  lines.push(
    buildInsertSql('website_settings', [
      {
        id: 1,
        company_name: site.company_name,
        tagline: site.tagline || '',
        logo_url: site.logo_url || '',
        whatsapp_number: waDigits,
        email: site.email || '',
        phone: site.phone || '',
        address: site.address || '',
        business_hours: 'Senin - Minggu, 08:00 - 20:00 WIB',
        google_maps_embed_url: '',
        social_links: JSON.stringify(cfg.social_links || {}),
        seo_title: site.company_name,
        seo_description: site.description || site.tagline || site.company_name,
        seo_keywords: site.company_name,
        created_at: now,
        updated_at: now,
      },
    ])
  );

  // 4. Only THIS client's row in client_websites
  const [siteRows] = await sequelize.query('SELECT * FROM client_websites WHERE id = :id LIMIT 1', {
    replacements: { id: site.id },
  });
  lines.push(buildInsertSql('client_websites', siteRows));

  // 5. Module-specific data (strictly scoped)
  if (isFlorist) {
    const catalogScope = chosenDemoKey.startsWith('bungapapan') ? 'bungapapan1' : 'ecomflorist';
    const [setRows] = await sequelize.query(
      'SELECT * FROM florist_settings WHERE site_slug = :slug LIMIT 1',
      { replacements: { slug: chosenDemoKey } }
    );
    if (setRows.length > 0) {
      const clientFlorist =
        cfg.florist_settings && typeof cfg.florist_settings === 'object' ? cfg.florist_settings : {};
      const validCols = new Set(Object.keys(setRows[0]));
      const rawMerged = {
        ...setRows[0],
        ...clientFlorist,
        id: setRows[0].id,
        site_slug: chosenDemoKey,
        store_name: site.company_name || setRows[0].store_name,
        store_logo: site.logo_url || clientFlorist.store_logo || setRows[0].store_logo,
        store_address: site.address || setRows[0].store_address,
        store_phone: site.phone || setRows[0].store_phone,
        whatsapp_number: waDigits || setRows[0].whatsapp_number,
        store_email: site.email || setRows[0].store_email,
        store_tagline: site.tagline || setRows[0].store_tagline,
        show_social_media:
          cfg.show_social_media !== undefined
            ? cfg.show_social_media
              ? 1
              : 0
            : setRows[0].show_social_media,
        social_links_json: cfg.social_links
          ? JSON.stringify(cfg.social_links)
          : setRows[0].social_links_json,
        created_at: setRows[0].created_at,
        updated_at: now,
      };
      const mergedRow = {};
      for (const col of validCols) {
        mergedRow[col] = rawMerged[col];
      }
      lines.push(buildInsertSql('florist_settings', [mergedRow]));
    }

    const [catFlorist] = await sequelize.query(
      'SELECT * FROM florist_categories WHERE site_slug = :scope',
      { replacements: { scope: catalogScope } }
    );
    lines.push(buildInsertSql('florist_categories', catFlorist));

    const [prodFlorist] = await sequelize.query(
      'SELECT * FROM florist_products WHERE site_slug = :scope',
      { replacements: { scope: catalogScope } }
    );
    lines.push(buildInsertSql('florist_products', prodFlorist));

    const [slotFlorist] = await sequelize.query(
      'SELECT * FROM florist_delivery_slots WHERE site_slug = :scope',
      { replacements: { scope: catalogScope } }
    );
    lines.push(buildInsertSql('florist_delivery_slots', slotFlorist));

    const [blockedFlorist] = await sequelize.query(
      'SELECT * FROM florist_blocked_dates WHERE site_slug = :scope',
      { replacements: { scope: catalogScope } }
    );
    lines.push(buildInsertSql('florist_blocked_dates', blockedFlorist));

    const [testiFlorist] = await sequelize.query(
      'SELECT * FROM florist_testimonials WHERE site_slug = :slug',
      { replacements: { slug: chosenDemoKey } }
    );
    lines.push(buildInsertSql('florist_testimonials', testiFlorist));

    const [menuFlorist] = await sequelize.query(
      'SELECT * FROM florist_custom_menus WHERE site_slug = :slug',
      { replacements: { slug: chosenDemoKey } }
    );
    lines.push(buildInsertSql('florist_custom_menus', menuFlorist));
  } else if (isShowroom) {
    const [brands] = await sequelize.query('SELECT * FROM car_brands');
    const [models] = await sequelize.query('SELECT * FROM car_models');
    const [listings] = await sequelize.query('SELECT * FROM car_listings');
    lines.push(buildInsertSql('car_brands', brands));
    lines.push(buildInsertSql('car_models', models));
    lines.push(buildInsertSql('car_listings', listings));
  } else if (isServiceAc) {
    const [svcs] = await sequelize.query('SELECT * FROM serviceac_services');
    const [ports] = await sequelize.query('SELECT * FROM serviceac_portfolios');
    const [testis] = await sequelize.query('SELECT * FROM serviceac_testimonials');
    lines.push(buildInsertSql('serviceac_services', svcs));
    lines.push(buildInsertSql('serviceac_portfolios', ports));
    lines.push(buildInsertSql('serviceac_testimonials', testis));
  }

  lines.push('SET FOREIGN_KEY_CHECKS = 1;', '');
  return lines.filter(Boolean).join('\n');
}

function collectReferencedClientUploadFiles(site) {
  const files = new Set();
  const cfg = site?.custom_config && typeof site.custom_config === 'object' ? site.custom_config : {};
  const florist = cfg.florist_settings && typeof cfg.florist_settings === 'object' ? cfg.florist_settings : {};
  const candidates = [
    site.logo_url,
    cfg.hero_image_url,
    florist.qris_image,
    florist.hero_image,
    florist.about_image,
    florist.store_logo,
  ];
  for (const url of candidates) {
    if (url && String(url).startsWith('/uploads/client-websites/')) {
      files.add(path.basename(String(url)));
    }
  }
  return files;
}

function copyFilteredUploads({ uploadsSource, targetDir, site, chosenDemoKey }) {
  const uploadSubdirs = [
    'uploads/templates',
    'uploads/portfolio',
    'uploads/settings',
    'uploads/client-websites',
    'uploads/showroom',
    'uploads/serviceac',
    'uploads/florist',
    'private_uploads/florist/payments',
    'private_uploads/florist/deliveries',
    'private_uploads/florist/boards',
    'private_uploads/florist/pre_delivery',
    'tmp',
  ];

  for (const sub of uploadSubdirs) {
    const dest = path.join(targetDir, sub);
    fs.mkdirSync(dest, { recursive: true });
    fs.writeFileSync(path.join(dest, '.gitkeep'), '');
  }

  // Copy ONLY client's own files from uploads/client-websites
  const referenced = collectReferencedClientUploadFiles(site);
  const srcClientUploads = path.join(uploadsSource, 'client-websites');
  if (fs.existsSync(srcClientUploads)) {
    for (const filename of referenced) {
      const srcFile = path.join(srcClientUploads, filename);
      if (fs.existsSync(srcFile) && fs.statSync(srcFile).isFile()) {
        fs.copyFileSync(srcFile, path.join(targetDir, 'uploads/client-websites', filename));
      }
    }
  }

  // Copy template-specific upload folder ONLY if matching template is used
  let templateUploadFolder = null;
  if (FLORIST_SLUGS.has(chosenDemoKey)) templateUploadFolder = 'florist';
  else if (SHOWROOM_SLUGS.has(chosenDemoKey)) templateUploadFolder = 'showroom';
  else if (SERVICEAC_SLUGS.has(chosenDemoKey)) templateUploadFolder = 'serviceac';

  if (templateUploadFolder) {
    const srcTplUp = path.join(uploadsSource, templateUploadFolder);
    if (fs.existsSync(srcTplUp)) {
      fs.cpSync(srcTplUp, path.join(targetDir, 'uploads', templateUploadFolder), {
        recursive: true,
        force: true,
      });
    }
  }
}

function getDirStats(dirPath) {
  let fileCount = 0;
  let totalBytes = 0;
  const walk = (d) => {
    const entries = fs.readdirSync(d, { withFileTypes: true });
    for (const e of entries) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.isFile()) {
        fileCount += 1;
        totalBytes += fs.statSync(full).size;
      }
    }
  };
  walk(dirPath);
  return { fileCount, totalBytes };
}

async function exportClientWebsiteToProduction(clientWebsiteId) {
  const site = await ClientWebsite.findByPk(Number(clientWebsiteId), {
    include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
  });
  if (!site) {
    const err = new Error('Client website not found');
    err.status = 404;
    throw err;
  }

  const safeSubdomain = String(site.subdomain || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '');
  if (!safeSubdomain) {
    const err = new Error('Invalid subdomain for production export');
    err.status = 400;
    throw err;
  }

  const paths = resolvePaths();
  if (!paths.publicWebSource) {
    const err = new Error(
      'Folder build frontend (public_web / dist) tidak ditemukan. Jalankan sync:hosting terlebih dahulu.'
    );
    err.status = 500;
    throw err;
  }

  const chosenDemoKey = getChosenDemoKey(site);
  const targetDir = path.join(paths.productionRoot, safeSubdomain);

  fs.mkdirSync(paths.productionRoot, { recursive: true });
  fs.rmSync(targetDir, { recursive: true, force: true });
  fs.mkdirSync(targetDir, { recursive: true });

  // 1. Copy backend source & manifest
  fs.cpSync(paths.backendSrcDir, path.join(targetDir, 'src'), { recursive: true });
  fs.copyFileSync(paths.packageJsonSource, path.join(targetDir, 'package.json'));
  if (paths.packageLockSource) {
    fs.copyFileSync(paths.packageLockSource, path.join(targetDir, 'package-lock.json'));
  }
  if (paths.htaccessSource) {
    const rawHtaccess = fs.readFileSync(paths.htaccessSource, 'utf8');
    // Never copy CloudLinux Passenger configuration belonging to the parent jalintech.com app
    const strippedHtaccess = rawHtaccess
      .replace(
        /#\s*DO NOT REMOVE\.?\s*CLOUDLINUX PASSENGER CONFIGURATION BEGIN[\s\S]*?#\s*DO NOT REMOVE\.?\s*CLOUDLINUX PASSENGER CONFIGURATION END\s*/gi,
        ''
      )
      .trim();
    if (strippedHtaccess) {
      fs.writeFileSync(path.join(targetDir, '.htaccess'), `${strippedHtaccess}\n`, 'utf8');
    }
  }

  // 2. Copy frontend build -> public_web & inject standalone window config into index.html
  const targetPublicWeb = path.join(targetDir, 'public_web');
  fs.cpSync(paths.publicWebSource, targetPublicWeb, { recursive: true });
  const publicHtaccessPath = path.join(targetPublicWeb, '.htaccess');
  if (fs.existsSync(publicHtaccessPath)) {
    const rawPubHt = fs.readFileSync(publicHtaccessPath, 'utf8');
    const cleanPubHt = rawPubHt
      .replace(
        /#\s*DO NOT REMOVE\.?\s*CLOUDLINUX PASSENGER CONFIGURATION BEGIN[\s\S]*?#\s*DO NOT REMOVE\.?\s*CLOUDLINUX PASSENGER CONFIGURATION END\s*/gi,
        ''
      )
      .trim();
    fs.writeFileSync(publicHtaccessPath, cleanPubHt ? `${cleanPubHt}\n` : '', 'utf8');
  }

  const standalonePayload = {
    subdomain: safeSubdomain,
    company_name: site.company_name,
    template_slug: site.custom_config?.template_slug || chosenDemoKey || null,
    template_name: site.custom_config?.template_name || chosenDemoKey || null,
  };
  const safeJson = JSON.stringify(standalonePayload).replace(/</g, '\\u003c');
  const indexHtmlPath = path.join(targetPublicWeb, 'index.html');
  if (fs.existsSync(indexHtmlPath)) {
    let html = fs.readFileSync(indexHtmlPath, 'utf8');
    const injectScript = `<script>window.__JALINTECH_STANDALONE__=${safeJson};</script>`;
    if (html.includes('</head>')) {
      html = html.replace('</head>', `  ${injectScript}\n  </head>`);
    } else {
      html = `${injectScript}\n${html}`;
    }
    fs.writeFileSync(indexHtmlPath, html, 'utf8');
  }

  // 3. Copy ONLY client-relevant uploads
  copyFilteredUploads({
    uploadsSource: paths.uploadsSource,
    targetDir,
    site,
    chosenDemoKey,
  });

  // 4. Generate clean standalone MySQL database dump
  const dbDir = path.join(targetDir, 'database');
  fs.mkdirSync(dbDir, { recursive: true });
  const sqlContent = await generateClientDatabaseSql({ site, chosenDemoKey, safeSubdomain });
  fs.writeFileSync(path.join(dbDir, 'client_database.sql'), sqlContent, 'utf8');

  // 5. Generate ready-to-fill .env.example & .env.production.example
  const jwtSecret = crypto.randomBytes(24).toString('hex');
  const envTemplate = [
    `PORT=5000`,
    `NODE_ENV=production`,
    `# Ubah menjadi true setelah SSL/HTTPS domain klien aktif`,
    `FORCE_HTTPS=false`,
    `STANDALONE_MODE=true`,
    `STANDALONE_SUBDOMAIN=${safeSubdomain}`,
    ``,
    `# MySQL Database Klien (isi sesuai cPanel MySQL hosting klien)`,
    `DB_HOST=127.0.0.1`,
    `DB_PORT=3306`,
    `DB_NAME=db_${safeSubdomain.replace(/-/g, '_')}`,
    `DB_USER=user_${safeSubdomain.replace(/-/g, '_')}`,
    `DB_PASS=ISI_PASSWORD_DB_DISINI`,
    ``,
    `# JWT Auth`,
    `JWT_SECRET=${jwtSecret}`,
    `JWT_EXPIRES_IN=1d`,
    ``,
    `# Akun Admin Awal Website Klien`,
    `ADMIN_NAME=${site.company_name}`,
    `ADMIN_EMAIL=${CLIENT_ADMIN_USERNAME}`,
    `ADMIN_PASSWORD=${CLIENT_ADMIN_PASSWORD}`,
    ``,
    `# Ganti/tambahkan domain resmi klien (pisah koma)`,
    `CORS_ORIGINS=https://${safeSubdomain}.jalintech.com,https://domainklien.com,https://www.domainklien.com`,
    ``,
    `UPLOAD_MAX_SIZE_MB=5`,
    ``,
  ].join('\n');

  fs.writeFileSync(path.join(targetDir, '.env.example'), envTemplate, 'utf8');
  fs.writeFileSync(path.join(targetDir, '.env.production.example'), envTemplate, 'utf8');

  // 6. Deployment guide tailored to this client package
  const guideText = [
    `PANDUAN UPLOAD HOSTING STANDALONE — ${site.company_name}`,
    `================================================================`,
    `Subdomain / Paket : ${safeSubdomain}`,
    `Template          : ${site.custom_config?.template_name || site.category?.name || '-'}`,
    `Diekspor pada     : ${new Date().toISOString()}`,
    ``,
    `KREDENSIAL LOGIN ADMIN AWAL (/admin):`,
    `- Username : ${CLIENT_ADMIN_USERNAME}`,
    `- Password : ${CLIENT_ADMIN_PASSWORD}`,
    `(Disarankan segera ganti password setelah serah terima ke klien).`,
    ``,
    `LANGKAH DEPLOY KE HOSTING & DOMAIN BARU KLIEN (mis. www.abc.com):`,
    `1. Buat database MySQL baru di hosting klien (phpMyAdmin / MySQL Databases).`,
    `2. Import file "database/client_database.sql" ke database tersebut via phpMyAdmin.`,
    `3. Upload seluruh isi folder "${safeSubdomain}/" ini ke folder aplikasi Node.js di hosting klien.`,
    `   (Catatan: folder "database/" boleh tidak diupload atau biarkan terproteksi oleh .htaccess).`,
    `4. Salin ".env.production.example" menjadi ".env", lalu sesuaikan:`,
    `   - DB_NAME, DB_USER, DB_PASS sesuai database MySQL klien`,
    `   - CORS_ORIGINS=https://abc.com,https://www.abc.com`,
    `5. Pada cPanel -> Setup Node.js App:`,
    `   - Node.js version: 20.x atau 22.x`,
    `   - Application mode: Production`,
    `   - Startup file: src/server.js`,
    `   - Klik "Run NPM Install"`,
    `6. Aktifkan SSL domain klien, ubah FORCE_HTTPS=true di ".env", lalu Restart Node.js App.`,
    `7. Selesai! Halaman depan langsung terbuka di https://www.abc.com dan admin di https://www.abc.com/admin.`,
    ``,
  ].join('\n');

  fs.writeFileSync(path.join(targetDir, 'CARA_UPLOAD.txt'), guideText, 'utf8');

  const stats = getDirStats(targetDir);

  return {
    id: site.id,
    subdomain: safeSubdomain,
    company_name: site.company_name,
    category_name: site.category?.name || '-',
    template_name: site.custom_config?.template_name || chosenDemoKey || 'Default Kategori',
    folder_name: safeSubdomain,
    export_path: targetDir,
    relative_path: `production/${safeSubdomain}`,
    file_count: stats.fileCount,
    total_bytes: stats.totalBytes,
    admin_username: CLIENT_ADMIN_USERNAME,
    admin_password: CLIENT_ADMIN_PASSWORD,
    exported_at: new Date().toISOString(),
  };
}

module.exports = {
  resolvePaths,
  exportClientWebsiteToProduction,
};
