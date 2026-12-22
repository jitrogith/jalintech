const { z } = require('zod');

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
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

module.exports = {
  loginSchema,
  changePasswordSchema,
  categorySchema,
  serviceSchema,
  pricingSchema,
  inquiryCreateSchema,
  inquiryUpdateSchema,
  inquiryNoteSchema,
};
