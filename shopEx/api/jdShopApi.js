import request from "@/utils/request";  
// 获取分类数据
export function categoryApi(params) {
  return request({
    url: `/api/jd/categories`,
    method: 'get',
    params
  })
}

/**
 * 加载京东商品数据
*@param {String} app_key		是	应用密钥
*@param {String} category_1_id	否	一级分类ID	670
*@param {String} category_2_id	否	二级分类ID	677
*@param {String} category_3_id	否	三级分类ID	682
*@param {String} keyword	否	关键词搜索(商品名称或SKU)	散热器
*@param {Number} min_price	否	最低价格	100
*@param {Number} max_price	否	最高价格	1000
*@param {Boolean} has_stock	否	是否只显示有库存商品	true
*@param {String} sort_by	否	排序字段(price/stock/updated_at)	price
*@param {String} sort_order	否	排序方式(asc/desc)	desc
*@param {Integer} page	否	页码(默认1)	1
*@param {Integer} page_size	否	每页数量(默认20,最大100)	20
*/
export function goodsListApi(params) {
    return request({
        url: '/api/jd/products',
        method: 'get',
        params
    })
}

/**
 * @description:单个商品详情
 * @param {string} skuId 商品skuId
*/
export function goodsDetailApi(skuId) {
    return request({
        url: `/api/jd/products/${skuId}/detail`,
        method: 'get'
    })
}

/**
 * @description:获取商品库存
 * @param {string} skuId 商品skuId  
 * @param {object} data 请求参数
*/
export function goodsStockApi(skuId,data) {
    return request({
        url: `/api/jd/stock/${skuId}`,
        method: 'post',
        data
    })
}
/**
 * @description:商品规格选择器查询
 * @param {string} skuId 商品skuId
 * 
*/
export function goodsSpecsApi(skuId) {
    return request({
        url: `/api/jd/products/${skuId}/specs`,
        method: 'get'
    })
}

/**
 * skuId价格查询
 * @param {string} skuId 商品skuId
*/
export function goodsPriceApi(skuId) {
    return request({
        url: `/api/jd/products/${skuId}/price`,
        method: 'get'
    })
}
/**
 * @description: 经纬度转四级地址
*/
export function convertLatLngApi(data) {
    return request({
        url: `/api/jd/address/convert-latlng`,
        method: 'post',
        data
    })
} 
// 配送时效
/**
 *sku_id	String	是	-	商品SKU ID
  sku_num	Integer	否	1	购买数量
  province_id	String	是	-	省份ID（如：1=北京）
  city_id	String	是	-	城市ID（如：72=北京市）
  county_id	String	是	-	区县ID（如：2799=朝阳区）
  town_id	String	否	"0"	乡镇ID
  use_cache	Boolean	否	true	是否使用缓存（缓存30分钟）
*/
export function deliveryTimeApi(data){
    return request({
        url: `/api/jd/delivery/promise`,
        method: 'post',
        data
    })
}
/**
 * @description:获取地址列表
 * @param {string} user_id 用户ID
  */
export function addressListApi(user_id) {
  console.log(user_id,'user_id');
  
    return request({
        url: `/api/jd/user-addresses`,
        method: 'get',
        params:{
          user_id: user_id
        }
    })
}
/**
 *  @description:创建收货地址
 * @param {object} data 地址信息
 * @param {number} user_id	是	用户ID
 * @param {string} receiver_name	是	收货人姓名（最长50字符）
 * @param {string} receiver_mobile	是	收货人手机号（1开头的11位数字）
 * @param {string} receiver_phone	否	收货人固定电话
 * @param {string} receiver_email	否	收货人邮箱
 * @param {string} province_id	是	省份ID（京东地区ID）
 * @param {string} province_name	是	省份名称
 * @param {string} city_id	是	城市ID（京东地区ID）
 * @param {string} city_name	是	城市名称
 * @param {string} county_id	是	区县ID（京东地区ID）
 * @param {string} county_name  是	区县名称
 * @param {string} town_id	否	乡镇ID（京东地区ID，可选）
 * @param {string} town_name	否	乡镇名称
 * @param {string} detail_address	是	详细地址（街道、门牌号等）
 * @param {string} zip_code	否	邮政编码
 * @param {integer} is_default	否	是否默认地址 0/1（默认0）
 * @param {integer} is_logistics_default	否	是否物流默认地址 0/1（默认0）
 * @param {string} address_tag	否	地址标签（home/company/school等）
 * @param {decimal} latitude	否	纬度（-90到90）
 * @param {decimal} longitude	否	经度（-180到180）
 * @return {Promise}
 */ 
