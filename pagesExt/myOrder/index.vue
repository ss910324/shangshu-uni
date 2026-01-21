<template>
	<view class="container">

		<view class="switch_tab flex">
			<view class="tab_item flex" v-for="(item,index) in tabList" :key="index" :class="act == index?'act_tab':''"
				@click="onSwitchtab(index)">{{item}}</view>
		</view>
		<!-- 订单列表 -->
		<scroll-view :style="'margin-top:'+headHeigth+'px;height:calc(100vh - '+(headHeigth)+'px);'" scroll-y="true"
			class="scroll-Y" @scrolltolower="onReachScollBottom">

			<view class="order_list">
				<view class="order_list_item" v-for="(item,index) in orderList" :key="index" @click="goDetail(item)">
					<view class="item_line1 flex">
						<view class="line1_left flex">
							<image :src="pre_url + (orderIconMap[item.org_table])" mode=""></image>
							<view class="flex text_1">
								<view v-if="item.org_table == 'phone_order'">话费充值</view>
								<view v-else-if="item.org_table == 'flight_order'" class="flex">
									<text>{{item.create_data_json.flights[0].from_city_name}}</text>
									<text> —— </text>
									<text>{{item.create_data_json.flights[0].to_city_name}}</text>
								</view>
								<view v-else-if="item.org_table == 'train_order'" class="flex">
									<text>{{item.org_table_info.train_code}}</text>
									<text>{{item.org_table_info.from_station}}</text>
									<text> —— </text>
									<text>{{item.org_table_info.to_station}}</text>
								</view>
								<view v-else-if="item.org_table == 'hotel_order'">
									{{item.org_table_info.shop_name}}
								</view>
								<view v-else-if="item.org_table == 'shop_movie_order'">
									{{item.org_table_info.cinema_name}}
								</view>
								<view v-else-if="item.org_table == 'food_order'">
									{{item.org_table_info.shop_name}}
								</view>

								<view v-else>{{item.order_number}}</view>
							</view>
						</view>
						<view class="line1_right">
							<text class="text-orange">
								{{ formatStatus2(item.order_status)}}
							</text>
						</view>
					</view>
					<view class="order_box flex">

						<!-- 火车票-->
						<template v-if="item.org_table == 'train_order'">
							<view class="order_goods_info no-img-info">
								<view class="flex info_box info_line1">
									<text>订单号：{{item.org_table_info.order_no}}</text>
								</view>

								<view class="flex info_box info_line2">
									<text class="flex">{{item.org_table_info.from_datetime}}</text>
								</view>
								<view class="flex info_box">
									<!-- <text class="flex">总张数：{{item.passenger_names.length}}张</text>
									<text class="flex" v-for="(ite,idx) in item.passenger_names"
										:key="idx">{{ite}}</text> -->
									<text class="price_num">¥{{item.real_pay_money}}</text>
								</view>

							</view>
						</template>
						<!-- 飞机 -->
						<template v-else-if="item.org_table == 'flight_order'">
							<view class="order_goods_info no-img-info">
								<view class="flex info_box info_line">
									<text>{{ formatFlightTime(item.create_data_json.flights[0].from_date_time) }}</text>
									<text class="mx-2">至</text>
									<text>{{
										  isCrossDay(item.create_data_json.flights[0].from_date_time, item.create_data_json.flights[0].to_date_time) 
										    ? formatFlightTime(item.create_data_json.flights[0].to_date_time) 
										    : formatFlightTime(item.create_data_json.flights[0].to_date_time, false) 
										}}</text>
								</view>
								<view class="flex info_box info_line3">
									<text>{{ item.create_data_json.flights[0].flight_no }}</text>
									<text class="mx-2">{{item.create_data_json.flights[0].airline_company}}</text>
									<text>|</text>
									<text>{{item.create_data_json.flights[0].from_airport_name}}</text>
								</view>
								<view class="goods_price2 flex justify-end">
									<text class="price_num2">¥{{item.real_pay_money}}</text>
								</view>
							</view>
						</template>
						<!-- 话费 -->
						<template v-else-if="item.org_table == 'phone_order'">
							<view class="flex2">
								<!-- 左侧图片 -->
								<image :src="pre_url + '/upload/userInfo/order/recharge.png'" class="order_goods_img">
								</image>
								<!-- 右侧信息 -->
								<view class="order_goods_info flex-1">
									<view class="goods_title">{{item.phone}}</view>
									<view class="goods_spec">{{item.pay_time || item.created_at}}</view>
									<view class="goods_price flex justify-end">
										<text class="price_num">¥{{item.real_pay_money}}</text>
									</view>
								</view>
							</view>

						</template>


						<!-- 加油 -->
						<template v-else-if="item.org_table == 'oil_order'">
							<view class="flex2 order_goods_info">
								<!-- 左侧图片 -->
								<image :src="pre_url + '/upload/userInfo/order/jiayouzhan.png'" class="order_goods_img">
								</image>
								<!-- 右侧信息 -->
								<view class=" flex-1">
									<view class="goods_title">{{item.phone}}</view>
									<view class="goods_spec">{{item.pay_time||''}}</view>
									<view class="goods_price flex justify-end">
										<text class="price_num">¥{{item.real_pay_money}}</text>
									</view>
								</view>
							</view>

						</template>
						<!-- 酒店 -->
						<template v-else-if="item.org_table == 'hotel_order'">
							<view style="width: 100%;" class="order_goods_info">
								<view class="flex box">
									<!-- 左侧图片 -->
									<image v-if="item.thtee_free_text.three_base" :src="item.thtee_free_text.three_base.images" class="order_goods_img">
									</image>
									<!-- 右侧信息 -->
									<view class="order_goods_info flex-1">
										<view class="goods_title">{{item.thtee_free_text.three_base.room_name}}</view>
										<view class="goods_spec">
											<text>入离店日期</text>
											<text>{{item.org_table_info.check_in_date}}</text>
											<text>-</text>
											<text>{{item.org_table_info.check_out_date}}</text>
										</view>
										<view class="goods_price flex justify-end">
											<text class="price_num">¥{{item.real_pay_money}}</text>
											<text class="num">x1</text>
										</view>
									</view>
								</view>
							</view>


						</template>
						<!-- 电影 -->
						<template v-else-if="item.org_table == 'shop_movie_order'">
							<view style="width: 100%;" class="order_goods_info">
								<view class="flex box">
									<!-- 左侧图片 -->
									<image :src="item.org_table_info.posterUrl" class="order_goods_img">
									</image>
									<!-- 右侧信息 -->
									<view class="order_goods_info flex-1">
										<view class="goods_title">{{item.org_table_info.movieName}}</view>
										<view class="goods_spec">
											<text>场次</text>
											<text>{{item.create_data_json.sessionBeginTime}}</text>

										</view>
										<view class="goods_price flex justify-end">
											<text class="price_num">¥{{item.real_pay_money}}</text>
											<text class="num">x1</text>
										</view>
									</view>
								</view>
							</view>


						</template>
						<!-- 联盟 -->
						<template v-else-if="item.org_table == 'shop_order'">
							<view style="width: 100%;" class="order_goods_info">
								<view class="flex box">
									<!-- 左侧图片 -->
									<image :src="imgUrl + '/upload/userInfo/order/lmsj.png'" class="order_goods_img">
									</image>
									<!-- <image :src="item.org_table_info.posterUrl
									     ? `${imgUrl}/upload/hotel/hotel-default.png`
									     : (item.org_table_info.posterUrl || `${imgUrl}/upload/hotel/hotel-default.png`)" @error="handleImgError"
										class="order_goods_img" mode="aspectFill"></image> -->
									<!-- 右侧信息 -->
									<view class="order_goods_info flex-1">
										<view class="goods_title">{{item.org_table_info.title}}</view>
										<view class="goods_spec">

										</view>
										<view class="goods_price flex justify-end">
											<text class="price_num">¥{{item.real_pay_money}}</text>
											<text class="num">x1</text>
										</view>
									</view>
								</view>
							</view>


						</template>
						<!-- 京东 -->
						<template v-else-if="item.org_table == 'jd_order'">
							<view v-for="(item2,index2) in item.org_table_info.order_items_json" style="width: 100%;">
								<view class="flex box">
									<!-- 左侧图片 -->
									<image :src="item2.product_image" class="order_goods_img">
									</image>
									<!-- 右侧信息 -->
									<view class="order_goods_info flex-1">
										<text class="goods_title">{{item2.sku_name}}</text>
										<view class="goods_price flex justify-end">
											<text class="price_num">¥{{item.real_pay_money}}</text>
											<text class="num">x{{item2.quantity}}</text>
										</view>
									</view>
								</view>
							</view>

						</template>
						<!-- 扫码 -->
						<template v-else-if="item.org_table == 'maidan_order'">
							<view style="width: 100%;">
								<view class="flex box">
									<!-- 左侧图片 -->
									<image :src="imgUrl + '/upload/userInfo/order/maidan.png'" class="order_goods_img">
									</image>
									<!-- 右侧信息 {{item.productName}}-->
									<view class="order_goods_info flex-1">
										<text class="goods_title">扫码买单</text>
										<text class="goods_title">{{item.created_at}}</text>
										<view class="goods_price flex justify-end">
											<text class="price_num">¥{{item.real_pay_money}}</text>

										</view>
									</view>
								</view>
							</view>

						</template>
						<!-- 美团 -->

						<template v-else-if="item.org_table == 'meituan_order'">
							<view class="order_goods_info no-img-info">
								<view class="flex info_box info_line1">
									{{item.org_table_info.goods_name}}
								</view>

								<view class="flex info_box flex info_box info_line2">
									{{item.created_at}}
								</view>
								<view class="price_num flex info_box flex info_box">
									¥{{item.real_pay_money}}
								</view>
							</view>


						</template>
						<!-- 其他 -->
						<template v-else>
							<view v-for="(item2,index2) in item.productsList" style="width: 100%;">
								<view class="flex box">
									<image :src="item2.imageUrl" class="order_goods_img">
									</image>
									<view class="order_goods_info flex-1">
										<text class="goods_title">{{item2.productName}}</text>
										<view class="goods_price flex justify-end">
											<text class="price_num">¥{{item2.selPrice}}</text>
											<text class="num">x{{item2.quantity}}</text>
										</view>
									</view>
								</view>
							</view>

						</template>
						<!-- 补贴 -->
						<view class="subsidy_wrap" v-if="item.score && item.score.length != 0">
							<view class="subsidy_box flex">
								<!-- 待补贴金额：有subsidy_amount字段则显示 -->
								<view>
									<text class="subsidy_text">待补贴：</text>
									<text class="subsidy_value">¥{{item.score.send_all}}</text>
								</view>
								<!-- 已补贴金额：有already_subsidized_money字段则显示 -->
								<view class="flex">
									<view class="flex">
										<text class="subsidy_text">已补贴：</text>
										<text class="subsidy_value">¥{{item.score.order_price}}</text>
									</view>
									<!-- 明细入口： 已补贴金额显示 -->
									<view class="subsidy_detail flex">
										<text class="detail_text" @click.stop="viewSubsidyDetail(item.id)">明细</text>
										<uni-icons type="right" size="12" color="#E61C2C"></uni-icons>
									</view>
								</view>




							</view>
						</view>
						<!-- 底部按钮 -->
						<view class="footer_btn flex" v-if="item.order_status != 0">
							<view class="item_btn" v-if="item.green_points">绿色积分：{{item.green_points}}</view>
							<!-- <view class="">

							</view> -->
							<view class="item_btn flex">
								<text class="flex btn_txt_1"
									v-if="item.order_status == 0 && (item.org_table != 'phone_order' && item.org_table != 'meituan_order')"
									@click.stop="closeOrder(item)">取消订单</text>
								<text class="flex btn_txt_2" v-if="item.order_status == 0 && (item.org_table != 'phone_order' && item.org_table != 'meituan_order')"
									@click.stop="handlePay(item)">去支付</text>

							</view>
						</view>

					</view>
				</view>


			</view>
		</scroll-view>

	</view>
