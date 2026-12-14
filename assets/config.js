// Public Supabase settings. The publishable key is safe to ship in the browser:
// every table and the storage bucket are protected by row-level security.
window.PADALA_CONFIG = {
  url: 'https://hgjesupnhbwdqqbmqdoe.supabase.co',
  key: 'sb_publishable_lL71cC9BT0YtxpEWC55lpA_MeicB_fi',
  // Sentry project padalaph/padalaph-web (public DSN key; safe in the browser)
  sentryLoaderUrl: 'https://js.sentry-cdn.com/7c5c935255f97c7b9ab3b1671302a61b.min.js',
  // PostHog project API key (public; write-only for events)
  posthogKey: 'phc_t4SPb5T2rmb8iquv3w5DvkFgPRvqdUgb83icmpUrkDEu',
  posthogHost: 'https://us.i.posthog.com',
  // Turn on once each provider is enabled in Supabase (Authentication > Sign In / Providers)
  auth: { facebook: false, google: false }
};
