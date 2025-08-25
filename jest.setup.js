
import { toast } from 'react-hot-toast'
import { supabase } from './supabase'

// Error types
export enum ErrorType {
  NETWORK = 'NETWORK',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  VALIDATION = 'VALIDATION',
  DATABASE = 'DATABASE',
  API = 'API',
  UNKNOWN = 'UNKNOWN',
}

// Error severity levels
export enum ErrorSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

// Custom error class
export class AppError extends Error {
  public readonly type: ErrorType
  public readonly severity: ErrorSeverity
  public readonly code?: string
  public readonly details?: any
  public readonly timestamp: Date
  public readonly userId?: string

  constructor(
    message: string,
    type: ErrorType = ErrorType.UNKNOWN,
    severity: ErrorSeverity = ErrorSeverity.MEDIUM,
    code?: string,
    details?: any,
    userId?: string
  ) {
    super(message)
    this.name = 'AppError'
    this.type = type
    this.severity = severity
    this.code = code
    this.details = details
    this.timestamp = new Date()
    this.userId = userId

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError)
    }
  }
}

// Error messages in Persian
const ERROR_MESSAGES: Record<string, string> = {
  // Network errors
  NETWORK_ERROR: 'خطا در اتصال به اینترنت. لطفاً اتصال خود را بررسی کنید.',
  TIMEOUT_ERROR: 'زمان اتصال به پایان رسید. لطفاً دوباره تلاش کنید.',
  SERVER_ERROR: 'خطا در سرور. لطفاً چند دقیقه دیگر تلاش کنید.',

  // Authentication errors
  INVALID_CREDENTIALS: 'نام کاربری یا رمز عبور اشتباه است.',
  USER_NOT_FOUND: 'کاربری با این مشخصات یافت نشد.',
  EMAIL_ALREADY_EXISTS: 'این ایمیل قبلاً ثبت شده است.',
  WEAK_PASSWORD: 'رمز عبور باید حداقل ۸ کاراکتر باشد.',
  EMAIL_NOT_CONFIRMED: 'لطفاً ایمیل خود را تأیید کنید.',
  ACCOUNT_LOCKED: 'حساب کاربری شما قفل شده است.',

  // Authorization errors
  ACCESS_DENIED: 'شما مجوز دسترسی به این بخش را ندارید.',
  INSUFFICIENT_PERMISSIONS: 'سطح دسترسی شما کافی نیست.',
  SESSION_EXPIRED: 'جلسه کاری شما منقضی شده است. لطفاً دوباره وارد شوید.',

  // Validation errors
  REQUIRED_FIELD: 'این فیلد الزامی است.',
  INVALID_EMAIL: 'فرمت ایمیل صحیح نیست.',
  INVALID_PHONE: 'شماره تلفن صحیح نیست.',
  INVALID_POSTAL_CODE: 'کد پستی صحیح نیست.',
  MIN_LENGTH: 'حداقل طول مجاز رعایت نشده است.',
  MAX_LENGTH: 'حداکثر طول مجاز رعایت نشده است.',

  // Database errors
  RECORD_NOT_FOUND: 'رکورد مورد نظر یافت نشد.',
  DUPLICATE_ENTRY: 'این اطلاعات قبلاً ثبت شده است.',
  FOREIGN_KEY_CONSTRAINT: 'امکان حذف این رکورد وجود ندارد.',
  DATABASE_CONNECTION_ERROR: 'خطا در اتصال به پایگاه داده.',

  // API errors
  RATE_LIMIT_EXCEEDED: 'تعداد درخواست‌های شما از حد مجاز گذشته است.',
  API_KEY_INVALID: 'کلید API نامعتبر است.',
  SERVICE_UNAVAILABLE: 'سرویس در حال حاضر در دسترس نیست.',

  // Business logic errors
  INSUFFICIENT_INVENTORY: 'موجودی کافی نیست.',
  ORDER_ALREADY_PROCESSED: 'این سفارش قبلاً پردازش شده است.',
  PAYMENT_FAILED: 'پرداخت ناموفق بود.',
  INVALID_DISCOUNT_CODE: 'کد تخفیف نامعتبر است.',

  // Generic errors
  UNKNOWN_ERROR: 'خطای نامشخص رخ داده است.',
  OPERATION_FAILED: 'عملیات ناموفق بود.',
  TRY_AGAIN_LATER: 'لطفاً چند دقیقه دیگر تلاش کنید.',
}

