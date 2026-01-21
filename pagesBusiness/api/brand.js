import request from "@/utils/request";
// 获取品创分类
export function getBrandCategoryApi() {
    return request({
        url: '/api/agent/classifyList',
        method: 'get'
    })
}

// 获取品创产品
export function getBrandProductApi(params) {
    return request({
        url: '/api/agent/productList',
        method: 'get',
        params
    })
}

// 领取赠送认领商品名额
export function giveGoodApi() {
    return request({
        url: '/api/agent/claimProductQuota',
        method: 'get'
    })
}

// 我的品创信息
export function getUserInfoApi() {
    return request({
        url: '/api/agent/memberProductInfo',
        method: 'get'
    })
}
// 认领商品
export function claimProductApi(data) {
    return request({
        url: '/api/agent/claimProduct',
        method: 'post',
        data
    })
}









