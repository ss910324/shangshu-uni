import request from "@/utils/request";

// AI消费信息
export function getSubsidyInfoApi(params) {
    return request({
        url: '/api/subsidy/memberSubsidy',
        method: 'get',
        params
    })
}


// AI消费记录
export function getExpenseRecordApi(params) {
    return request({
        url: '/api/subsidy/subsidyList',
        method: 'get',
        params
    })
}
// AI消费记录明细
export function getExpenseApi(params) {
    return request({
        url: '/api/subsidy/subsidyDetailList',
        method: 'get',
        params
    })
}


// 一键领取
export function getCoinApi(params) {
    return request({
        url: '/api/subsidy/receiveSubsidy',
        method: 'get',
        params
    })
}
