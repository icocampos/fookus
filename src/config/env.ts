import { z } from 'zod'

const optionalPublicUrl = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined))
  .pipe(z.url().optional())

const optionalPublicValue = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined))

const publicEnvironmentSchema = z.object({
  EXPO_PUBLIC_SUPABASE_URL: optionalPublicUrl,
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: optionalPublicValue,
  EXPO_PUBLIC_REVENUECAT_IOS_API_KEY: optionalPublicValue,
  EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY: optionalPublicValue,
  EXPO_PUBLIC_ADMOB_IOS_APP_ID: optionalPublicValue,
  EXPO_PUBLIC_ADMOB_ANDROID_APP_ID: optionalPublicValue,
  EXPO_PUBLIC_ADMOB_IOS_BANNER_ID: optionalPublicValue,
  EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID: optionalPublicValue,
  EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: optionalPublicValue,
  EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID: optionalPublicValue,
})

const parsedEnvironment = publicEnvironmentSchema.safeParse({
  EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.EXPO_PUBLIC_SUPABASE_KEY,
  EXPO_PUBLIC_REVENUECAT_IOS_API_KEY:
    process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY,
  EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY:
    process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY,
  EXPO_PUBLIC_ADMOB_IOS_APP_ID: process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID,
  EXPO_PUBLIC_ADMOB_ANDROID_APP_ID:
    process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID,
  EXPO_PUBLIC_ADMOB_IOS_BANNER_ID: process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER_ID,
  EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID:
    process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID,
  EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID:
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID:
    process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
})

if (!parsedEnvironment.success && __DEV__) {
  console.warn('Invalid public environment configuration', {
    issues: parsedEnvironment.error.issues,
  })
}

export const env = parsedEnvironment.success
  ? parsedEnvironment.data
  : publicEnvironmentSchema.parse({})

export const externalServiceAvailability = {
  supabase: Boolean(
    env.EXPO_PUBLIC_SUPABASE_URL && env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  ),
  revenueCat: Boolean(
    env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY ||
    env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY,
  ),
  admob: Boolean(
    env.EXPO_PUBLIC_ADMOB_IOS_APP_ID || env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID,
  ),
} as const
