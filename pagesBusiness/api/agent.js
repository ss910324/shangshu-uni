import request from "@/utils/request";  
import { config } from '@/config.js';
// 合伙人列表
export function agentList(params) {
	return request({
		url: '/api/agent/agentList',
		method: 'post',
		params
	})
}

// 合伙人提交/修改
export function agentSave(data) {
	return request({
		url: '/api/agent/agentSave',
		method: 'post',
		data
	})
}

// 获取社会消费总额
export function agentConsumption(params) {
	return request({
		url: '/api/agent/agentConsumption',
		method: 'post',
		params
	})
}

// 升级为区域代理
export function applyAgent(data) {
	return request({
		url: '/api/agent/applyAgent',
		method: 'post',
		data
	})
}

// 商务审核
export function businessAudit(data) {
	return request({
		url: '/api/agent/businessAudit',
		method: 'post',
		data
	})
}

// 代理下的商务列表
export function myBusinessList(params) {
	return request({
		url: '/api/agent/myBusinessList',
		method: 'post',
		params
	})
}

// 代理首页
export function agentIndex(params) {
	return request({
		url: '/api/agent/index',
		method: 'post',
		params
	})
}

// 代理首页 pv
export function agentIndexPv(params) {
	return request({
		url: '/api/agent/indexPv',
		method: 'post',
		params
	})
}

// 合伙人删除
export function agentDel(data) {
	return request({
		url: '/api/agent/agentDel',
		method: 'post',
		data
	})
}

// 代理业绩列表
export function performanceList(params) {
	return request({
		url: '/api/agent/performanceList',
		method: 'post',
		params
	})
}

// 我的直推商务
export function myReferrerBusiness(params) {
	return request({
		url: '/api/agent/myReferrerBusiness',
		method: 'post',
		params
	})
}

// 首页统计
export function myStatistics(params) {
	return request({
		url: '/api/agent/myStatistics',
		method: 'get',
		params
	})
}

// 我的业绩明细
export function myPerformanceList(params) {
	return request({
		url: '/api/agent/myPerformanceList',
		method: 'post',
		params
	})
}
// 我的会员列表
export function myInvitation(params) {
	return request({
		url: '/api/agent/myInvitation',
		method: 'post',
		params
	})
}
export default {
	agentList,
	agentSave,
	agentConsumption,
	applyAgent,
	businessAudit,
	myBusinessList,
	agentIndex,
	agentIndexPv,
	agentDel,
	performanceList,
	myReferrerBusiness,
	myStatistics,
	myPerformanceList
}