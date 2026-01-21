import request from '@/utils/request'
import { getToken } from '@/utils/auth'

/**
 * 获取会员首页装修数据
 * @param {Object} params
 * @returns {Promise}
 */
export function getMemberPage(params) {
  return request({
    url: '/api/page/detail',
    method: 'get',
    header: {
      Authorization: `Bearer ${getToken()}`
    },
    params
  })
}

/**
 * 获取会员tabbar装修数据
 * @param {Object} params
 * @returns {Promise}
 */
export function getMemberTabbarPage(params) {
  return request({
    url: '/api/page/menuDetail',
    method: 'get',
    header: {
      Authorization: `Bearer ${getToken()}`
    },
    params
  })
}


/**
 * 获取装修ID
 * @param {Object} params
 * @returns {Promise}
 */
export function getDecorateApi(params) {
  return request({
    url: '/api/member/pageTemplateInfo',
    method: 'get',
    header: {
      Authorization: `Bearer ${getToken()}`
    },
    params
  })
}
