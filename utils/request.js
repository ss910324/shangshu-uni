// import store from '@/store'
import {config} from '../config'
import { getToken } from './auth.js'
import errorCode from './errorCode.js'
import { toast, showConfirm, tansParams } from './common.js'
const app = getApp()
let timeout = 10000
const baseUrl = config.baseURL
const appKey = config.appKey

let reloginConfirmPromise = null

const confirmReloginOnce = () => {
  if (reloginConfirmPromise) return reloginConfirmPromise
  reloginConfirmPromise = showConfirm('登录状态已过期，请重新登录?')
    .then(res => {
      if (res && res.confirm) {
        uni.reLaunch({ url: '/pages/index/login' })
      }
    })
    .finally(() => {
      reloginConfirmPromise = null
    })
  return reloginConfirmPromise
}

const request = config => {
  // 是否需要设置 token
  const isToken = (config.header || {}).isToken === false
  config.header = config.header || {}
  if (getToken() && !isToken) {
    config.header['Authorization'] ='Bearer '+ getToken()
	
  }
  // get请求映射params参数
  if (config.params) {
    let url = config.url +'?'+ tansParams(config.params)
    url = url.slice(0, -1)
    config.url = url
  }
  return new Promise((resolve, reject) => {
    uni.request({
        method: config.method || 'get',
        timeout: config.timeout ||  timeout,
        url: baseUrl  +  config.url,
        data: config.data,
        header: {
          ...config.header,
          'app-key':appKey //生产
        },
        dataType: 'json'
      }).then(response => {
        // uni.request 的返回值在不同环境/适配器中可能是：
        // - 一个数组：[error, res]
        // - 一个单一的响应对象：res
        // 为了避免对非可迭代对象进行解构，这里做兼容处理
        let error = null
        let res = null
        if (Array.isArray(response)) {
          // Promise 风格适配： [error, res]
          [error, res] = response
        } else if (response && response[0] && response[1]) {
          // 有些包装可能仍然以类数组形式返回
          error = response[0]
          res = response[1]
        } else {
          // 直接返回响应对象的情况
          res = response
        }


        if (error) {
          toast('后端接口连接异常')
          reject('后端接口连接异常')
          return
        }

        // 兼容不同返回结构，优先使用 res.data.code
        const code = (res && res.data && res.data.code) || (res && res.code) || 200
        const message = (errorCode[code] || (res && res.data && res.data.message) || errorCode['default'])	

        if (code === 200) {
          resolve(res.data)
          return
        }

        if (code == 401) {
          confirmReloginOnce()
          reject(code)
          return
        }

        if (code == 500) {
          reject('500')
          return
        }

        if (code !== 200) {
          reject(res.data)
          return
        }

        // 兜底：理论上不会走到这里
        resolve(res.data)
      })
      .catch(error => {
        let { message } = error
        if (message === 'Network Error') {
          message = '后端接口连接异常'
        } else if (message.includes('timeout')) {
          message = '系统接口请求超时'
        } else if (message.includes('Request failed with status code')) {
          message = '系统接口' + message.substr(message.length - 3) + '异常'
        }
        reject(error)
      })
  })
}

export default request
