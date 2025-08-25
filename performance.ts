
import { supabase } from './supabase'
import { ErrorHandler, AppError, ErrorType, ErrorSeverity } from './error-handler'

// Security configuration
interface SecurityConfig {
  maxLoginAttempts: number
  lockoutDuration: number // in minutes
  passwordMinLength: number
  passwordRequireSpecialChars: boolean
  sessionTimeout: number // in minutes
  rateLimitWindow: number // in minutes
  rateLimitMaxRequests: number
  enableCSRFProtection: boolean
  enableXSSProtection: boolean
}

const DEFAULT_SECURITY_CONFIG: SecurityConfig = {
  maxLoginAttempts: 5,
  lockoutDuration: 15,
  passwordMinLength: 8,
  passwordRequireSpecialChars: true,
  sessionTimeout: 60,
  rateLimitWindow: 15,
  rateLimitMaxRequests: 100,
  enableCSRFProtection: true,
  enableXSSProtection: true,
}

// Input validation patterns
const VALIDATION_PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^(\+98|0)?9\d{9}$/,
  postalCode: /^\d{10}$/,
  nationalId: /^\d{10}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
  url: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
  ipAddress: /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
  sqlInjection: /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)|('|('')|;|--|\/\*|\*\/)/i,
  xss: /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
}

// Security utilities class
export class SecurityUtils {
  private static config: SecurityConfig = DEFAULT_SECURITY_CONFIG

  // Update security configuration
  public static updateConfig(newConfig: Partial<SecurityConfig>): void {
    this.config = { ...this.config, ...newConfig }
  }

  // Input sanitization
  public static sanitizeInput(input: string): string {
    if (!input) return ''

    return input
      .replace(/[<>]/g, '') // Remove < and >
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .replace(/data:/gi, '') // Remove data: protocol
      .trim()
  }

  // HTML encoding to prevent XSS
  public static encodeHTML(input: string): string {
    if (!input) return ''

    const div = document.createElement('div')
    div.textContent = input
    return div.innerHTML
  }

  // Decode HTML entities
  public static decodeHTML(input: string): string {
    if (!input) return ''

    const div = document.createElement('div')
    div.innerHTML = input
    return div.textContent || div.innerText || ''
  }

  // Validate email format
  public static validateEmail(email: string): boolean {
    return VALIDATION_PATTERNS.email.test(email)
  }

  // Validate Iranian phone number
  public static validatePhone(phone: string): boolean {
    return VALIDATION_PATTERNS.phone.test(phone)
  }

  // Validate Iranian postal code
  public static validatePostalCode(postalCode: string): boolean {
    return VALIDATION_PATTERNS.postalCode.test(postalCode)
  }

  // Validate Iranian national ID
  public static validateNationalId(nationalId: string): boolean {
    if (!VALIDATION_PATTERNS.nationalId.test(nationalId)) return false

    // Check Iranian national ID algorithm
    const digits = nationalId.split('').map(Number)
    const checkDigit = digits[9]
    let sum = 0

    for (let i = 0; i < 9; i++) {
      sum += digits[i] * (10 - i)
    }

    const remainder = sum % 11
    return remainder < 2 ? checkDigit === remainder : checkDigit === 11 - remainder
  }

  // Validate password strength
  public static validatePassword(password: string): {
    isValid: boolean
    errors: string[]
    strength: 'weak' | 'medium' | 'strong'
  } {
    const errors: string[] = []
    let score = 0

    // Check minimum length
    if (password.length < this.config.passwordMinLength) {
      errors.push(`رمز عبور باید حداقل ${this.config.passwordMinLength} کاراکتر باشد`)
    } else {
      score += 1
    }

    // Check for lowercase letters
    if (!/[a-z]/.test(password)) {
      errors.push('رمز عبور باید شامل حروف کوچک انگلیسی باشد')
    } else {
      score += 1
    }

    // Check for uppercase letters
    if (!/[A-Z]/.test(password)) {
      errors.push('رمز عبور باید شامل حروف بزرگ انگلیسی باشد')
    } else {
      score += 1
    }

    // Check for numbers
    if (!/\d/.test(password)) {
      errors.push('رمز عبور باید شامل اعداد باشد')
    } else {
      score += 1
    }

    // Check for special characters
    if (this.config.passwordRequireSpecialChars && !/[@$!%*?&]/.test(password)) {
      errors.push('رمز عبور باید شامل کاراکترهای ویژه باشد (@$!%*?&)')
    } else if (/[@$!%*?&]/.test(password)) {
      score += 1
    }

    // Determine strength
    let strength: 'weak' | 'medium' | 'strong' = 'weak'
    if (score >= 4) strength = 'strong'
    else if (score >= 2) strength = 'medium'

    return {
      isValid: errors.length === 0,
      errors,
      strength,
    }
  }

  // Check for SQL injection patterns
  public static detectSQLInjection(input: string): boolean {
    return VALIDATION_PATTERNS.sqlInjection.test(input)
  }

