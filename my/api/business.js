import request from "@/utils/request";


// 商家入驻
export function getBusinessApplyApi(data) {
    return request({
        url: '/api/merchant/apply',
        method: 'post',
        data
    })
}
// 商家入驻状态
export function getBusinessApplyStatusApi(params) {
    return request({
        url: '/api/merchant/getApplyStatus',
        method: 'get',
        params
    })
}

// 入驻信息
export function getBusinessDetailApi(params) {
  return request({
    url: '/api/merchant/getApplyById',
    method: 'get',
    params
  })
}


// 主营分类
export function getBusinessTypeApi(params) {
    return request({
        url: '/api/merchant/categoryList',
        method: 'get',
        params
    })
}


// 商户入驻协议
export function getBusinessProtocolApi(params) {
    return request({
        url: '/api/merchant/sysset',
        method: 'get',
        params
    })
}


// 收货地址列表
export function getAddressListApi(params) {
    return request({
        url: '/api/member/address',
        method: 'get',
        params
    })
}


// 添加收货地址
export function createAddressApi(data) {
    return request({
        url: '/api/member/address/create',
        method: 'post',
        data
    })
}


// 编辑收货地址
export function editAddressApi(id,data) {
    return request({
        url: `/api/member/address/${id}/update`,
        method: 'post',
        data
    })
}


// 设置默认地址
export function defaultAddressApi(id) {
    return request({
        url: `/api/member/address/${id}/set-default`,
        method: 'post'
    })
}


// 删除地址
export function deleteAddressApi(id) {
    return request({
        url: `/api/member/address/${id}/delete`,
        method: 'post'
    })
}