</template>
<script>
	import {
		baseURL
	} from '@/common/comUrl.js'
	const app = getApp()
	export default {
		data() {
			return {
				imgUrl: baseURL,
				pre_url: baseURL,
				// pre_url: app.globalData.pre_url,
				headHeigth: '',
				act: 0, //默认选中的tab
				orderIconMap: {
					jd_order: '/upload/userInfo/order/icon1.png', //京东  shop_order
					food_order: '/upload/userInfo/order/icon10.png', //大牌
					phone_order: '/upload/userInfo/order/icon3.png', //话费
					maidan_order: '/upload/userInfo/order/icon9.png', //扫码买单
					shop_order: '/upload/userInfo/order/icon8.png', //联盟商家
					train_order: '/upload/userInfo/order/icon7.png', //火车票
					hotel_order: '/upload/userInfo/order/icon4.png', //酒店
					flight_order: '/upload/userInfo/order/icon6.png', //机票
					shop_order: '/upload/userInfo/order/icon8.png',
					shop_movie_order: '/upload/userInfo/order/icon5.png',
					oil_order: '/upload/userInfo/order/icon2.png',
					meituan_order: '/upload/userInfo/order/icon11.png',
				},
				orderList: [],
				tabList: ['全部', '待付款', '待收货/待使用', '已完成', '退款/售后', '已取消'],
				page: 1,
				limit: 10,
				total: 0,
				last_page: 0
			}
		},
		onReady() {
			uni.createSelectorQuery().select('.switch_tab').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
		},
		onLoad(options) {
			if (options.id) {
				this.act = Number(options.id)
			} else {
				this.act = 0
			}
		},
		onShow() {
			this.page = 1,
			this.limit = 10,
			this.total = 0,
			this.last_page = 0
			this.orderList = []
			this.getOrderList()
		},

		methods: {
			handleImgError(e) {
				// 关键：通过事件对象 e.target 切换图片源为默认图
				// 注意：路径需确保能在小程序中访问（如网络路径、static 目录下的本地路径）
				e.target.src = `${this.imgUrl}/upload/hotel/hotel-default.png`;

				// 可选：防止重复触发 error 事件（若默认图也加载失败）
				e.target.onerror = null;
			},
			// 详情
			goDetail(item) {
				// console.log(item);
				
				// return
				if (item.org_table == 'jd_order') {
					uni.navigateTo({
						url: `/shopEx/jdShop/order/orderDetail?order_no=${item.org_table_info.order_no}`
					});
				} else if (item.org_table == 'food_order') {
					uni.navigateTo({
						url: `/shopEx/ordering/orderDetails/orderDetails?order_id=${item.org_table_info.id}`
					});
				} else if (item.org_table == 'phone_order') {
					uni.navigateTo({
						url: `/recharge/detail/detail?id=${item.org_table_info.id}`
					});
				} else if (item.org_table == 'shop_movie_order') {
					uni.navigateTo({
						url: `/shopEx/cinema/orderDetails/orderDetails?order_id=${item.org_table_info.id}`
					});
				} else if (item.org_table == 'oil_order') {
					// uni.navigateTo({
					// 	url: `/shopEx/ordering/orderDetails/orderDetails?order_id=${item.org_table_info.id}`
					// });
				} else if (item.org_table == 'flight_order') {
					uni.navigateTo({
						url: '/shopEx/internationalairticket/order-detail/index?id=' + item.org_table_info.id +
							'&status=' + item.org_table_info.status
					})
				} else if (item.org_table == 'hotel_order') {
					uni.navigateTo({
						url: `/shopEx/hotel/order/orderDetail?orderId=${item.org_table_info.id}`
					})
				} else if (item.org_table == 'train_order') {
					uni.navigateTo({
						url: `/shopEx/trainTicket/order/orderDetails?orderDetail=${JSON.stringify(item.org_table_info)}`
					})
				}
			},
			// 去支付
			handlePay(item) {
				if (item.org_table == 'jd_order') {
					uni.navigateTo({
						url: `/shopEx/jdShop/order/orderDetail?orderId=${item.org_table_info.id}`
					});
				} else if (item.org_table == 'shop_movie_order') {
					uni.navigateTo({
						url: `/shopEx/cinema/orderDetails/orderDetails?order_id=${item.org_table_info.id}`
					});
				} else if (item.org_table == 'food_order') {
					uni.navigateTo({
						url: `/shopEx/ordering/orderDetails/orderDetails?order_id=${item.org_table_info.id}`
					});
				} else if (item.org_table == 'hotel_order') {
					uni.navigateTo({
						url: `/shopEx/hotel/order/orderDetail?orderId=${item.org_table_info.id}`
					});
				} else if (item.org_table == 'train_order') {
					uni.navigateTo({
						url: '/shopEx/trainTicket/order/orderDetails?orderDetail=' + JSON.stringify(item
							.org_table_info)
					})
				} else if (item.org_table == 'flight_order') {
					uni.navigateTo({
						url: '/shopEx/internationalairticket/order-detail/index?id=' + item.org_table_info.id + '&status=' + item.org_table_info.status
					})
				}
			},
			onReachScollBottom() {
				this.page++
				if (this.page > this.last_page) {
					this.loadStatus = 'noMore'
				} else {

					this.getOrderList()
				}
			},
			// 1. 提取通用的 iOS 兼容日期解析函数
			parseTimeToDate(timeStr) {
				if (!timeStr) return null;

				let normalizedTime = timeStr.trim();

				// 处理纯数字格式（如 202310301430 → 2023-10-30T14:30）
				if (/^\d{10,14}$/.test(normalizedTime)) {
					const year = normalizedTime.slice(0, 4);
					const month = normalizedTime.slice(4, 6);
					const day = normalizedTime.slice(6, 8);
					const hour = normalizedTime.slice(8, 10);
					const minute = normalizedTime.slice(10, 12);
					normalizedTime = `${year}-${month}-${day}T${hour}:${minute}`;
				} else {
					// 处理带分隔符的格式（统一转为 T 分隔的 ISO 格式）
					normalizedTime = normalizedTime
						.replace(/[\/]/g, '-')
						.replace(/\s+/, 'T'); // 核心：将空格替换为 T，兼容 iOS
				}

				// 尝试解析日期
				let date = new Date(normalizedTime);

				// 二次兼容：解析失败则手动拆分构造
				if (isNaN(date.getTime())) {
					const parts = normalizedTime.split(/[-T:]/).filter(Boolean);
					if (parts.length >= 5) {
						date = new Date(
							parseInt(parts[0], 10),
							parseInt(parts[1], 10) - 1, // 月份-1（JS 月份从 0 开始）
							parseInt(parts[2], 10),
							parseInt(parts[3], 10) || 0,
							parseInt(parts[4], 10) || 0,
							parseInt(parts[5], 10) || 0
						);
					}
				}

				return isNaN(date.getTime()) ? null : date;
			},

			// 2. 优化 formatFlightTime，使用通用解析函数
			formatFlightTime(timeStr, isShowDate = true) {
				const date = this.parseTimeToDate(timeStr);
				if (!date) {
					console.error('无效的时间格式:', timeStr);
					return '无效时间';
				}

				const padZero = (num) => num.toString().padStart(2, '0');
				const month = padZero(date.getMonth() + 1);
				const day = padZero(date.getDate());
				const hour = padZero(date.getHours());
				const minute = padZero(date.getMinutes());

				return isShowDate ? `${month}-${day} ${hour}:${minute}` : `${hour}:${minute}`;
			},
			// 判断出发/到达是否跨天（跨天则到达时间需显示日期）
			isCrossDay(departTimeStr, arriveTimeStr) {
				// 用兼容 iOS 的方式解析时间，避免直接 new Date()
				const departDate = this.parseTimeToDate(departTimeStr);
				const arriveDate = this.parseTimeToDate(arriveTimeStr);

				if (!departDate || !arriveDate) {
					console.error('时间解析失败', departTimeStr, arriveTimeStr);
					return false; // 或根据业务逻辑处理
				}

				// 判断是否跨天（比较年月日）
				const departKey = `${departDate.getFullYear()}-${departDate.getMonth() + 1}-${departDate.getDate()}`;
				const arriveKey = `${arriveDate.getFullYear()}-${arriveDate.getMonth() + 1}-${arriveDate.getDate()}`;

				return departKey !== arriveKey;
			},
			formatStatus(stype, status) {
				if (stype == 'jd_order') {
					switch (status) {
						case 0:
							return '待支付';
						case 1:
							return '已支付';
						case 2:
							return '已确认';
						case 10:
							return '订单完成';
						case 12:
							return '订单取消';
						case 13:
							return '订单配送单生成';
						case 14:
							return '订单妥投';
						case 16:
							return '退款';
						case 119:
							return '售后单退款';
						case 11:
							return '订单拆分消息';
						case 15:
							return '30分钟未支付取消'
						default:
							return '未知状态';
					}
				} else if (stype == 'shop_order') {
					//联盟
					switch (status) {
						case 0:
							return '未支付';
						case 1:
							return '待发货';
						case 2:
							return '待收货';
						case 3:
							return '已完成';
						case 4:
							return '已关闭';
						case 8:
							return '待提货';
						default:
							return '未知状态';
					}
				} else if (stype == 'phone_order') {

				}
			},
			formatStatus2(status) {
				//联盟
				switch (status) {
					case 0:
						return '待支付';
					case 1:
						return '待使用';
					case 2:
						return '已完成';
					case 3:
						return '退款';
					case 4:
						return '已取消';
					default:
						return '未知';

				}
			},
			// 导航栏切换
			onSwitchtab(index) {
				this.orderList = []
				this.act = index
				this.page = 1
				this.getOrderList()
			},
			// 返回
			onBack() {
				uni.navigateBack()
			},
			// 查看补贴明细，携带订单ID
			viewSubsidyDetail(orderId) {
				uni.navigateTo({
					url: `/pagesD/newscore/releaseLog?orderId=${orderId}`
				});
			},
			//取消订单
			closeOrder(order) {
				const that = this;
				if(order.org_table == 'train_order'){
					uni.navigateTo({
						url: '/shopEx/trainTicket/order/orderDetails?orderDetail=' + JSON.stringify(order.org_table_info)
					})
				}else{
					// 定义配置映射表，将tab索引与API信息关联
					const apiConfigMap = {
					
						jd_order: {
							url: 'three.ApiShopjd/cancelOrder',
							params: (order) => ({
								outOrderSn: order.org_table_info.id,
								orderSn: order.org_table_info.third_order_number,
								cancelReason: "不想要了"
							})
						},
						shop_movie_order: {
							url: 'three.ApiMovie/cancelOrder',
							params: (order) => ({
								order_id: order.org_table_info.id,
							})
						},
						food_order: {
							url: 'three.ApiFood/cancelOrder',
							params: (order) => ({
								order_id: order.org_table_info.id,
							})
						},
						oil_order: {
							url: 'three.ApiOil/cancelOrder',
							params: (order) => ({
								order_id: order.org_table_info.id,
							})
						},
						hotel_order: {
							url: '/api/hotel/cancelOrder',
							params: (order) => ({
								order_id: order.org_table_info.id,
							})
						},
						flight_order: {
							url: '/api/flight/cancelOrder',
							params: (order) => ({
								order_number: order.org_table_info.order_number,
							})
						},
						train_order: {
							url: '/api/train/cancelOrder',
							params: (order) => ({
								order_no: order.org_table_info.id,
							})
						},
					
					};
					
					uni.showModal({
						title: '提示',
						content: '确定要取消订单吗？',
						success: (res) => {
							if (res.confirm) {
								// 获取当前tab对应的API配置
								const config = apiConfigMap[order.org_table];
					
								// 检查配置是否存在
								if (!config) {
									uni.showToast({
										title: '不支持的订单类型',
										icon: 'none'
									});
									return;
								}
					
								// 调用API
								app.post(
									config.url,
									config.params(order),
									this.handleCancelResponse // 统一处理响应
								).then((res) =>{
									that.getOrderList()
									uni.showToast({
										title: res.message,
										icon: 'none'
									});
								})
							}
						}
					});
					
				}
			
			},
			getOrderList: function(loadmore) {
				const that = this;

				app.post('/api/member/myOrder', {
					page: that.page,
					limit: that.limit,
					order_status: this.act - 1
				}, (res) => {
					if (res.code == 200) {
						const newOrders = res.data.list || [];

						newOrders.forEach((v) => {
							// 初始化新字段（仅对当前新订单生效）
							v.productsList = [];
							v.create_data_json = null; // 建议改名，避免和原始数据字段冲突
							v.thtee_free_text = null; // 注意拼写可能是three_free_text
							
							if(v.org_table_info.order_items_json){
								v.org_table_info.order_items_json = JSON.parse(v.org_table_info.order_items_json)
							}

							// 解析products
							if (v.org_table_info?.products) { // 使用可选链简化判断
								try {
									v.productsList = JSON.parse(v.org_table_info.products);
								} catch (err) {
									console.error('解析products失败：', err);
								}
							}

							// 解析create_data_json（用新字段存储，避免覆盖原始数据）
							if (v.org_table_info?.create_data_json) {
								try {
									v.create_data_json = JSON.parse(v.org_table_info
										.create_data_json);
								} catch (err) {
									console.error('解析create_data_json失败：', err);
								}
							}

							// 解析thtee_free_text（修正拼写问题）
							if (v.org_table_info?.thtee_free_text) {
								try {
									v.thtee_free_text = JSON.parse(v.org_table_info
										.thtee_free_text);
								} catch (err) {
									console.error('解析thtee_free_text失败：', err);
								}
							}
						});

						// 合并订单列表（加载更多时追加，否则直接替换）
						that.orderList = [...that.orderList, ...newOrders];
						console.log(that.orderList, 'that.orderList')
						that.total = res.data.total;
						that.last_page = res.data.last_page;
						
						console.log('获取订单列表======',that.orderList);
					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						});
					}
					uni.hideLoading();
				}, (err) => {
					console.error('获取订单失败', err);
					uni.hideLoading(); // 错误时也需要隐藏加载
				});
			}

		}
	}
