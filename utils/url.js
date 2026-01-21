import {config} from '../config'
const baseUrl = config.baseURL;

const cachedBaseUrl = new Map();
let dynamicBaseUrl = null;

/**
 * 获取默认的 Base URL，并缓存结果以提升性能。
 */
const getDefaultBaseUrl = () => {
  const envKey = String(baseUrl || '');
  if (cachedBaseUrl.has(envKey)) {
    return cachedBaseUrl.get(envKey);
  }
  const base = envKey.replace(/\/+$/, '');
  cachedBaseUrl.set(envKey, base);
  return base;
};

/**
 * 设置动态 Base URL，用于运行时切换。
 */
export const setDynamicBaseUrl = (url) => {
  dynamicBaseUrl = url ? String(url).replace(/\/+$/, '') : null;
};

/**
 * 获取当前有效的 Base URL。
 */
const getEffectiveBaseUrl = () => {
  return dynamicBaseUrl || getDefaultBaseUrl();
};

/**
 * 判断是否为绝对路径。
 */
export const isAbsoluteUrl = (value) => {
  const v = value.trim();
  return (
    /^https?:\/\//i.test(v) || // http(s)
    v.startsWith('//') ||     // 相对协议
    /^data:/i.test(v) ||      // data URL
    /^blob:/i.test(v) ||      // blob URL
    /^ftp:/i.test(v)          // ftp 协议
  );
};

/**
 * 规范化相对路径拼接。
 */
const resolveRelativePath = (raw, baseUrl) => {
  try {
    const url = new URL(raw, baseUrl);
    return url.toString();
  } catch {
    // 如果构造失败，返回原始路径
    return raw.startsWith('/') ? raw : `/${raw}`;
  }
};

/**
 * 图片/文件回显 URL 归一化：
 * - 传入 http(s) 全路径：直接返回
 * - 传入相对路径：拼接 Base URL
 */
export const resolveImageUrl = (input, options = {}) => {
  const raw = String(input ?? '').trim();
  if (!raw) return '';

  if (isAbsoluteUrl(raw)) return raw;

  const baseUrl = String(options.baseUrl ?? getEffectiveBaseUrl()).replace(/\/+$/, '');

  // 避免重复拼接
  if (baseUrl && (raw === baseUrl || raw.startsWith(baseUrl + '/') || raw.startsWith(baseUrl + '?'))) {
    return raw;
  }

  const relativePath = resolveRelativePath(raw, baseUrl);
  return baseUrl ? `${baseUrl}${relativePath}` : relativePath;
};