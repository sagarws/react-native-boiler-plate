import Config from 'react-native-config';

type AppEnv = 'development' | 'staging' | 'production';

type Env = {
  apiBaseUrl: string;
  sentryDsn: string | undefined;
  /** Full https URL of the release-check endpoint; undefined turns the updater off. */
  appUpdateUrl: string | undefined;
  appEnv: AppEnv;
};

function requireValue(key: string, value: string | undefined): string {
  if (!value || value.trim() === '') {
    throw new Error(
      `[config] Missing required environment variable: ${key}. Check your .env file.`,
    );
  }
  return value.trim();
}

function parseAppEnv(value: string | undefined): AppEnv {
  if (
    value === 'development' ||
    value === 'staging' ||
    value === 'production'
  ) {
    return value;
  }
  throw new Error(
    `[config] Invalid APP_ENV: "${value}". Expected development | staging | production.`,
  );
}

/** Optional https URL: blank → undefined; anything but https fails fast. */
function parseHttpsUrl(
  key: string,
  value: string | undefined,
): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (!/^https:\/\/\S+$/i.test(trimmed)) {
    throw new Error(`[config] ${key} must be an https URL, got "${trimmed}".`);
  }
  return trimmed;
}

function load(): Env {
  return {
    apiBaseUrl: requireValue('API_BASE_URL', Config.API_BASE_URL),
    sentryDsn: Config.SENTRY_DSN || undefined,
    appUpdateUrl: parseHttpsUrl('APP_UPDATE_URL', Config.APP_UPDATE_URL),
    appEnv: parseAppEnv(Config.APP_ENV),
  };
}

export const env: Env = load();

// GOOGLE_DRIVE_CLIENT_ID / _CLIENT_SECRET / _REFRESH_TOKEN / _FOLDER_ID are
// intentionally NOT read here: they are secrets the native
// DriveCredentialStore reads directly, so JS never holds them. JS only sees
// their status (configured, client id, folder id, 4-char hints).