// Error logging service
class ErrorLogger {
  private static instance: ErrorLogger
  private isProduction = process.env.NODE_ENV === 'production'

  private constructor() {}

  public static getInstance(): ErrorLogger {
    if (!ErrorLogger.instance) {
      ErrorLogger.instance = new ErrorLogger()
    }
    return ErrorLogger.instance
  }

  // Log error to console (development) or external service (production)
  public async logError(error: AppError | Error, context?: any): Promise<void> {
    const errorData = {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : '',
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : '',
      context,
      ...(error instanceof AppError && {
        type: error.type,
        severity: error.severity,
        code: error.code,
        details: error.details,
        userId: error.userId,
      }),
    }

    // Log to console in development
    if (!this.isProduction) {
      console.error('Error logged:', errorData)
      return
    }

    try {
      // Log to Supabase in production
      await supabase.from('error_logs').insert([
        {
          message: error.message,
          stack: error.stack,
          type: error instanceof AppError ? error.type : ErrorType.UNKNOWN,
          severity: error instanceof AppError ? error.severity : ErrorSeverity.MEDIUM,
          code: error instanceof AppError ? error.code : null,
          details: error instanceof AppError ? error.details : null,
          user_id: error instanceof AppError ? error.userId : null,
          url: errorData.url,
          user_agent: errorData.userAgent,
          context: context ? JSON.stringify(context) : null,
          created_at: new Date().toISOString(),
        },
      ])
    } catch (logError) {
      // Fallback: log to console if database logging fails
      console.error('Failed to log error to database:', logError)
      console.error('Original error:', errorData)
    }
  }

  // Send critical errors to external monitoring service (e.g., Sentry)
  public async reportCriticalError(error: AppError | Error, context?: any): Promise<void> {
    await this.logError(error, context)

    // In production, you might want to send to external service
    if (this.isProduction && error instanceof AppError && error.severity === ErrorSeverity.CRITICAL) {
      // Example: Send to Sentry, Bugsnag, etc.
      // Sentry.captureException(error, { contexts: { custom: context } })
    }
  }
}

// Error handler class
export class ErrorHandler {
  private static logger = ErrorLogger.getInstance()

  // Handle and display error to user
  public static async handle(error: Error | AppError, context?: any): Promise<void> {
    // Log the error
    await this.logger.logError(error, context)

    // Get user-friendly message
    const userMessage = this.getUserMessage(error)

    // Show toast notification
    toast.error(userMessage, {
      duration: 5000,
      position: 'top-center',
      style: {
        background: '#EF4444',
        color: 'white',
        fontFamily: 'IRANSans, sans-serif',
        direction: 'rtl',
      },
    })

    // Report critical errors
    if (error instanceof AppError && error.severity === ErrorSeverity.CRITICAL) {
      await this.logger.reportCriticalError(error, context)
    }
  }

  // Handle critical errors that should not be shown to user
  public static async handleSilent(error: Error | AppError, context?: any): Promise<void> {
    await this.logger.logError(error, context)

    if (error instanceof AppError && error.severity === ErrorSeverity.CRITICAL) {
      await this.logger.reportCriticalError(error, context)
    }
  }

  // Get user-friendly error message
  private static getUserMessage(error: Error | AppError): string {
    if (error instanceof AppError && error.code && ERROR_MESSAGES[error.code]) {
      return ERROR_MESSAGES[error.code]
    }

    // Map common error patterns
    const message = error.message.toLowerCase()

    if (message.includes('network') || message.includes('fetch')) {
      return ERROR_MESSAGES.NETWORK_ERROR
    }

    if (message.includes('timeout')) {
      return ERROR_MESSAGES.TIMEOUT_ERROR
    }

    if (message.includes('unauthorized') || message.includes('401')) {
      return ERROR_MESSAGES.ACCESS_DENIED
    }

    if (message.includes('forbidden') || message.includes('403')) {
      return ERROR_MESSAGES.INSUFFICIENT_PERMISSIONS
    }

    if (message.includes('not found') || message.includes('404')) {
      return ERROR_MESSAGES.RECORD_NOT_FOUND
    }

    if (message.includes('server') || message.includes('500')) {
      return ERROR_MESSAGES.SERVER_ERROR
    }

    // Return generic message for unknown errors
    return ERROR_MESSAGES.UNKNOWN_ERROR
  }

