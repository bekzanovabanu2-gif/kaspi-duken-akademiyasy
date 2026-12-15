export const ADMIN_MEDIA_COOKIE = "academy-admin-media";

/** Same-origin URLs let the server recheck publication and assignment on every request. */
export function mediaUrl(path: string) {
  return `/api/media?path=${encodeURIComponent(path)}`;
}

export function validMediaPath(value: unknown): value is string {
  return typeof value === "string" && value.length <= 300 && /^(videos|files)\/[A-Za-z0-9][A-Za-z0-9._-]{0,248}$/.test(value);
}
