// Rate limiting for form submissions
class RateLimiter {
  private attempts: Map<string, { count: number; timestamp: number }> = new Map();
  private readonly maxAttempts = 3;
  private readonly windowMs = 5000; // 5 seconds

  canSubmit(identifier: string): boolean {
    const now = Date.now();
    const userAttempts = this.attempts.get(identifier);

    if (!userAttempts) {
      this.attempts.set(identifier, { count: 1, timestamp: now });
      return true;
    }

    // Reset if window has passed
    if (now - userAttempts.timestamp > this.windowMs) {
      this.attempts.set(identifier, { count: 1, timestamp: now });
      return true;
    }

    // Check if under limit
    if (userAttempts.count < this.maxAttempts) {
      userAttempts.count++;
      return true;
    }

    return false;
  }

  getRemainingTime(identifier: string): number {
    const userAttempts = this.attempts.get(identifier);
    if (!userAttempts) return 0;

    const elapsed = Date.now() - userAttempts.timestamp;
    return Math.max(0, this.windowMs - elapsed);
  }
}

export const formRateLimiter = new RateLimiter();

// Generate client-side token for form submissions
export const generateFormToken = (): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2);
  return btoa(`${timestamp}-${random}`);
};

// Validate form token (basic timestamp validation)
export const validateFormToken = (token: string): boolean => {
  try {
    const decoded = atob(token);
    const [timestamp] = decoded.split('-');
    const tokenTime = parseInt(timestamp);
    const now = Date.now();
    
    // Token should be used within 10 minutes
    return (now - tokenTime) < 600000 && (now - tokenTime) > 0;
  } catch {
    return false;
  }
};

// Error handling that doesn't expose sensitive information
export const createSafeError = (message: string): Error => {
  const safeMessages: Record<string, string> = {
    'network': 'Erro de conexão. Tente novamente.',
    'validation': 'Dados inválidos. Verifique os campos.',
    'rate_limit': 'Muitas tentativas. Tente novamente em alguns minutos.',
    'server': 'Erro interno. Tente novamente mais tarde.'
  };
  
  return new Error(safeMessages[message] || 'Erro inesperado. Tente novamente.');
};

// Input length validation
export const validateInputLength = (input: string, maxLength: number = 1000): boolean => {
  return typeof input === 'string' && input.length <= maxLength;
};

// Check for suspicious patterns in input
export const detectSuspiciousInput = (input: string): boolean => {
  const suspiciousPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /data:text\/html/gi,
    /vbscript:/gi,
    /on\w+=/gi,
    /expression\(/gi
  ];
  
  return suspiciousPatterns.some(pattern => pattern.test(input));
};