</script>
<style lang="scss" scoped>
	.flex {
		display: flex;
		align-items: center;
	}

	.flex2 {
		display: flex;
	}

	.justify-end {
		justify-content: space-between;
	}

	.box {
		width: 100%;
	}

	.container {
		.switch_tab {
			width: 100%;
			position: fixed;
			top: 0;
			padding: 0 30rpx;
			justify-content: space-between;
			background-color: #fff;

			.tab_item {
				height: 84rpx;
				justify-content: center;
				position: relative;
				color: #999999;
				font-size: 28rpx;
			}

			.act_tab {
				color: #212121;
				font-size: 30rpx;
				font-weight: bold;
			}

			.act_tab:after {
				content: '';
				transition: 'width 0.3s ease, left 0.3s ease';
				position: absolute;
				right: 0;
				left: 0;
				bottom: 10rpx;
				margin: 0 auto;
				width: 36rpx;
				height: 6rpx;
				border-radius: 128rpx;
				opacity: 1;
				background: #E61C2C;

			}
		}


		.order_list {
			padding: 20rpx 30rpx;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch;

			/* iOS弹性滚动 */
			.order_list_item {
				width: 100%;
				margin-bottom: 20rpx;
				border-radius: 16rpx;
				opacity: 1;
				background: #ffffff;

				.item_line1 {
					display: flex;
					justify-content: space-between;
					align-items: center;
					/* 垂直居中对齐左右内容 */
					width: 100%;
					/* 修复原代码的100缺失单位问题 */
					height: 76rpx;
					border-radius: 16rpx 16rpx 0 0;
					opacity: 1;
					padding: 0 20rpx;
					border-bottom: 1px solid #F7F7F7;

					.line1_left {
						display: flex;
						align-items: center;
						color: #212121;
						font-size: 28rpx;
						flex-shrink: 0;
						/* 左侧整体不被压缩 */
						/* 关键：限制左侧最大宽度，给右侧状态文本预留空间 */
						max-width: calc(100% - 120rpx);
						overflow: hidden;
						text-overflow: ellipsis;

						/* 右侧状态文本的大概宽度 */
						image {
							width: 36rpx;
							height: 36rpx;
							flex-shrink: 0;
							/* 图片不压缩 */
						}

						.text_1 {
							padding: 0 20rpx;
							font-weight: bold;
							white-space: nowrap;
							overflow: hidden;
							text-overflow: ellipsis;
							/* 让文本区域占满剩余空间 */
							flex: 1;
							min-width: 0;
						}

						.hotel_text {
							padding: 0rpx;
							width: 80%;
							white-space: nowrap;
							overflow: hidden;
							text-overflow: ellipsis;
						}
					}

					.line1_right {
						white-space: nowrap;

						.text-orange {
							color: #FF8812
						}

						.text-gray {
							color: #999999
						}

						image {
							width: 36rpx;
							height: 36rpx;
						}
					}
				}

				.order_box {
					gap: 16rpx; // 商品信息与补贴区域的间距
					flex-direction: column;
					justify-content: space-between;
					padding: 20rpx;
					align-items: flex-start;

					.info_box {
						color: #212121;
						font-size: 26rpx;

						text {
							margin-right: 20rpx;
						}
					}

					.info_line3 {
						padding: 20rpx 0;
						color: #999999;
					}

					.info_line1 {
						width: 100%;
						justify-content: space-between;
					}

					// 商品图片样式
					.order_goods_img {
						width: 142rpx;
						height: 142rpx;
						border-radius: 12rpx;
						margin-right: 20rpx;
						object-fit: cover; // 保持图片比例
					}

					// 商品信息区样式
					.order_goods_info {
						width: 100%;

						.info_box {
							color: #212121;
							font-size: 26rpx;

							text {
								margin-right: 20rpx;
							}
						}

						.info_line2 {
							padding: 30rpx 0;
						}

						.info_line1 {
							width: 100%;
							justify-content: space-between;
						}

						// 标题样式
						.goods_title {
							font-size: 28rpx;
							color: #212121;
							line-height: 44rpx;
							// margin-bottom: 20rpx;
							display: -webkit-box;
							-webkit-line-clamp: 1; // 最多显示2行
							-webkit-box-orient: vertical;
							overflow: hidden;
							text-overflow: ellipsis;
						}

						.goods_spec {
							color: #999999;
							font-size: 26rpx;
							margin-top: 20rpx;
						}

						.goods_price {
							width: 100%;
							margin-top: 20rpx;

						}

						.goods_price2 {
							width: 100%;
						}

						// 价格区样式
						.price_num {
							font-size: 30rpx;
							color: #E61C2C; // 红色价格，与顶部选中tab颜色呼应
							font-weight: bold;
						}

						.price_num2 {
							font-size: 30rpx;
							color: #212121;
						}

						.num {
							color: #999999;
							font-size: 28rpx;
						}
					}

					// 补贴区域外层容器
					.subsidy_wrap {
						width: 100%;

						.subsidy_box {
							width: 100%;
							flex-direction: row;
							justify-content: space-between;
							align-items: center;
							padding: 16rpx 20rpx;
							background: #fff7f7;
							border-radius: 8rpx;
							font-size: 24rpx;


							// 补贴金额文字
							.subsidy_text {
								color: #999999;
							}

							.subsidy_value {
								color: #E61C2C;
							}

							// 明细文字及图标
							.subsidy_detail {
								align-items: center;
								font-size: 24rpx;
								color: #E61C2C;
								margin-left: 10rpx;
							}
						}
					}

					// 底部按钮
					.footer_btn {
						width: 100%;
						flex-direction: row;
						border-top: 1px solid #F7F7F7;
						margin-top: 10rpx;
						padding-top: 20rpx;
						justify-content: space-between;
						// justify-content: flex-end;

						.item_btn {
							text {
								width: 146rpx;
								height: 56rpx;
								line-height: 56rpx;
								border-radius: 144rpx;
								opacity: 1;
								justify-content: center;
								font-size: 26rpx;
							}

							.btn_txt_1 {
								color: #e61c2c;
								border: 1px solid #e61c2c;
								margin-right: 20rpx;
							}

							.btn_txt_2 {
								color: #fff;
								background: #e61c2c;
							}
						}

					}

					// 无图片时的信息区：左对齐（取消图片的右边距）
					.no-img-info {
						padding-left: 0;
					}
				}
			}
		}


	}
</style>