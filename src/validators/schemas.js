const { z } = require('zod');

const loginSchema = z.object({
  email: z.string().trim().min(2, 'Username or email is required').max(160),
  password: z.string().min(2, 'Password is required').max(128),
});

const changePasswordSchema = z.object({
  current_password: z.string().min(1, 'Password saat ini wajib diisi'),
  new_password: z.string().min(8, 'Password baru minimal 8 karakter').max(128),
});

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(120),
  slug: z.string().trim().max(140).optional(),
  description: z.string().trim().max(1000).optional().nullable(),
  icon: z.string().trim().max(80).optional().nullable(),
  sort_order: z.coerce.number().int().min(0).optional().default(0),
  is_active: z.coerce.boolean().optional().default(true),
});

const serviceSchema = z.object({
  title: z.string().trim().min(2, 'Service title is required').max(160),
  slug: z.string().trim().max(180).optional(),
  short_description: z.string().trim().max(400).optional().nullable(),
  description: z.string().trim().min(10, 'Description is required'),
  icon: z.string().trim().max(80).optional().nullable(),
  key_features: z.array(z.string().trim().min(1)).optional().default([]),
  business_benefits: z.array(z.string().trim().min(1)).optional().default([]),
  use_cases: z.array(z.string().trim().min(1)).optional().default([]),
  sort_order: z.coerce.number().int().min(0).optional().default(0),
  is_published: z.coerce.boolean().optional().default(true),
});

const pricingSchema = z.object({
  name: z.string().trim().min(2, 'Package name is required').max(140),
  slug: z.string().trim().max(160).optional(),
  subtitle: z.string().trim().max(255).optional().nullable(),
  starting_price: z.union([z.coerce.number().nonnegative(), z.null()]).optional().nullable(),
  price_label: z.string().trim().max(120).optional().nullable(),
  is_custom: z.coerce.boolean().optional().default(false),
  is_highlighted: z.coerce.boolean().optional().default(false),
  sort_order: z.coerce.number().int().min(0).optional().default(0),
  is_published: z.coerce.boolean().optional().default(true),
  features: z.array(z.string().trim().min(1)).optional().default([]),
});

const inquiryCreateSchema = z.object({
  template_id: z.coerce.number().int().positive().optional().nullable(),
  service_id: z.coerce.number().int().positive().optional().nullable(),
  inquiry_type: z.enum(['template', 'consultation', 'contact']).optional().default('template'),
  customer_name: z.string().trim().min(2, 'Name is required').max(140),
  company_name: z.string().trim().max(160).optional().nullable(),
  whatsapp_number: z.string().trim().min(8, 'Valid WhatsApp number is required').max(40),
  email: z.string().trim().email('Valid email is required').max(160),
  selected_template_name: z.string().trim().max(160).optional().nullable(),
  project_requirements: z.string().trim().min(10, 'Please describe your project requirements'),
  additional_notes: z.string().trim().max(2000).optional().nullable(),
});

const inquiryUpdateSchema = z.object({
  status: z.enum(['New', 'Contacted', 'In Discussion', 'Quoted', 'Won', 'Lost']),
});

const inquiryNoteSchema = z.object({
  note: z.string().trim().min(2, 'Note cannot be empty').max(2000),
});

const serviceAcRequestSchema = z.object({
  request_type: z.enum(['booking', 'quotation']).optional().default('booking'),
  service_id: z.coerce.number().int().positive().optional().nullable(),
  customer_name: z.string().trim().min(2, 'Nama lengkap wajib diisi').max(140),
  phone: z.string().trim().min(8, 'Nomor WhatsApp wajib diisi').max(40),
  email: z.string().trim().email('Format email tidak valid').max(160).optional().or(z.literal('')).nullable(),
  address: z.string().trim().min(5, 'Alamat lengkap wajib diisi').max(350),
  area: z.string().trim().max(120).optional().nullable(),
  service_name: z.string().trim().min(2, 'Pilih jenis layanan').max(160),
  ac_type: z.string().trim().max(80).optional().default('Split Wall'),
  pk_size: z.string().trim().max(40).optional().default('1 PK'),
  unit_count: z.coerce.number().int().min(1).max(200).optional().default(1),
  estimated_total: z.coerce.number().int().min(0).optional().default(0),
  preferred_date: z.string().trim().max(40).optional().nullable(),
  preferred_slot: z.string().trim().max(60).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
  conversion_source: z.string().trim().max(80).optional().nullable(),
});

const serviceAcTrackSchema = z.object({
  event_name: z.enum([
    'wa_click',
    'booking_submit',
    'quote_submit',
    'estimator_calculate',
    'gbp_click',
    'phone_click',
  ]),
  source_section: z.string().trim().max(80).optional().nullable(),
  meta_label: z.string().trim().max(200).optional().nullable(),
});

const serviceAcCustomerSchema = z.object({
  name: z.string().trim().min(2, 'Nama pelanggan wajib diisi').max(140),
  phone: z.string().trim().min(8, 'Nomor HP/WA wajib diisi').max(40),
  email: z.string().trim().email('Email tidak valid').max(160).optional().or(z.literal('')).nullable(),
  address: z.string().trim().max(350).optional().nullable(),
  area: z.string().trim().max(120).optional().nullable(),
  customer_type: z.string().trim().max(40).optional().default('Personal'),
  ac_units_count: z.coerce.number().int().min(1).max(500).optional().default(1),
  notes: z.string().trim().max(2000).optional().nullable(),
});

const serviceAcTestimonialSchema = z.object({
  customer_name: z.string().trim().min(2, 'Nama pelanggan wajib diisi').max(140),
  customer_role: z.string().trim().max(140).optional().nullable(),
  service_name: z.string().trim().max(140).optional().nullable(),
  rating: z.coerce.number().int().min(1).max(5).optional().default(5),
  quote: z.string().trim().min(5, 'Testimoni wajib diisi').max(2000),
  source: z.string().trim().max(60).optional().default('Google Review'),
  is_published: z.coerce.boolean().optional().default(true),
});

module.exports = {
  loginSchema,
  changePasswordSchema,
  categorySchema,
  serviceSchema,
  pricingSchema,
  inquiryCreateSchema,
  inquiryUpdateSchema,
  inquiryNoteSchema,
  serviceAcRequestSchema,
  serviceAcTrackSchema,
  serviceAcCustomerSchema,
  serviceAcTestimonialSchema,
};
