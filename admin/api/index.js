import request from '@/utils/request'

/**
 * 商户中心信息
 * @param {Object} params
 * @returns {Promise}
 */
export function businessInfoApi(params) {
  return request({
    url: '/api/merchant/getInfo',
    method: 'get',
    params
  })
}
// 生成商户收款码
export function generateQrCodeApi(data) {
  return request({
    url: '/api/merchant/generateQrCode',
    method: 'post',
    data
  })
}
/**
 * 商户账户明细
 * @param {Object} params
 * @returns {Promise}
 */
export function getMaidanApi(params) {
  return request({
    url: '/api/merchant/getMaidanList',
    method: 'get',
    params
  })
}
/**
 * 提现信息
 * @param {Object} params
 * @returns {Promise}
 */
export function getWithdrawInfoApi(params) {
  return request({
    url: '/api/merchant/getbalance',
    method: 'get',
    params
  })
}
/**
 * 商户提现
 * @param {Object} params
 * @returns {Promise}
 */
export function getWithdrawApi(data) {
  return request({
    url: '/api/merchant/merchantWithdraw',
    method: 'post',
    data
  })
}
/**
 * 余额明细
 * @param {Object} params
 * @returns {Promise}
 */
export function getBalanceListApi(params) {
  return request({
    url: '/api/merchant/getBalanceList',
    method: 'get',
    params
  })
}
/**
 * 提现明细
 * @param {Object} params
 * @returns {Promise}
 */
export function getDetailApi(params) {
  return request({
    url: '/api/merchant/withdrawList',
    method: 'get',
    params
  })
}
/**
 * 商户信息
 * @param {Object} params
 * @returns {Promise}
 */
export function getBusinessDetailApi(params) {
  return request({
    url: '/api/merchant/getApplyById',
    method: 'get',
    params
  })
}

