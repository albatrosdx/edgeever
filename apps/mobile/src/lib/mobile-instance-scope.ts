/**
 * Android uses the base URL as an instance identifier. The transport removes
 * trailing slashes, but preserves the deployment path, including its case.
 * Root instances can keep using their existing keys. Old path keys are
 * ambiguous even when the current path happens to be all lower case.
 */
export const getMobileInstanceScope = (baseUrl: string) => {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  const authority = trimmed.match(/^(?:https?:\/\/)?[^/?#]+/i)?.[0] ?? "";
  const suffix = trimmed.slice(authority.length);
  const instance = authority.toLowerCase() + suffix;
  return {
    instance,
    legacyPath: suffix ? instance.toLowerCase() : null,
  };
};

export const createMobileDataScope = (baseUrl: string, userId?: string | null) => {
  const { instance, legacyPath } = getMobileInstanceScope(baseUrl);
  // Rebootstrap path-based SQLite mirrors instead of assigning an old mirror
  // to whichever of two case-sensitive deployments happens to open first.
  return `${legacyPath ? "v3:" : ""}${instance}|${userId ?? "anonymous"}`;
};
