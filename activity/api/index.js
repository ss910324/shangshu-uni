import request from '@/utils/request'

// 获取会员关系
export function getSubMemberApi(params) {
  return request({
    url: '/api/member/getSubMember',
    method: 'get',
    params
  })
}


// 佣金明细
export function commissionLogApi(params) {
    return request({
        url: '/api/member/commissionLogList',
        method: 'get',
        params
    })
}