  // Create specific error types
  public static createNetworkError(message: string, details?: any): AppError {
    return new AppError(message, ErrorType.NETWORK, ErrorSeverity.MEDIUM, 'NETWORK_ERROR', details)
  }

  public static createAuthError(message: string, code: string, details?: any): AppError {
    return new AppError(message, ErrorType.AUTHENTICATION, ErrorSeverity.HIGH, code, details)
  }

  public static createValidationError(message: string, field: string, details?: any): AppError {
    return new AppError(
      message,
      ErrorType.VALIDATION,
      ErrorSeverity.LOW,
      'VALIDATION_ERROR',
      { field, ...details }
    )
  }

  public static createDatabaseError(message: string, details?: any): AppError {
    return new AppError(message, ErrorType.DATABASE, ErrorSeverity.HIGH, 'DATABASE_ERROR', details)
  }

  public static createAPIError(message: string, statusCode: number, details?: any): AppError {
    return new AppError(
      message,
      ErrorType.API,
      statusCode >= 500 ? ErrorSeverity.HIGH : ErrorSeverity.MEDIUM,
      'API_ERROR',
      { statusCode, ...details }
    )
  }
}

// Utility functions for common error scenarios
export const handleSupabaseError = (error: any, operation: string): AppError => {
  if (!error) return new AppError('عملیات ناموفق بود', ErrorType.UNKNOWN, ErrorSeverity.LOW)

  const message = error.message || 'خطای نامشخص'
  const code = error.code || 'UNKNOWN'

  // Map Supabase error codes to user-friendly messages
  const supabaseErrorMap: Record<string, string> = {
    '23505': 'DUPLICATE_ENTRY',
    '23503': 'FOREIGN_KEY_CONSTRAINT',
    '42P01': 'DATABASE_CONNECTION_ERROR',
    'PGRST116': 'RECORD_NOT_FOUND',
    'PGRST301': 'RECORD_NOT_FOUND',
  }

  const mappedCode = supabaseErrorMap[code] || 'DATABASE_ERROR'

  return new AppError(
    message,
    ErrorType.DATABASE,
    ErrorSeverity.MEDIUM,
    mappedCode,
    { originalError: error, operation }
  )
}

export const handleAPIError = async (response: Response, operation: string): Promise<AppError> => {
  let errorData: any = {}
  
  try {
    errorData = await response.json()
  } catch {
    errorData = { message: 'خطا در دریافت پاسخ سرور' }
  }

  const message = errorData.message || `خطا در ${operation}`
  const statusCode = response.status

  return new AppError(
    message,
    ErrorType.API,
    statusCode >= 500 ? ErrorSeverity.HIGH : ErrorSeverity.MEDIUM,
    'API_ERROR',
    { statusCode, operation, errorData }
  )
}

// React Error Boundary helper
export const withErrorBoundary = (Component: React.ComponentType<any>) => {
  return class extends React.Component<any, { hasError: boolean; error?: Error }> {
    constructor(props: any) {
      super(props)
      this.state = { hasError: false }
    }

    static getDerivedStateFromError(error: Error) {
      return { hasError: true, error }
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
      ErrorHandler.handleSilent(error, { errorInfo, component: Component.name })
    }

    render() {
      if (this.state.hasError) {
        return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-6 text-center">
              <div className="text-red-500 text-6xl mb-4">⚠️</div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">خطایی رخ داده است</h2>
              <p className="text-gray-600 mb-4">
                متأسفانه مشکلی در نمایش این صفحه پیش آمده است.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md transition-colors"
              >
                تلاش مجدد
              </button>
            </div>
          </div>
        )
      }

      return <Component {...this.props} />
    }
  }
}

// Hook for error handling in components
export const useErrorHandler = () => {
  const handleError = React.useCallback((error: Error | AppError, context?: any) => {
    ErrorHandler.handle(error, context)
  }, [])

  const handleSilentError = React.useCallback((error: Error | AppError, context?: any) => {
    ErrorHandler.handleSilent(error, context)
  }, [])

  return { handleError, handleSilentError }
}

// Export default instance
export default ErrorHandler
