<template>
	<view class="train_ticket">
		<view class="switch_tab flex">
			<view class="tab_item flex" v-for="(item,index) in switchList" :key="index"
				:class="act == index?'act_tab':''" @click="onSwitchtab(index)">{{item}}</view>
		</view>
		<!-- 订单列表 -->
		<scroll-view :style="'margin-top:'+headHeigth+'px;height:calc(100vh - '+(headHeigth+50)+'px);'" scroll-y="true"
			class="scroll-Y" @scrolltolower="onReachScollBottom">

			<view class="order_list">

				<view class="order_list_item" v-for="(item,index) in orderList" :key="index" @click="goDetail(item)">
					<view class="item_line1 flex">
						<view class="line1_left flex">
							<image :src="imgUrl + '/upload/airticket/order/icon_6.png'" mode=""></image>
							<text class="flex text_1">{{item.brandName}}</text>
						</view>
						<view class="line1_right">
							<!-- 订单取消 -->
							<text class="color1" v-if="item.order_status == 99">{{ formatPayStatus(item.order_status) }}</text>
							<text class="color2" v-else>{{ formatPayStatus(item.order_status) }}</text>
						</view>
					</view>
					<view class="order_info">
						<view class="flex info_box info_line1">
							<view class="city flex">
								<text>{{item.air_order_flights.from_city_name}}</text>
								<text>——</text>
								<text>{{item.air_order_flights.to_city_name}}</text>
							</view>
							<view class="price">￥{{item.pay_price}}</view>
						</view>
						<view class="flex info_box info_line2 gray">
							<!-- 出发时间：固定显示「MM-DD HH:mm」 -->
							<text>{{ formatFlightTime(item.air_order_flights.from_date_time) }}</text>
							<text class="mx-2">至</text>
							<text>{{
					    isCrossDay(item.air_order_flights.from_date_time, item.air_order_flights.to_date_time) 
					      ? formatFlightTime(item.air_order_flights.to_date_time) 
					      : formatFlightTime(item.air_order_flights.to_date_time, false) 
					  }}</text>
						</view>
						<view class="flex info_box gray">
							<text class="flex">
								<text>{{item.air_order_flights.airline_company}}{{item.air_order_flights.flight_no}}</text>
								<text> | </text>
								<text>{{item.air_order_flights.from_airport_name}}出发</text>
							</text>
						</view>
						<view class="item_btn flex" v-if="item.order_status == 0">
							<text class="flex btn_txt_1" @click.stop="onDelete(item)">取消订单</text>
							<text class="flex btn_txt_2" @click="goDetail(item)">去支付</text>
						</view>

					</view>
				</view>

				<view class="list_null flex" v-if="orderList && orderList.length<=0">
					<image :src="imgUrl + '/upload/train_ticket/img_null.png'" mode="widthFix"></image>
					<text>暂无数据</text>
				</view>


				<!-- <view class="flex load_txt">{{ loadStatus == 'loading' ? '加载中...' : 
				 loadStatus == 'noMore' ? '没有更多数据' : '' }}</view> -->
			</view>
		</scroll-view>

		<airticketTabBar :currentIndex="1" />
	</view>
</template>

