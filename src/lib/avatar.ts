import { getApiUrl } from "./api-fetch";
import { getImageUrl } from "./site-settings-store";

/**
 * 统一头像地址。
 *
 * 不再由浏览器直接请求 Cravatar/WeAvatar，而是走后端 /api/avatar 代理：
 * - 后端根据站点设置选择 auto / weavatar / cravatar
 * - auto：WeAvatar 失败自动切换 Cravatar
 * - 两家都没有头像时返回本站默认头像
 * - 避免前端重复加载失败、也保证默认头像一定生效
 */
function avatarProxyUrl(email: string, name: string, size = 200): string {
  const params = new URLSearchParams({ size: String(size) });
  if (email) params.set("email", email);
  if (name) params.set("name", name);
  return `${getApiUrl()}/avatar?${params.toString()}`;
}

/**
 * 兼容旧调用名。参数 email 既可能是邮箱，也可能是昵称（旧代码常这样回退）。
 */
export function cravatarUrl(email: string, size = 200): string {
  return avatarProxyUrl(email, "", size);
}

/**
 * Resolve the avatar URL for a user/commenter.
 * - If avatar is an uploaded image (starts with /uploads/) or an absolute URL, use it directly.
 * - Otherwise, use the server-side avatar proxy.
 */
export function resolveAvatar(avatar: string, email: string, size = 200): string {
  if (avatar && avatar.trim()) {
    return getImageUrl(avatar);
  }
  return avatarProxyUrl(email, "", size);
}

/** 通知列表 actor 头像：有 email 用 email，没有则用昵称。 */
export function actorAvatarUrl(email: string, name: string, size = 64): string {
  return avatarProxyUrl(email, name, size);
}
