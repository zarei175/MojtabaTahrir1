
import { createClient } from '@supabase/supabase-js';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import type { Database } from '../types/database';

// Environment variables validation
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// Client-side Supabase client (for browser)
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  },
  db: {
    schema: 'public',
  },
  global: {
    headers: {
      'X-Client-Info': 'mojtaba-tahrir-web',
    },
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Client component client (for use in client components with auth helpers)
export const createSupabaseClient = () => {
  return createClientComponentClient<Database>();
};

// Server component client (for use in server components)
export const createSupabaseServerClient = () => {
  return createServerComponentClient<Database>({ cookies });
};

// Route handler client (for use in API routes)
export const createSupabaseRouteHandlerClient = () => {
  return createRouteHandlerClient<Database>({ cookies });
};

// Admin client (server-side only with service role key)
export const supabaseAdmin = supabaseServiceKey
  ? createClient<Database>(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      db: {
        schema: 'public',
      },
      global: {
        headers: {
          'X-Client-Info': 'mojtaba-tahrir-admin',
        },
      },
    })
  : null;

// Database table names (for type safety)
export const TABLES = {
  USERS: 'users',
  PROFILES: 'profiles',
  CATEGORIES: 'categories',
  BRANDS: 'brands',
  PRODUCTS: 'products',
  PRODUCT_IMAGES: 'product_images',
  PRODUCT_PRICES: 'product_prices',
  INVENTORY: 'inventory',
  CART_ITEMS: 'cart_items',
  ORDERS: 'orders',
  ORDER_ITEMS: 'order_items',
  WISHLISTS: 'wishlists',
  REVIEWS: 'reviews',
  BANNERS: 'banners',
  SETTINGS: 'settings',
  SYNC_LOGS: 'sync_logs',
} as const;

// Database views
export const VIEWS = {
  PRODUCTS_WITH_DETAILS: 'products_with_details',
  CATEGORIES_WITH_COUNTS: 'categories_with_counts',
  ORDERS_WITH_DETAILS: 'orders_with_details',
} as const;

// Database functions
export const FUNCTIONS = {
  SYNC_KARA_DATA: 'sync_kara_data',
  UPDATE_PRODUCT_STATS: 'update_product_stats',
  CALCULATE_ORDER_TOTAL: 'calculate_order_total',
  GET_PRODUCT_RECOMMENDATIONS: 'get_product_recommendations',
} as const;

// Storage buckets
export const STORAGE_BUCKETS = {
  PRODUCT_IMAGES: 'product-images',
  CATEGORY_IMAGES: 'category-images',
  BRAND_IMAGES: 'brand-images',
  BANNER_IMAGES: 'banner-images',
  USER_AVATARS: 'user-avatars',
} as const;

// Realtime channels
export const REALTIME_CHANNELS = {
  PRODUCTS: 'products',
  ORDERS: 'orders',
  INVENTORY: 'inventory',
  CART: 'cart',
} as const;

// Helper functions for common operations
export const supabaseHelpers = {
  // Upload file to storage
  uploadFile: async (
    bucket: string,
    path: string,
    file: File,
    options?: { cacheControl?: string; upsert?: boolean }
  ) => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: options?.cacheControl || '3600',
        upsert: options?.upsert || false,
      });

    if (error) throw error;
    return data;
  },

  // Get public URL for file
  getPublicUrl: (bucket: string, path: string) => {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  },

  // Delete file from storage
  deleteFile: async (bucket: string, path: string) => {
    const { error } = await supabase.storage.from(bucket).remove([path]);
    if (error) throw error;
  },

  // Subscribe to realtime changes
  subscribeToTable: <T = any>(
    table: string,
    callback: (payload: any) => void,
    filter?: string
  ) => {
    const channel = supabase
      .channel(`${table}_changes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table,
          filter,
        },
        callback
      )
      .subscribe();

    return channel;
  },

  // Unsubscribe from realtime
  unsubscribe: (channel: any) => {
    return supabase.removeChannel(channel);
  },

  // Execute RPC function
  rpc: async <T = any>(functionName: string, params?: Record<string, any>) => {
    const { data, error } = await supabase.rpc(functionName, params);
    if (error) throw error;
    return data as T;
  },

  // Batch operations
  batch: {
    insert: async <T = any>(table: string, records: T[]) => {
      const { data, error } = await supabase.from(table).insert(records);
      if (error) throw error;
      return data;
    },

    update: async <T = any>(
      table: string,
      updates: Partial<T>,
      filter: string
    ) => {
      const { data, error } = await supabase
        .from(table)
        .update(updates)
        .match(filter);
      if (error) throw error;
      return data;
    },

    delete: async (table: string, filter: string) => {
      const { error } = await supabase.from(table).delete().match(filter);
      if (error) throw error;
    },
  },

  // Authentication helpers
  auth: {
    signUp: async (email: string, password: string, metadata?: any) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata,
        },
      });
      if (error) throw error;
      return data;
    },

    signIn: async (email: string, password: string) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return data;
    },

    signOut: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },

    resetPassword: async (email: string) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      if (error) throw error;
    },

    updatePassword: async (password: string) => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
    },

    getSession: async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      return data.session;
    },

    getUser: async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      return data.user;
    },
  },
};

// Error handling utilities
export const handleSupabaseError = (error: any) => {
  console.error('Supabase error:', error);
  
  // Common error messages in Persian
  const errorMessages: Record<string, string> = {
    'Invalid login credentials': 'نام کاربری یا رمز عبور اشتباه است',
    'Email not confirmed': 'ایمیل شما تأیید نشده است',
    'User already registered': 'این ایمیل قبلاً ثبت شده است',
    'Password should be at least 6 characters': 'رمز عبور باید حداقل ۶ کاراکتر باشد',
    'Unable to validate email address': 'آدرس ایمیل نامعتبر است',
    'Network request failed': 'خطا در اتصال به اینترنت',
    'Row Level Security': 'دسترسی محدود شده است',
  };

  const message = errorMessages[error.message] || error.message || 'خطای نامشخص';
  
  return {
    message,
    code: error.code,
    details: error.details,
    hint: error.hint,
  };
};

// Type guards
export const isSupabaseError = (error: any): error is { message: string; code?: string } => {
  return error && typeof error.message === 'string';
};

// Connection status
export const checkConnection = async (): Promise<boolean> => {
  try {
    const { error } = await supabase.from('categories').select('id').limit(1);
    return !error;
  } catch {
    return false;
  }
};

// Performance monitoring
export const performanceMonitor = {
  startTimer: (operation: string) => {
    const start = performance.now();
    return {
      end: () => {
        const duration = performance.now() - start;
        console.log(`Supabase operation "${operation}" took ${duration.toFixed(2)}ms`);
        return duration;
      },
    };
  },
};

// Development helpers
if (process.env.NODE_ENV === 'development') {
  // Log all Supabase operations in development
  const originalFrom = supabase.from;
  supabase.from = function (table: string) {
    console.log(`🔍 Supabase query on table: ${table}`);
    return originalFrom.call(this, table);
  };
}

export default supabase;
