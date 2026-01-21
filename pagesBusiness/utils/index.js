export const baseURL = 'https://plat.gdshangshu.net' // 演示环境

/**
 * 获取 statusBarHeight
 * @return {number}
 */
export function getStatusBarHeight() {
  return uni.getWindowInfo().statusBarHeight;
}

/**
 * 获取标题栏高度
 * @return {number}
 */
export function getNavbarHeight() {
  if (uni.getMenuButtonBoundingClientRect) {
    const menuButtonInfo = uni.getMenuButtonBoundingClientRect();
    return menuButtonInfo.height + 10;
  } else {
    return 42;
  }
}

/**
 * 获取城市列表
 * @return {Promise<array>} 城市列表数据
 */
var app = getApp();
let cityListCache = null; // 添加缓存变量

export function cityList() {
  // 返回Promise对象
  return new Promise((resolve, reject) => {
    // 检查是否有缓存
    if (cityListCache) {
      return resolve(cityListCache);
    }

    app.get('/comm/common/getTreeAreas', {}, function (res2) {
      var newlist = [];
      var areaData = res2.data;
      // 遍历一级数据（省）
      for (let i in areaData) {
        let item1 = areaData[i];
        let newItem1 = {
          text: item1.name,
          value: item1.short_code.toString(),
          children: []
        };
        // 遍历二级数据（市）
        let subList = item1.children;
        for (let j in subList) {
          let item2 = subList[j];
          let newItem2 = {
            text: item2.name,
            value: item2.short_code.toString(),
            children: []
          };
          // 遍历三级数据（区/县）
          let districtList = item2.children;
          if (districtList) {
            for (let k in districtList) {
              let item3 = districtList[k];
              let newItem3 = {
                text: item3.name,
                value: item3.short_code.toString()
              };
              newItem2.children.push(newItem3);
            }
          }
          newItem1.children.push(newItem2);
        }
        newlist.push(newItem1);
      }

      // 缓存数据
      cityListCache = newlist;

      // 成功时调用resolve返回数据
      resolve(newlist);
    }
    );
  });
}

/**
 * 时间选择日期格式化
 * @param {string} type - 日期类型，'start' 或 'end'
 * @return {string} 格式化后的日期字符串，格式为 'YYYY-MM-DD'
 */
export function getDate(type) {
  const date = new Date();
  let year = date.getFullYear();
  let month = date.getMonth() + 1;
  let day = date.getDate();

  if (type === 'start') {
    year = year - 10;
  } else if (type === 'end') {
    year = year + 10;
  }
  month = month > 9 ? month : '0' + month;
  day = day > 9 ? day : '0' + day;
  return `${year}-${month}-${day}`;
}


/**
 * 时间格式化年月
 * @param {string|Date} date - 日期字符串或Date对象
 * @return {string} 格式化后的日期字符串，格式为 'YYYY-MM'
 */
export function formatDateToYearMonth(date, separator) {
  if (!date) {
    return '';
  }
  
  // 如果是Date对象，直接获取年和月
  if (date instanceof Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }
  
  // 如果是字符串，尝试多种分隔符解析
  const dateStr = String(date);
  
  // 尝试正则匹配提取年月日，支持多种格式如 YYYY-MM-DD, YYYY/MM/DD, YYYY年MM月DD日
  const match = dateStr.match(/^(\d{4})[-/年](0?[1-9]|1[0-2])/);
  if (match) {
    const year = match[1];
    const month = String(match[2]).padStart(2, '0');
    return `${year}-${month}`;
  }
  
  // 如果有指定分隔符，使用指定的分隔符
  if (separator) {
    const parts = dateStr.split(separator);
    if (parts.length >= 2) {
      return `${parts[0]}-${parts[1]}`;
    }
  }
  
  // 默认处理，尝试使用常见分隔符
  const commonSeparators = ['/', '-', '年'];
  for (const sep of commonSeparators) {
    const parts = dateStr.split(sep);
    if (parts.length >= 2) {
      return `${parts[0]}-${parts[1]}`;
    }
  }
  
  return dateStr; // 返回原始字符串作为最后的备选
}

/**
 * 时间格式化日
 * @param {string} date - 日期字符串，格式为 'YYYY-MM-DD'
 * @return {string} 格式化后的日期字符串，格式为 'YYYY-MM-DD'
 */
export function formatDate(date, separator = '/') {
  if (!date) {
    return '';
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}


/**
 * 将时间戳或 Date 转换为指定格式的字符串
 * 支持秒级（10 位）和毫秒级（13 位）时间戳，以及 Date 对象或可解析的时间字符串
 * 支持的占位符：YYYY 年, MM 月, DD 日, hh 小时(24h), mm 分钟, ss 秒
 * @param {number|string|Date} ts - 时间戳（秒或毫秒）、Date 对象或可解析的时间字符串
 * @param {string} format - 输出格式，默认 'YYYY-MM-DD hh:mm:ss'
 * @return {string} 格式化后的时间字符串
 * @example
 * formatTimestamp(1609459200) // '2021-01-01 00:00:00' (秒级)
 * formatTimestamp(1609459200000) // '2021-01-01 00:00:00' (毫秒级)
 */
export function formatTimestamp(ts, format = 'YYYY-MM-DD hh:mm:ss') {
  if (ts === null || ts === undefined || ts === '') return '';

  let dateObj;
  // Date 对象直接使用
  if (ts instanceof Date) {
    dateObj = ts;
  } else if (typeof ts === 'number' || (typeof ts === 'string' && /^\d+$/.test(ts))) {
    // 数字或纯数字字符串（秒或毫秒）
    let num = Number(ts);
    // 秒级时间戳（10 位）转成毫秒
    if (String(num).length === 10) num = num * 1000;
    // 防护：如果看起来过短或过长，也尝试直接 new Date
    dateObj = new Date(num);
  } else {
    // 其他字符串，尝试解析
    dateObj = new Date(ts);
  }

  if (isNaN(dateObj.getTime())) return '';

  const YYYY = dateObj.getFullYear();
  const MM = String(dateObj.getMonth() + 1).padStart(2, '0');
  const DD = String(dateObj.getDate()).padStart(2, '0');
  const hh = String(dateObj.getHours()).padStart(2, '0');
  const mm = String(dateObj.getMinutes()).padStart(2, '0');
  const ss = String(dateObj.getSeconds()).padStart(2, '0');

  return format.replace(/YYYY/g, YYYY)
    .replace(/MM/g, MM)
    .replace(/DD/g, DD)
    .replace(/hh/g, hh)
    .replace(/mm/g, mm)
    .replace(/ss/g, ss);
}


// 代理商务tabbar数据
export const tabbarProxyList = [
  {
    text: '首页',
    icon: '/business/image/tabbars/home.png',
    activeIcon: '/business/image/tabbars/home_active.png',
    path: '/pagesBusiness/regionalAgent/index/index',
    iconSize: 24
  },
  {
    text: '合伙人',
    icon: '/business/image/tabbars/partner.png',
    activeIcon: '/business/image/tabbars/partner_active.png',
    path: '/pagesBusiness/regionalAgent/partner/index',
    iconSize: 24
  },
  {
    text: '区域',
    icon: '/business/image/tabbars/regional.png',
    activeIcon: '/business/image/tabbars/regional_active.png',
    path: '/pagesBusiness/regionalAgent/myRegional/index',
    iconSize: 24
  },
  {
    text: '我的',
    icon: '/business/image/tabbars/mine.png',
    activeIcon: '/business/image/tabbars/mine_active.png',
    path: '/pagesBusiness/regionalAgent/mine/index',
    iconSize: 24
  }
];