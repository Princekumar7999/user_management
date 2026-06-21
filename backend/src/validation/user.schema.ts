import { z } from 'zod';

const normalizeText = (value: unknown) =>
  typeof value === 'string' ? value.trim() : value;

const normalizeDigits = (value: unknown) =>
  typeof value === 'string' ? value.replace(/\D/g, '') : value;

const normalizePan = (value: unknown) =>
  typeof value === 'string' ? value.trim().toUpperCase() : value;

const phoneSchema = z.preprocess(
  normalizeDigits,
  z.string().length(10, 'Mobile number must have 10 digits')
);

const aadhaarSchema = z.preprocess(
  normalizeDigits,
  z.string().length(12, 'Aadhaar must have 12 digits')
);

const panSchema = z.preprocess(
  normalizePan,
  z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'PAN must follow the standard format')
);

const baseUserSchema = {
  name: z.preprocess(normalizeText, z.string().min(2, 'Name is required')),
  email: z.preprocess(normalizeText, z.string().email('Email is invalid').transform((value) => value.toLowerCase())),
  primaryMobile: phoneSchema,
  secondaryMobile: z.preprocess(
    (value) => {
      if (typeof value !== 'string') {
        return value;
      }

      const normalized = value.replace(/\D/g, '');
      return normalized.length === 0 ? undefined : normalized;
    },
    z.string().length(10).optional()
  ),
  aadhaar: aadhaarSchema,
  pan: panSchema,
  dateOfBirth: z.coerce.date({ required_error: 'Date of birth is required' }),
  placeOfBirth: z.preprocess(normalizeText, z.string().min(2, 'Place of birth is required')),
  currentAddress: z.preprocess(normalizeText, z.string().min(5, 'Current address is required')),
  permanentAddress: z.preprocess(normalizeText, z.string().min(5, 'Permanent address is required'))
};

export const createUserSchema = z.object(baseUserSchema);

export const updateUserSchema = z
  .object(baseUserSchema)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided'
  });

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional().default('')
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;