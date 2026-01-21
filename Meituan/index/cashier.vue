<template>
	<view class="to_login">

		<view class="ticket_info" :style="'height:calc(100vh - '+(44+bottomGeight)+'px);'">
			<view class="shop_name color1">{{orderdetail.goods_name}}</view>
			<view class="dity_price">
				<text>￥</text>
				<text>{{total_amount}}</text>
			</view>
			<!-- 订单明细 -->
			<view class="order_details same_box">
				<view class="box_title">订单明细</view>
				<view class="flex view_box">
					<text>商品合计</text>
					<text>￥{{orderdetail.trade_amount}}</text>
				</view>
				<view class="flex view_box">
					<text>福利宝</text>
					<text>￥{{orderdetail.commission_amount}}</text>
				</view>
				<view class="flex view_box" v-if="orderdetail.is_enable_shipping_fee == 1">
					<text>{{orderdetail.shipping_name}}</text>
					<text>￥{{orderdetail.shipping_fee}}</text>
				</view>
				<view class="flex view_box">
					<text>优惠券抵扣</text>
					<text>￥{{total_amount}}</text>
				</view>
				<view class="flex view_box">
					<text>实付金额</text>
					<text>￥{{orderdetail.actual_amount}}</text>
				</view>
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
				headHeigth: '',
				bottomGeight: '',
				payTypes: 0,
				orderdetail:'',
				payOrderdata:'',
				return_url:''
			}
		},
		onLoad(options) {
			let that = this
			console.log('获取数据options================',options);
			console.log('获取数据1================',JSON.parse(decodeURIComponent(options.parmes)));
			if(options.redirectURL){
				this.return_url = decodeURIComponent(decodeURIComponent(options.redirectURL))
			}
			if (options.parmes) {
				let datE = decodeURIComponent(options.parmes)
				
				let theDate = JSON.parse(decodeURIComponent(datE))
				this.orderdetail = theDate.orderdetail
				
				console.log('获取数据2================',this.orderdetail);
				this.payOrderdata = theDate.payOrderdata
				this.onPay(theDate.payOrderdata,decodeURIComponent(decodeURIComponent(options.redirectURL)))
			
			}
			console.log('this.return_url',this.return_url);
			console.log('+++++++++++++++++++',decodeURIComponent(decodeURIComponent(options.redirectURL)));
		},

		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()

			uni.createSelectorQuery().select('.pay_button').boundingClientRect(data => {
				this.bottomGeight = data.height
				console.log(data)
			}).exec()
		},
		onShow() {

		},
		computed: {
			total_amount() {
				// 计算实付金额：订单金额减去优惠券金额
				return (Number(this.orderdetail.actual_amount || 0) - Number(this.orderdetail.couponAmount || 0)).toFixed(2)
			}
		},
		methods: {
			onPay(payOrderdata){
				console.log('0000',payOrderdata);
				console.log('===============================',this.return_url);
				console.log('55555555555555555',session_id);
				// encodeURIComponent(this.return_url)
				let session_id = uni.getStorageSync('user_info').id
				uni.setStorageSync('return_url',this.return_url)
				// uni.navigateTo({
				// 	url: '/Meituan/index/webView' 
				// })
				// return
				uni.requestPayment({
					provider: 'wxpay',
					timeStamp:payOrderdata.timeStamp,
					nonceStr: payOrderdata.nonceStr,
					package: payOrderdata.package,
					signType: "RSA",
					paySign: payOrderdata.paySign,
					success: function(res) {
						uni.showToast({
							title: '支付成功',
							icon: 'success'
						});
						setTimeout(() => {
							uni.navigateTo({
								url: '/Meituan/index/webViewother' 
							})
						}, 2000)
					},
					fail: function(res) {
						 //支付失败的操作
						let message = '支付失败';
						if (res.errmessage == 'requestPayment:fail cancel') {
							message = '用户取消支付';
						}
					}
				});
					
				
			},
		}
	}
</script>
<style>
	page {
		background: #f7f7f7;
	}
</style>
<style lang="scss" scoped>
	.flex {
		display: flex;
		align-items: center;
	}

	.color1 {
		color: #666666;
	}

	.color2 {
		color: #FF4D4D;
	}

	.color3 {
		color: #FF8812;
	}

	.color4 {
		color: #333333;
	}

	.color5 {
		color: #999999;
	}

	.to_login {
		.pay_button {
			position: fixed;
			bottom: 0;
			right: 0;
			background-color: #ffffff;
			justify-content: center;
			padding: 16rpx 30rpx;
			width: 100%;

			text {
				width: 100%;
				color: #ffffff;
				font-size: 30rpx;
				height: 90.12rpx;
				border-radius: 382rpx;
				opacity: 1;
				background: #e61c2c;
				justify-content: center;
			}
		}

		.info_header {
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			color: #212121;

			.header_title {
				position: relative;
				z-index: 1;
				font-size: 36rpx;
				padding: 24rpx 20rpx;

				image {
					width: 40rpx;
					height: 40rpx;
				}

				text {
					margin: auto;
				}
			}

			.top_img {
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				z-index: 0;
			}
		}

		.same_box {
			position: relative;
			z-index: 1;
			width: 100%;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			padding: 30rpx 20rpx;
			margin-bottom: 20rpx;
		}

		.ticket_info {
			padding: 0 30rpx;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch;
			/* iOS弹性滚动 */
			position: relative;
			z-index: 1;

			.order_details {
				.box_title {
					color: #212121;
					font-size: 30rpx;
					font-weight: bold;
					padding-bottom: 30rpx;
					border-bottom: 2rpx solid #F7F7F7;
				}

				.view_box {
					justify-content: space-between;
					padding: 30rpx 0 20rpx 0;
				}

				.view_box:nth-last-child(1) {
					padding-bottom: 0 !important;
				}
			}

			.pay_ment {
				.pay_ment_view:nth-last-child(1) {
					border-bottom: 0 !important;
				}

				.pay_ment_view {
					padding: 30rpx 0;
					justify-content: space-between;
					font-size: 30rpx;
					border-bottom: 2rpx solid #F7F7F7;

					.ment_left {

						image {
							width: 44rpx;
							height: 44rpx;
							margin-right: 18rpx;
						}

						.left_cent {
							flex-direction: column;
							align-items: flex-start !important;

							.balance {
								font-size: 24rpx;
								padding-top: 18rpx;
							}
						}
					}

					.ment_right {
						image {
							width: 36rpx;
							height: 36rpx;
						}

						opacity: 1;
					}
				}
			}

		}

		.shop_name,
		.dity_price,
		.pay_time {
			width: 100%;
			text-align: center;
		}

		.pay_time {
			margin-bottom: 40rpx;
		}

		.shop_name {
			margin-top: 86rpx;
		}

		.dity_price {
			padding: 22rpx 0;

			text:nth-child(1) {
				color: #212121;
				font-size: 56rpx;
			}

			text:nth-child(2) {
				color: #212121;
				font-size: 72rpx;
				font-weight: bold;
			}
		}
	}
</style>