export function createAddressApi(data) {
    return request({
        url: `/api/jd/user-addresses/create`,
        method: 'post',
        data
    })
}

/**
 * @description:更新收货地址
 * @param {object} data 地址信息
*/
export function updateAddressApi(id, data) {
    return request({
        url: `/api/jd/user-addresses/${id}/update`,
        method: 'post',
        data
    })
}
/** @description:删除收货地址
 * @param {string} id 地址ID
*/
export function deleteAddressApi(id) {
    return request({
        url: `/api/jd/user-addresses/${id}/delete`,
        method: 'post',
    })
}
/** @description: 设置默认地址
 *  @param {string} id 地址ID
*/
export function setDefaultAddressApi(id) {
    return request({
        url: `/api/jd/user-addresses/${id}/set-default`,
        method: 'post',
    })
}

/**
 * @description: 获取省市区数据
 * @param area_level	Integer	否	1	地区级别：1=省，2=市，3=区县，4=乡镇
 * @param jd_area_id	String	否	-	父级地区ID。不传则查询顶级（省级）
 */
export function areaListApi(params) {
    return request({
        url: `/api/jd/getArea`,
        method: 'get',
        params
    })
}

/**创建订单
@param {object} data 订单信息
@param {string} user_id	是	用户ID
@param {integer} order_source	是	订单来源：1=PC，2=WAP，3=APP，4=微信，5=支付宝
@param {string} third_order_id	否	第三方订单号（不传则自动生成）
@param {integer} submit_state_type	否	是否预占库存：0=预占库存(需调用确认订单接口), 1=不预占库存直接生产（默认1）
@param {string} remark	否	订单备注（少于100字）
@param {array} sku_list	Array	是	商品列表
@param {object} sku_list[].skuId	String	是	商品SKU ID  
@param {integer} sku_list[].quantity	Integer	是	购买数量
@param {object} consignee_info	Object	是	收货人信息
@param {string} consignee_info.name	String	是	收货人姓名
@param {string} consignee_info.mobile	String	是	收货人手机号
@param {integer} consignee_info.provinceId	Integer	是	省份ID（京东地区ID）
@param {integer} consignee_info.cityId	Integer	是	城市ID（京东地区ID）
@param {integer} consignee_info.countyId	Integer	是	区县ID（京东地区ID）
@param {integer} consignee_info.townId	Integer	否	乡镇ID（京东地区ID）
@param {string} consignee_info.address	String	是	详细地址
@param {object} payment_info	Object	是	支付信息
@param {integer} payment_info.paymentType	Integer	是	支付方式：1=货到付款, 3=公司转账, 4=在线支付（推荐）, 5=邮局汇款
@param {object} delivery_info	Object	否	配送信息（可选）
*/

export function createOrderApi(data) {
    return request({  
        url: `/api/jd/orders/create`,
        method: 'post',
        data
    })
}

/**
 * @description: 获取组件
 * /api/jd/components/get-url
 * component_type	string	是	组件类型：afterSales, invoice, customerService, logistics, comment
 *  ext	object	否	扩展参数，如 {"orderId": "123456"}
 *  use_cache	boolean	否	是否使用缓存（默认true，缓存24小时）
*/
export function getComponentApi(data) {
    return request({
        url: `/api/jd/components/comment`,  
        method: 'post',
        data
    })
}
/* 获取物流组件 */
export function getLogisticsComponentApi(data) {
    return request({
        url: `/api/jd/components/logistics`,
        method: 'post',
        data
    })
}
/* 查询运费api/jd/orders/freight */
export function getFreightApi(data) {
   return request({
       url: `/api/jd/orders/freight`,  
       method: 'post',
       data
   })
}

/* 确认收货/api/jd/orders/confirm-receive */
export function confirmReceiveApi(data) {
   return request({
       url: `/api/jd/orders/confirm-receive`,  
       method: 'post',
       data
   })
}
/**
 * @description: 地址转为四级地址
*/
export function convertApi(data) {
    return request({
        url: `/api/jd/address/convert`,
        method: 'post',
        data
    })
} 

/* 查询物流信息/api/jd/orders/logistics */
export function getOrderLogisticsApi(data) {
   return request({
       url: `/api/jd/orders/logistics`,  
       method: 'post',
       data
   })
}