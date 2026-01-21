import request from '@/utils/request'

// 我的优惠券
export function getCouponListApi(params) {
  return request({
    url: '/api/coupon/myList',
    method: 'get',
    params
  })
}

// 选择优惠券
export function selectCouponListApi(params) {
  return request({
    url: '/api/coupon/usableList',
    method: 'get',
    params
  })
}