  // Check for XSS patterns
  public static detectXSS(input: string): boolean {
    return VALIDATION_PATTERNS.xss.test(input)
  }

  // Generate secure random token
  public static generateSecureToken(length: number = 32): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let result = ''
    
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    
    return result
  }

  // Hash password (client-side pre-hashing)
  public static async hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder()
    const data = encoder.encode(password)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  }

  // Generate CSRF token
  public static generateCSRFToken(): string {
    return this.generateSecureToken(40)
  }

  // Validate CSRF token
  public static validateCSRFToken(token: string, expectedToken: string): boolean {
    return token === expectedToken && token.length === 40
  }
}

// Rate limiting service
export class RateLimiter {
  private static instance: RateLimiter
  private requests = new Map<string, { count: number; resetTime: number }>()
  private config = DEFAULT_SECURITY_CONFIG

  private constructor() {}

  public static getInstance(): RateLimiter {
    if (!RateLimiter.instance) {
      RateLimiter.instance = new RateLimiter()
    }
    return RateLimiter.instance
  }

  // Check if request is allowed
  public isAllowed(identifier: string, maxRequests?: number, windowMinutes?: number): boolean {
    const max = maxRequests || this.config.rateLimitMaxRequests
    const window = (windowMinutes || this.config.rateLimitWindow) * 60 * 1000 // Convert to ms
    const now = Date.now()

    const requestData = this.requests.get(identifier)

    if (!requestData || now > requestData.resetTime) {
      // First request or window expired
      this.requests.set(identifier, {
        count: 1,
        resetTime: now + window,
      })
      return true
    }

    if (requestData.count >= max) {
      return false
    }

    requestData.count++
    return true
  }

  // Get remaining requests
  public getRemainingRequests(identifier: string, maxRequests?: number): number {
    const max = maxRequests || this.config.rateLimitMaxRequests
    const requestData = this.requests.get(identifier)

    if (!requestData || Date.now() > requestData.resetTime) {
      return max
    }

    return Math.max(0, max - requestData.count)
  }

  // Get reset time
  public getResetTime(identifier: string): number {
    const requestData = this.requests.get(identifier)
    return requestData?.resetTime || 0
  }

  // Clear rate limit for identifier
  public clearRateLimit(identifier: string): void {
    this.requests.delete(identifier)
  }
}

// Authentication security service
export class AuthSecurity {
  private static instance: AuthSecurity
  private loginAttempts = new Map<string, { count: number; lockUntil?: number }>()
  private config = DEFAULT_SECURITY_CONFIG

  private constructor() {}

  public static getInstance(): AuthSecurity {
    if (!AuthSecurity.instance) {
      AuthSecurity.instance = new AuthSecurity()
    }
    return AuthSecurity.instance
  }

  // Check if account is locked
  public isAccountLocked(identifier: string): boolean {
    const attempts = this.loginAttempts.get(identifier)
    
    if (!attempts) return false

    if (attempts.lockUntil && Date.now() < attempts.lockUntil) {
      return true
    }

    // Clear expired lock
    if (attempts.lockUntil && Date.now() >= attempts.lockUntil) {
      this.loginAttempts.delete(identifier)
      return false
    }

    return false
  }

  // Record failed login attempt
  public recordFailedLogin(identifier: string): void {
    const attempts = this.loginAttempts.get(identifier) || { count: 0 }
    attempts.count++

    if (attempts.count >= this.config.maxLoginAttempts) {
      attempts.lockUntil = Date.now() + (this.config.lockoutDuration * 60 * 1000)
    }

    this.loginAttempts.set(identifier, attempts)

    // Log security event
    this.logSecurityEvent('failed_login', identifier, {
      attemptCount: attempts.count,
      isLocked: !!attempts.lockUntil,
    })
  }

  // Record successful login
  public recordSuccessfulLogin(identifier: string): void {
    this.loginAttempts.delete(identifier)
    
    this.logSecurityEvent('successful_login', identifier)
  }

  // Get remaining login attempts
  public getRemainingAttempts(identifier: string): number {
    const attempts = this.loginAttempts.get(identifier)
    
    if (!attempts) return this.config.maxLoginAttempts

    return Math.max(0, this.config.maxLoginAttempts - attempts.count)
  }

  // Get lock duration remaining
  public getLockTimeRemaining(identifier: string): number {
    const attempts = this.loginAttempts.get(identifier)
    
    if (!attempts?.lockUntil) return 0

    return Math.max(0, attempts.lockUntil - Date.now())
  }

  // Log security events
  private async logSecurityEvent(
    eventType: string,
    identifier: string,
    details?: Record<string, any>
  ): Promise<void> {
    try {
      await supabase.from('security_events').insert([
        {
          event_type: eventType,
          identifier,
          details: details ? JSON.stringify(details) : null,
          ip_address: await this.getClientIP(),
          user_agent: typeof window !== 'undefined' ? navigator.userAgent : null,
          timestamp: new Date().toISOString(),
        },
      ])
    } catch (error) {
      console.warn('Failed to log security event:', error)
    }
  }

