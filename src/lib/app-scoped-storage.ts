/**
 * Browser-preview storage scoped to one app and one feature.
 * Each app gets its own key, so settings cannot accidentally overwrite another app.
 * Legacy object maps are migrated lazily on first read.
 */
export function appScopedStorageKey(appId: string, feature: string): string {
  if (!appId || !/^[a-z0-9-]+$/.test(appId)) throw new Error('Invalid app scope.');
  if (!/^[a-z0-9-]+$/.test(feature)) throw new Error('Invalid app storage feature.');
  return `beat-verse:app:${appId}:${feature}:v1`;
}

export function readAppScopedJSON<T>(appId: string, feature: string, fallback: T, legacyKey?: string): T {
  const key = appScopedStorageKey(appId, feature);
  try {
    const current = localStorage.getItem(key);
    if (current !== null) return JSON.parse(current) as T;
    if (legacyKey) {
      const legacy = JSON.parse(localStorage.getItem(legacyKey) || 'null') as Record<string, unknown> | null;
      const migrated = legacy?.[appId];
      if (migrated !== undefined) {
        localStorage.setItem(key, JSON.stringify(migrated));
        return migrated as T;
      }
    }
  } catch { /* use safe fallback if storage is unavailable or malformed */ }
  return fallback;
}

export function writeAppScopedJSON<T>(appId: string, feature: string, value: T): void {
  localStorage.setItem(appScopedStorageKey(appId, feature), JSON.stringify(value));
}