<script>
	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	import airticketTabBar from '../../components/airticketTabBar/airticketTabBar.vue';

	export default {
		components: {
			airticketTabBar
		},
		data() {

			return {
				imgUrl: baseURL,
				actRadio: false,
				switchList: ['全部', '待支付', '出票中', '已出票', '已取消'],
				act: 0,
				nomore: false,
				headHeigth: '',
				bottomHeight: '',
				theHeight: '',
				limit: 10,
				page: 1,
				total: 0,
				orderList: [],
				loadStatus: 'more', // loading | noMore‌
				last_page: 0
			}
		},

		onReady() {
			let systemInfo = uni.getWindowInfo();
			let statusBarHeight = systemInfo.statusBarHeight;
			uni.createSelectorQuery().select('.switch_tab').boundingClientRect(data => {
				this.headHeigth = data.height
			}).exec()


		},
		onShow() {
			this.page = 1
			this.orderList = []
			this.getOrderList()
		},
		methods: {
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
			formatPayStatus(status) {
				// 根据实际状态值进行映射
				const statusMap = {
					'0': '未支付',
					'1': '新订单待支付',
					'2': '已支付待出票',
					'3': '出票中',
					'4': '已出票',
					'5': '不能出票待退款',
					'6': '不能出票退款中',
					'7': '不能出票已退款',
					'99': '已取消',
				}

				// 如果找不到对应状态，返回原始值或默认文本
				return statusMap[status] || '未知状态';
			},
			onReachScollBottom() {
				this.page++
				if (this.page > this.last_page) {
					this.loadStatus = 'noMore'
				} else {

					this.getOrderList()
				}

			},
			// 取消订单
			onDelete(item) {
				const that = this
				uni.showModal({
					title: '取消订单',
					content: '订单取消后无法恢复，确认取消改订单吗？',
					showCancel: true,
					success: function(res) {
						if (res.confirm) {
							app.post('/api/flight/cancelOrder', {
								order_number: item.order_number
							}, (res) => {
								if (res.code == 200) {
									uni.showToast({
										title: '取消成功！',
										icon: 'none'
									})
									that.orderList = []
									setTimeout(() => {
										that.getOrderList()
									}, 1000)
								} else {
									uni.showToast({
										title: res.message,
										icon: 'none'
									})
									return
								}
							}, function(err) {
								console.error('获取配置失败', err)
							})
						}
					}
				});


			},
			// 查询订单列表 
			getOrderList() {

				uni.showLoading({
					title: '加载中...'
				})
				this.loadStatus = 'loading'
				// order_status 全部=空、0待支付、1待出票，2已出票，3已取消
				let order_status
				if (this.act == 0) {
					order_status = '-1'
				} else if (this.act == 1) {
					order_status = '0'
				} else if (this.act == 2) {
					order_status = '1'
				} else if (this.act == 3) {
					order_status = '2'
				} else if (this.act == 4) {
					order_status = '3'
				}
				const that = this
				app.post('/api/flight/myOrder', {
					limit: this.limit,
					page: this.page,
					order_status: order_status
				}, (res) => {
					console.log('获取订单',res.data.data);
					if (res.code == 200) {
						this.total = res.data.total
						this.last_page = res.data.last_page
						this.orderList = [...this.orderList, ...res.data.data]
					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						})
						return
					}
					uni.hideLoading()
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			// 点击订单详情
			goDetail(item) {
				uni.navigateTo({
					url: '/shopEx/internationalairticket/order-detail/index?id=' + item.id + '&status=' + item
						.order_status
				})
			},
			// 导航栏切换
			onSwitchtab(index) {
				console.log(index, 'index')
				this.orderList = []
				this.page = 1
				this.limit = 10
				this.act = index
				this.getOrderList()
			},
		}
	}
</script>



<style>
	page {
		height: auto;
	}
</style>
<style lang="scss" scoped>
	view {
		box-sizing: border-box;
	}

	.flex {
		display: flex;
		align-items: center;
	}

	.color2 {
		color: #016FF7 !important;
	}

	.color1 {
		color: #999999 !important;
	}

	.train_ticket {
		.top_img {
			width: 100%;
			height: 360rpx;
		}

	}

	.load_txt {
		color: #999999;
		width: 100%;
		justify-content: center;
		font-size: 28rpx;
	}

	.switch_tab {
		width: 100%;
		position: fixed;
		top: 0;
		justify-content: space-between;
		background-color: #fff;

		.tab_item {
			width: 20%;
			height: 84rpx;
			justify-content: center;
			position: relative;
			color: #212121;
			font-size: 30rpx;
		}

		.act_tab {
			font-weight: bold;
		}

		.act_tab:after {
			content: '';
			position: absolute;
			right: 0;
			left: 0;
			bottom: 0;
			margin: 0 auto;
			width: 36rpx;
			height: 6rpx;
			border-radius: 128rpx;
			opacity: 1;
			background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);

		}
	}

	.order_list {
		padding: 20rpx 30rpx;
		overflow: hidden;
		overflow-y: scroll;
		-webkit-overflow-scrolling: touch;
		/* iOS弹性滚动 */

		/* iOS弹性滚动 */
		.list_null {
			flex-direction: column;
			margin-top: 200rpx;

			image {
				width: 380rpx;
				height: 294rpx;
			}

			text {
				color: #b7bec7;
				font-size: 30rpx;
			}
		}

		/* iOS弹性滚动 */
		.order_list_item {
			width: 100%;
			margin-bottom: 20rpx;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;

			.item_line1 {
				justify-content: space-between;
				width: 100;
				height: 76rpx;
				border-radius: 16rpx 16rpx 0 0;
				opacity: 1;
				background: linear-gradient(90deg, #deedff 0%, #f9fcff 98%);
				padding: 0 20rpx;

				.line1_left {
					color: #212121;
					font-size: 28rpx;

					image {
						width: 36rpx;
						height: 36rpx;
					}

					.text_1 {
						padding: 0 20rpx;
					}
				}

				.line1_right {
					.color2 {
						color: #016ff7;
						font-size: 26rpx;
						font-weight: 500;
						font-family: "苹方";
					}

				}
			}

			.item_btn {
				width: 100%;
				justify-content: flex-end;
				margin-top: 20rpx;

				text {
					width: 20%;
					height: 58rpx;
					border-radius: 122rpx;
					opacity: 1;
					justify-content: center;
					font-size: 26rpx;
				}

				.btn_txt_1 {
					color: #999999;
					background: #f7f7f7;
					margin-right: 20rpx;
				}

				.btn_txt_2 {
					color: #fff;
					background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
				}
			}

			.order_info {
				justify-content: space-between;
				padding: 30rpx 20rpx;

				.info_box {
					color: #212121;
					font-size: 26rpx;

					text {
						margin-right: 20rpx;
					}

					.city {
						font-weight: bold;
					}
				}

				.info_line2 {
					padding: 30rpx 0;
				}

				.gray {
					color: #999999;
				}

				.info_line1 {
					width: 100%;
					justify-content: space-between;
				}
			}

		}
	}
</style>
