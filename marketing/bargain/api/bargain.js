import request from "@/utils/request";
// 获取用户信息
export function getUserDetailInfoApi() {
    return request({
        url: '/api/member/my',
        method: 'get'
    })
}
// 获取邀请人信息
export function getInvitedUserInfoApi(params) {
    return request({
        url: '/api/coupon/invitedMemberInfo',
        method: 'get',
        params
    })
}
// 未砍价优惠券列表
export function getAvailableListApi(params) {
    return request({
        url: '/api/coupon/availableList',
        method: 'get',
        params
    })
}

// 正在砍价优惠券列表
export function getProgressListApi(params) {
    return request({
        url: '/api/coupon/invite/myProgressList',
        method: 'get',
        params
    })
}


// 优惠券砍价初始化
export function getCouponInitApi(data) {
    return request({
        url: '/api/coupon/invite/init',
        method: 'post',
        data
    })
}


// 优惠券砍价详情
export function getCouponDetailApi(params) {
    return request({
        url: '/api/coupon/detail',
        method: 'get',
        params
    })
}


// 优惠券邀请好友砍价记录
export function getCouponFriendRecordApi(params) {
    return request({
        url: '/api/coupon/invite/myRecordList',
        method: 'get',
        params
    })
}


// 优惠券砍一刀
export function getCouponHelpApi(data) {
    return request({
        url: '/api/coupon/invite/invite',
        method: 'post',
        data
    })
}
