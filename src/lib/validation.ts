import { z } from "zod";
import DOMPurify from "dompurify";

// Form validation schema - Relaxed to avoid blocking valid inputs
export const leadFormSchema = z.object({
  name: z
    .string()
    .min(1, "Nome é obrigatório")
    .max(100, "Nome muito longo"),
  
  phone: z
    .string()
    .min(8, "Telefone é obrigatório")
    .max(20, "Telefone muito longo"),
  
  email: z
    .string()
    .optional()
    .transform((val) => val || ""),
  
  companySize: z
    .string()
    .min(1, "Selecione o porte da empresa")
});

export type LeadFormData = z.infer<typeof leadFormSchema>;

// Input sanitization functions
export const sanitizeInput = (input: string): string => {
  if (typeof input !== 'string') return '';
  
  // Basic sanitization
  const sanitized = DOMPurify.sanitize(input, { 
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: []
  });
  
  // Remove any remaining HTML entities and trim
  return sanitized
    .replace(/&[#\w]+;/g, '')
    .trim()
    .slice(0, 1000); // Maximum length protection
};

export const sanitizeUTMParams = (params: Record<string, string | undefined>): Record<string, string> => {
  const sanitized: Record<string, string> = {};
  
  Object.entries(params).forEach(([key, value]) => {
    if (typeof value === 'string' && key.startsWith('utm_')) {
      sanitized[key] = sanitizeInput(value).slice(0, 255);
    }
  });
  
  return sanitized;
};

export const sanitizeUserAgent = (userAgent: string): string => {
  if (typeof userAgent !== 'string') return 'Unknown';
  
  // Remove potentially sensitive information and limit length
  return sanitizeInput(userAgent)
    .replace(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, '[IP]') // Remove IP addresses
    .slice(0, 500);
};

export const sanitizeURL = (url: string): string => {
  try {
    const urlObj = new URL(url);
    // Only keep safe parts of the URL
    return `${urlObj.protocol}//${urlObj.host}${urlObj.pathname}`;
  } catch {
    return 'Invalid URL';
  }
};
