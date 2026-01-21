import request from "@/utils/request";  
import { config } from '@/config.js';

// 门店/商务相关接口封装

/**
 * 门店认领
 * @param {Object} data
 */
export function businessClaim(data) {
	return request({
		url: '/api/agent/business/businessClaim',
		method: 'post',
		data
	})
}
/**
 * 任务认领
 * @param {Object} data
 */
export function taskClaim(params) {
	return request({
		url: '/api/agent/completeBusinessTask',
		method: 'get',
		params
	})
}
/**
 * 待认领门店列表
 * @param {Object} params
 */
export function storeList(data) {
	return request({
		url: '/api/agent/business/storeList',
		method: 'post',
		data
	})
}
/**
 * 我的认领门店列表
 * @param {Object} params
 */
export function myClaimStoreApi(data) {
	return request({
		url: '/api/agent/business/myClaimStoreList',
		method: 'post',
		data
	})
}
/**
 * 门店详情-订单列表接口
 * @param {Object} data
    "store_type": 1,
    "store_code":"",
    "page":1,
    "limit":10,
    "start_time":"",
    "end_time":""
 */
export function storeOrderDetailList(data) {
	return request({
		url: '/api/agent/business/storeOrderList',
		method: 'post',
		data
	})
}
/**
 * 门店详情-订单统计接口
 * @param {Object} params
	"store_type": 1,
 */
export function storeOrderDetailCount(params) {
	return request({
		url: '/api/agent/business/myStoreInfo',
		method: 'get',
		params
	})
}
/**
 * 待认领门店统计
 */
export function claimStoreCount(params) {
	return request({
		url: '/api/agent/business/waitStoreCount',
		method: 'get',
		params
	})
}
/**
 * 我的领门店统计接口
 */
export function myClaimStoreCount(params) {
	return request({
		url: '/api/agent/business/myClaimStoreCount',
		method: 'get',
		params
	})
}
/**
 * 商务保存
 * @param {Object} data
 */
export function businessSave(data) {
	return request({
		url: '/api/agent/business/businessSave',
		method: 'post',
		data
	})
}

/**
 * 部门列表
 * @param {Object} params
 */
export function departList(params) {
	return request({
		url: '/api/agent/business/departList',
		method: 'post',
		params
	})
}

/**
 * 级别列表
 * @param {Object} params
 */
export function levelList(params) {
	return request({
		url: '/api/agent/business/levelList',
		method: 'post',
		params
	})
}

/**
 * 我的/团队业绩
 * @param {Object} params
 */
export function myPerformance(params) {
	return request({
		url: '/api/agent/business/myPerformance',
		method: 'post',
		params
	})
}

/**
 * 业绩列表（明细）
 * @param {Object} params
 */
export function performanceList(params) {
	return request({
		url: '/api/agent/business/performanceList',
		method: 'post',
		params
	})
}

/**
 * 排行榜
 * @param {Object} params
 */
export function ranking(params) {
	return request({
		url: '/api/agent/business/ranking',
		method: 'post',
		params
	})
}

/**
 * 我的商务列表
 * @param {Object} params
 */
export function myBusinessList(data) {
	return request({
		url: '/api/agent/business/myBusinessList',
		method: 'post',
		data
	})
}

/**
 * 本月推荐商务统计（注：接口名可能为 currentNonthBus）
 * @param {Object} params
 */
export function currentMonthBus(params) {
	return request({
		url: '/api/agent/business/currentNonthBus',
		method: 'get',
		params
	})
}

/**
 * 我的业绩明细
 * @param {Object} params
 */
export function myPerformanceList(data) {
	return request({
		url: '/api/agent/business/myPerformanceList',
		method: 'post',
		data
	})
}

/**
 * 个人信息接口
 * @param {Object} params
 */
export function myInfo(params) {
	return request({
		url: '/api/agent/my',
		method: 'get',
		params
	})
}

/**
 * 获取二维码
 * @param {String} type  //1会员，2商务，3代理\
 * @param {String} scene  //携带参数
 * @param {String} page  //跳转页面
 */
export function getQrcode(data) {
	return request({
		url: '/api/member/generateQrcode',
		method: 'post',
		data
	})
}

export default {
	businessClaim,
	storeList,
	businessSave,
	departList,
	levelList,
	myPerformance,
	performanceList,
	ranking,
	myBusinessList,
	currentMonthBus,
	myPerformanceList,
	myInfo
}
