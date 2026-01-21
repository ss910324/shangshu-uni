// utils/imageHelper.js
const CONFIG = {
  // true表示使用远程图片，false表示使用本地图片
  useRemoteImages: true,
  remoteDomain: 'https://plat.gdshangshu.net/images'
};

/**
 * 获取基础图片路径
 * @returns {string} 基础图片路径
 */
function getBaseImagePath() {
  if (CONFIG.useRemoteImages) {
    return `${CONFIG.remoteDomain}/bargain/`;
  } else {
    return '/static/bargain/';
  }
}

/**
 * 处理完整图片路径
 * @param {string} path - 图片名称或完整路径
 * @returns {string} 处理后的完整图片路径
 */
function getImagePath(path) {
  // 如果路径为空或未定义，返回默认图片
  if (!path) {
    return getBaseImagePath() + 'default.png';
  }

  // 如果是完整URL直接返回
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  // 拼接基础路径和图片名称
  const basePath = getBaseImagePath();
  const fileName = path.startsWith('/') ? path.substring(1) : path;
  return basePath + fileName;
}

export { getImagePath, getBaseImagePath, CONFIG };