  // Get client IP address
  private async getClientIP(): Promise<string | null> {
    try {
      const response = await fetch('/api/client-ip')
      const data = await response.json()
      return data.ip || null
    } catch {
      return null
    }
  }
}

// Content Security Policy helper
export class CSPHelper {
  private static directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'https:'],
    'font-src': ["'self'", 'https:'],
    'connect-src': ["'self'", 'https:'],
    'media-src': ["'self'"],
    'object-src': ["'none'"],
    'child-src': ["'self'"],
    'worker-src': ["'self'"],
    'frame-ancestors': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
  }

  // Add source to directive
  public static addSource(directive: string, source: string): void {
    if (!this.directives[directive]) {
      this.directives[directive] = []
    }
    
    if (!this.directives[directive].includes(source)) {
      this.directives[directive].push(source)
    }
  }

  // Remove source from directive
  public static removeSource(directive: string, source: string): void {
    if (this.directives[directive]) {
      this.directives[directive] = this.directives[directive].filter(s => s !== source)
    }
  }

  // Generate CSP header value
  public static generateCSPHeader(): string {
    return Object.entries(this.directives)
      .map(([directive, sources]) => `${directive} ${sources.join(' ')}`)
      .join('; ')
  }

  // Get security headers
  public static getSecurityHeaders(): Record<string, string> {
    return {
      'Content-Security-Policy': this.generateCSPHeader(),
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    }
  }
}

// React hooks for security

// Input validation hook
export function useInputValidation() {
  const validateInput = (value: string, type: keyof typeof VALIDATION_PATTERNS): boolean => {
    if (!value) return false
    
    // Check for malicious patterns
    if (SecurityUtils.detectSQLInjection(value) || SecurityUtils.detectXSS(value)) {
      return false
    }

    // Validate against pattern
    return VALIDATION_PATTERNS[type].test(value)
  }

  const sanitizeInput = (value: string): string => {
    return SecurityUtils.sanitizeInput(value)
  }

  return { validateInput, sanitizeInput }
}

// Rate limiting hook
export function useRateLimit(identifier: string, maxRequests?: number, windowMinutes?: number) {
  const rateLimiter = RateLimiter.getInstance()

  const checkRateLimit = (): boolean => {
    return rateLimiter.isAllowed(identifier, maxRequests, windowMinutes)
  }

  const getRemainingRequests = (): number => {
    return rateLimiter.getRemainingRequests(identifier, maxRequests)
  }

  const getResetTime = (): number => {
    return rateLimiter.getResetTime(identifier)
  }

  return { checkRateLimit, getRemainingRequests, getResetTime }
}

// Authentication security hook
export function useAuthSecurity() {
  const authSecurity = AuthSecurity.getInstance()

  return {
    isAccountLocked: authSecurity.isAccountLocked.bind(authSecurity),
    recordFailedLogin: authSecurity.recordFailedLogin.bind(authSecurity),
    recordSuccessfulLogin: authSecurity.recordSuccessfulLogin.bind(authSecurity),
    getRemainingAttempts: authSecurity.getRemainingAttempts.bind(authSecurity),
    getLockTimeRemaining: authSecurity.getLockTimeRemaining.bind(authSecurity),
  }
}

// CSRF protection hook
export function useCSRFProtection() {
  const [csrfToken, setCSRFToken] = useState<string>('')

  useEffect(() => {
    const token = SecurityUtils.generateCSRFToken()
    setCSRFToken(token)
    
    // Store in session storage
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('csrf_token', token)
    }
  }, [])

  const validateCSRFToken = (token: string): boolean => {
    return SecurityUtils.validateCSRFToken(token, csrfToken)
  }

  return { csrfToken, validateCSRFToken }
}

// Security monitoring hook
export function useSecurityMonitoring() {
  const [securityEvents, setSecurityEvents] = useState<any[]>([])
  const [isSecure, setIsSecure] = useState(true)

  useEffect(() => {
    // Monitor for security threats
    const checkSecurity = () => {
      // Check for suspicious activity
      const suspiciousActivity = false // Implement your logic here
      setIsSecure(!suspiciousActivity)
    }

    checkSecurity()
    const interval = setInterval(checkSecurity, 60000) // Check every minute

    return () => clearInterval(interval)
  }, [])

  return { securityEvents, isSecure }
}

// Initialize security services
export const initializeSecurity = () => {
  if (typeof window !== 'undefined') {
    RateLimiter.getInstance()
    AuthSecurity.getInstance()
    
    // Set security headers (if possible)
    const headers = CSPHelper.getSecurityHeaders()
    console.log('Security headers should be set:', headers)
  }
}

// Export instances
export const securityUtils = SecurityUtils
export const rateLimiter = RateLimiter.getInstance()
export const authSecurity = AuthSecurity.getInstance()
export const cspHelper = CSPHelper
