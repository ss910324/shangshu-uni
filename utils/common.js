const CryptoJS = require('../static/common/crypto-js')

/**
* 显示消息提示框
* @param content 提示的标题
*/
export function toast(content) {
  uni.showToast({
    icon: 'none',
    title: content
  })
}

/**
* 显示模态弹窗
* @param content 提示的标题
*/
export function showConfirm(content) {
  return new Promise((resolve, reject) => {
    uni.showModal({
      title: '提示',
      content: content,
      cancelText: '取消',
      confirmText: '确定',
      success: function(res) {
        resolve(res)
      }
    })
  })
}

/**
* 参数处理
* @param params 参数
*/
export function tansParams(params) {
  let result = ''
  for (const propName of Object.keys(params)) {
    const value = params[propName]
    var part = encodeURIComponent(propName) + "="
    if (value !== null && value !== "" && typeof (value) !== "undefined") {
      if (typeof value === 'object') {
        for (const key of Object.keys(value)) {
          if (value[key] !== null && value[key] !== "" && typeof (value[key]) !== 'undefined') {
            let params = propName + '[' + key + ']'
            var subPart = encodeURIComponent(params) + "="
            result += subPart + encodeURIComponent(value[key]) + "&"
          }
        }
      } else {
        result += part + encodeURIComponent(value) + "&"
      }
    }
  }
  return result
}

// 解密函数
export function aesDecrypt(encrypted, apiSecret) {
    // 还原URL安全字符
    encrypted = encrypted.replace(/_/g, '/').replace(/-/g, '+');

    // 手动截取前16字节作为密钥
    const keyBytes = CryptoJS.enc.Base64.parse(apiSecret);
    const key = CryptoJS.lib.WordArray.create(keyBytes.words.slice(0, 4));

    const decrypted = CryptoJS.AES.decrypt(encrypted, key, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
    });

    const jsonStr = decrypted.toString(CryptoJS.enc.Utf8);
    return JSON.parse(jsonStr);
}

/* 
 加密函数
 */
export function aesEncrypt(data, apiSecret) {
    const jsonStr = JSON.stringify(data);

    // 重要：手动截取前16字节作为密钥
    const keyBytes = CryptoJS.enc.Base64.parse(apiSecret);
    const key = CryptoJS.lib.WordArray.create(keyBytes.words.slice(0, 4));

    const encrypted = CryptoJS.AES.encrypt(jsonStr, key, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
    });

    // URL安全处理
    let result = encrypted.toString();
    result = result.replace(/\//g, '_').replace(/\+/g, '-').replace(/=/g, '');
    return result;
}