export function formatDate(date, format = 'yyyy-MM-dd') {
  const padZero = num => num.toString().padStart(2, '0');
  return format
    .replace('yyyy', date.getFullYear())
    .replace('MM', padZero(date.getMonth() + 1))
    .replace('dd', padZero(date.getDate()))
    .replace('HH', padZero(date.getHours()))
    .replace('mm', padZero(date.getMinutes()))
    .replace('ss', padZero(date.getSeconds()));
}


export function formatDateTime(ts, format = 'YYYY-MM-DD hh:mm:ss') {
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

