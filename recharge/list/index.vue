<template>
	<view class="page-container">
		<!-- 订单列表 -->
		<view class="order-list">
			<!-- 订单项 - 循环渲染 -->
			<view class="order-item flex" v-for="(order, index) in list" :key="index"
				@tap="viewOrderDetail(order)">
				<view class="order_img">
					<image :src="imgUrl + '/upload/recharge/img_3.png'"></image>
				</view>
				<view class="order_item_info">
					<!-- 订单头部：类型和状态 -->
					<view class="order-header flex">
						<view class="order-type">
							<text class="type-text">话费充值</text>
						</view>
						<view class="order-amount">
							¥{{ order.pay_price }}
						</view>
					</view>

					<!-- 订单金额 -->
					<view class="order-info info2">
						<text class="amount-label">{{ order.pay_type =='1'?'微信支付':'余额支付' }}</text>
						<text class="amount-value">{{order.phone}}</text>
					</view>

					<!-- 订单时间和订单号 -->
					<view class="order-info">
						<text class="order-time">{{ formatTime(order.create_time) }}</text>
						<text class="order-number">{{ order.status_text }}</text>
					</view>
				</view>

			</view>

			<!-- 空状态提示 -->
			<view class="empty-state" v-if="list.length === 0">
				<uni-icons type="empty" size="60" color="#ccc"></uni-icons>
				<text class="empty-text">暂无充值记录</text>
			</view>
		</view>
	</view>
</template>

<script>
	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	export default {
		data() {
			return {
				imgUrl: baseURL,
				// 订单列表数据
				orderList: [{
						id: 1,
						type: "话费充值",
						status: "success",
						amount: 50.00,
						orderNo: "RC20251013001",
						phone: '15529210496',
						operator:'中国联通', //运营商
						createTime: 1731453600000 // 时间戳
					},
					{
						id: 2,
						type: "话费充值",
						status: "success",
						amount: 198.00,
						phone: '13259001920',
						operator:'中国电信', //运营商
						orderNo: "RC20251010005",
						createTime: 1731194400000
					},
				],
				list:[],
				page:1,
				pageSize:20,
			};
		},
		onLoad() {
			this.page = 1;
			this.list = [];
			this.getList();
		},
		onReachBottom() {
			this.page = parseInt(this.page) + 1;
			this.getList();
		},
		onPullDownRefresh() {
			this.page = 1;
			this.list = [];
			this.getList();
			setTimeout(function(){
				uni.stopPullDownRefresh()
			},1000)
		},
		methods: {
			getList(){
				let _this = this;
				app.showLoading();
				app.post("three.ApiPhoneAddMoney/myOrder", {page:_this.page,pageSize:_this.pageSize},  function(data) {
				  app.showLoading(false);
				  console.log(data);
				  if (data.code == 200) {
				    let list = data.data.data || [];
					console.log(list);
					if(list.length > 0) {
						if (_this.list.length > 0) {
							_this.list = [..._this.list,...list];
						} else {
							_this.list = list;
						}
					} else {
						if (_this.page>1) {
							uni.showToast({
								title:"没有更多了"
							})
						}
					}
				  } else {
				    app.error(data.msg);
				  }
				});
			},
			// 格式化时间
			formatTime(timestamp) {
				const date = new Date(timestamp);
				const year = date.getFullYear();
				const month = this.padZero(date.getMonth() + 1);
				const day = this.padZero(date.getDate());
				const hour = this.padZero(date.getHours());
				const minute = this.padZero(date.getMinutes());
				return `${year}-${month}-${day} ${hour}:${minute}`;
			},
			// 数字补零
			padZero(num) {
				return num < 10 ? `0${num}` : num;
			},
			// 查看订单详情
			viewOrderDetail(order) {
				// 跳转到订单详情页，可以传递订单ID
				uni.navigateTo({
					url: `/recharge/detail/detail?id=${order.id}`
				});
			}
		}
	};
</script>

<style scoped lang="scss">
	.page-container {
		min-height: 100vh;
		background-color: #f5f5f5;
		padding-bottom: 20rpx;
	}

	/* 页面标题 */
	.page-title {
		font-size: 36rpx;
		font-weight: bold;
		color: #333;
		padding: 30rpx 30rpx 20rpx;
		background-color: #fff;
		border-bottom: 1px solid #eee;
	}

	/* 订单列表 */
	.order-list {
		padding: 20rpx 30rpx;
	}

	/* 订单项 */
	.order-item {
		background-color: #fff;
		border-radius: 16rpx;
		padding: 30rpx;
		margin-bottom: 20rpx;
		transition: transform 0.2s;
		display: flex;
		align-items: center;

		.order_img {
			width: 88rpx;
			height: 88rpx;
			image {
				width: 88rpx;
				height: 88rpx;
			}
		}

		.order_item_info {
			width: 100%;
			margin-left: 40rpx;

			/* 订单头部 */
			.order-header {
				justify-content: space-between;
				color: #212121;
				font-weight: bolder;
				font-family: "苹方";
				margin-bottom: 10rpx;

				.order-type {
					display: flex;
					align-items: center;

					font-size: 30rpx;

					.type-text {
						font-size: 30rpx;
						color: #212121;
					}
				}

				.order-amount {
					font-size: 36rpx;
				}
			}
		}
	}

	.order-item:active {
		transform: scale(0.99);
	}

	/* 订单状态 */
	.order-status {
		font-size: 26rpx;
		padding: 4rpx 16rpx;
		border-radius: 20rpx;
	}

	.info2 {
		margin-bottom: 10rpx;
	}

	/* 订单信息 */
	.order-info {
		display: flex;
		justify-content: space-between;
		font-size: 24rpx;
		color: #999;
	}

	/* 空状态 */
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 100rpx 0;
	}

	.empty-text {
		margin-top: 30rpx;
		font-size: 28rpx;
		color: #999;
	}
</style>