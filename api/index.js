import request from '@/utils/request'

/**
 * 获取店铺信息
 * @param {Object} params
 * @returns {Promise}
 */
export function getStoreList(params) {
  return request({
    url: '/api/store/list',
    method: 'get',
    params
  })
}

/**
 * 获取验证码
 */
export function getVerificationCode(params) {
   return request({
    url: '/comm/common/sendCode',
    method: 'post',
    params
  })
}

/**
 * 获取订单标识
 */
export function getOrgTabStatus(data) {
    return request({
        url: '/comm/common/getOrgTabStatus',
        method: 'get',
        data
    })
}