

// 下单类型
export const orderType = [
    {
        label: '订单',
        value: 1,
    },
    {
        label: '直推商务',
        value: 2,
    },
    {
        label: '邀请会员',
        value: 3,
    },
	{
	    label: '任务',
	    value: 4,
	},
]
export const rewardType = [
    {
        label: '佣金',
        value: 1,
    },
    {
        label: '积分',
        value: 2,
    },
    {
        label: '健康金',
        value: 3,
    },
]
var app = getApp();
/**
 * 获取部门列表
 * @param {object} params - 查询参数
 * @returns {Promise<array>} 部门列表数据
 */
export async function getDepartList(params = {}) {
  return new Promise((resolve, reject) => {
        app.post('/api/agent/business/departList', params, function (res) {
            // 处理返回的数据
            if (res.code === 1 || res.code === 200) {
                resolve(res.data);
            } else {
                reject(new Error(res.message || '获取部门列表失败'));
            }
        });
    });
}

/**
 * 获取岗位列表
 * @param {object} params - 查询参数
 * @returns {Promise<array>} 岗位列表数据
 */
export function getLevelList(params = {}) {
    return new Promise((resolve, reject) => {
        app.get('/api/agent/business/levelList', params, function (res) {
            console.log('获取岗位列表:', res);
            
            // 处理返回的数据
            if (res.code === 1 || res.code === 200) {
                resolve(res.data);
            } else {
                reject(new Error(res.message || '获取岗位列表失败'));
            }
        });
    });
}

/**
 * 获取代理列表
 * @param {object} params - 查询参数
 * @param {number} params.type - 类型，1查询合伙人，2查询市代理
 * @param {string} params.province_code - 省code type=2必填
 * @param {string} params.city_code - 市code type=2必填
 * @returns {Promise<array>} 代理列表数据
 */
export function getAgentList(params = {}) {
    return new Promise((resolve, reject) => {
        app.post('/api/agent/agentList', params, function (res) {
            // 处理返回的数据
            if (res.code === 1 || res.code === 200) {
                resolve(res.data);
            } else {
                reject(new Error(res.message || '获取代理列表失败'));
            }
        });
    });
}

/**
 * 获取我的信息
 * @returns {Promise<object>} 我的信息数据
 */

export function getMyInfo() {
    return new Promise((resolve, reject) => {
        app.get('/api/agent/my', { session_id: app.globalData.session_id, aid: 1}, function (res) {
            // 处理返回的数据
            if (res.code === 1 || res.code === 200) {
                resolve(res.data);
            } else {
                reject(res);
            }
        });
    });
}


/**
 * 获取业绩统计
 * @param {object} params - 查询参数
 * @returns {Promise<object>} 业绩统计数据
 */
export function getPerformanceStats(params = {}) {
    return new Promise((resolve, reject) => {
        app.post('/api/agent/business/myPerformance', params, function (res) {
                console.log(res, 'myPerformance');
                if(res.code == 200) {
                   resolve(res.data)
                } else {
                    reject(new Error(res.message || '获取业绩统计失败'));
                }
            });
    });
}

/**
 * 获取排行榜
 * @param {object} params - 查询参数
 * @returns {Promise<object>} 排行榜数据
 */
export function getRankingApi(params = {}) {
    return new Promise((resolve, reject) => {
        app.post('/api/agent/business/ranking', params, function (res) {
            // 处理返回的数据
            if (res.code == 1 || res.code == 200) {
                resolve(res.data);
            } else {
                console.log(res, 'ranking');
                
                reject(new Error(res.message || '获取排行榜失败'));
            }
        });
    });
}

/**
 * 获取商务列表
 * @param {object} params - 查询参数
 * @param {number} params.audit_status - 审核状态，0待审核，1全部
 * @returns {Promise<array>} 商务列表数据
 */

export function getBusinessListApi(params = {}) {
    return new Promise((resolve, reject) => {
        app.post('/api/agent/business/myBusinessList', params, function (res) {
            // 处理返回的数据
            if (res.code === 1 || res.code === 200) {
                resolve(res.data);
            } else {
                reject(new Error(res.message || '获取商务列表失败'));
            }
        });
    });
}

//辖区商务/api/agent/myBusinessList
export function getMyBusinessListApi(params = {}) {
    return new Promise((resolve, reject) => {
        app.post('/api/agent/myBusinessList', params, function (res) {
            // 处理返回的数据
            if (res.code === 1 || res.code === 200) {
                resolve(res.data);
            } else {
                reject(new Error(res.message || '获取商务列表失败'));
            }
        });
    });
}
/**
 * 获取区域代理信息
 * @param {object} params - 查询参数
 * @returns {Promise<object>} 区域代理信息数据
 */
export function getAreaAgentInfo(params = {}) {
    return new Promise((resolve, reject) => {
         app.post('/api/agent/agentConsumption',params,function(res){
                if(res.code == 200) {
                    resolve(res.data)
                } else {
                    reject(new Error(res.message || '获取区域代理信息失败'));
                }
            })
    });
}
