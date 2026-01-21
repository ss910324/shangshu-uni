<template>
	<view class="movies-order-details">
		<view v-if="orderInfo">
			<view class="movies-details">
				<view class="con flex">
					<view class="img">
						<image :src="orderInfo.posterUrl"></image>
					</view>
					<view class="demo">
						<view class="name">
							<view class="name flex">
								<view class="flex-1">
									{{ orderInfo.movieName }}
								</view>
								<text class="status">
									{{getOrderStatus[orderInfo.status]}}
								</text>
							</view>
						</view>
						<view class="det">{{ orderInfo.hallName }}</view>
						<view class="det">已选择：
							<text v-for="(item, index) in orderInfo.seats" :key="index">
								{{ item.seatNames }}
							</text>
						</view>
						<view class="det">订单号：{{ orderInfo.order_number }} </view>
						<view class="det red_price">
							合计：¥{{orderInfo.pay_price}}
						</view>
					</view>
				</view>

			</view>
			<view class="name-address">
				<view class="con">
					<view class="item" v-if="orderInfo.created_at">
						<view class="flex">
							<view class="name flex-1">创建时间</view>
							<view class="det">{{ orderInfo.created_at }}</view>
						</view>
					</view>
					<view class="item" v-if="orderInfo.pay_time">
						<view class="flex">
							<view class="name flex-1">支付时间</view>
							<view class="det">{{ orderInfo.pay_time }}</view>
						</view>
					</view>
					<view class="item" v-if="orderInfo.info&& orderInfo.info.sessionBeginTime">
						<view class="flex">
							<view class="name flex-1">开场时间</view>
							<view class="det">{{ orderInfo.info.sessionBeginTime.replace('T', ' ') }}</view>
						</view>
					</view>
					<view class="item" v-if="orderInfo.info&& orderInfo.info.sessionEndTime">
						<view class="flex">
							<view class="name flex-1">散场时间</view>
							<view class="det">{{ orderInfo.info.sessionEndTime.replace('T', ' ') }}</view>
						</view>
					</view>
					<view class="item" v-if="orderInfo.refund_status">
						<view class="demo flex aItem-center">
							<view class="name flex-1"></view>
							<view class="det" style="margin:10px"><button :plain="true" type="primary" size="mini"
									@click="gomoneylog">
									退款详情
								</button></view>
						</view>
					</view>
				</view>
			</view>

			<view class="name-address">
				<view class="con flex aItem-center">
					<view class="demo flex-1">
						<view class="name">{{ orderInfo.cinemaName }}</view>
						<view class="address">地址：{{ orderInfo.cinameAddress }}</view>
					</view>
					<view class="btn" @click="onGuide">导航</view>
				</view>
			</view>
			<view class="movies-code" v-for="(item, index) in qrCodes" :key="index">
				<view class="con">
					<view class="details">请对准自动取票机识别二维码取票</view>
					<view class="img">
						<canvas style="width: 200px; height: 200px;" :canvas-id="'myQrcode' + index"></canvas>
					</view>
				</view>
			</view>
			<view class="movies-code" v-for="(item, index) in codes" :key="index">
				<view class="con">
					<view class="code">
						取票码：{{ codes[index] }}
					</view>
				</view>
			</view>
		</view>

<!-- 		<view class="popup-container" v-if="orderInfo.status == 0">
			<view class="popup-title">选择支付方式</view>
			<view class="pay-type-list" >
				<view class="pay-type-item" v-for="(item, index) in payTypes" :key="index"
					@click="selectPayType(index)">
					<image class="pay-icon" :src="imgUrl + item.icon" mode="widthFix"></image>
					<view class="pay-name">
						{{ item.name }}
						<view v-if="item.name === '健康金支付'">
							<text>可用余额</text>
							<text class="available">¥{{ balance.toFixed(2) }}</text>
						</view>
					</view>
					<radio class="pay-radio" :checked="item.checked" color="#f53f3f"></radio>
				</view>
			</view>
		</view> -->
		<!-- 操作按钮（根据订单状态显示） -->
<!-- 		<view class="action-bar" v-if="orderInfo.status == 0">
			<button  class="pay-btn" @click="showPaySelectPopup" :disabled="isLoading">
				{{ isLoading ? '加载中...' : '立即支付' }}
			</button>
		</view> -->
	</view>
</template>

<script>
	import {
		nav
	} from "../../common/utils.js";
	import {
		getQrcode
	} from '../../common/utils';

	const app = getApp()
	export default {
		data() {
			return {
				payTypes: [{
						icon: "/static/img/withdraw-weixin.png",
						name: "微信支付",
						checked: true,
						type: 1
					},
					{
						icon: "/static/img/pay-money.png",
						name: "健康金支付",
						checked: false,
						type: 2
					}
				],
					isPaying: false,
					balance: 0,
				orderInfo: null,
				order_id: "",
				codes: [],
				qrCodes: [],
				getOrderStatus: ['未支付', '已支付', '等待出码', '订单完成', '订单失败', '订单取消', '订单退款', '30分钟未未付取消', '部分退款', '订单锁定', '客服处理中','等待配送','配送中','未知状态'],
			}
		},
		onLoad(options) {
			this.order_id = options.order_id || "";
			this.getBalance()
			
			this.movieorderdetail()
		},
		methods: {
			// 查健康金余额
			getBalance() {
				app.post('/api/member/getBalance', {}, (res) => {
					this.balance = res.code === 200 ? Number(res.data) || 0 : 0
				}, (err) => {
					this.balance = 0
					uni.showToast({
						title: '余额查询失败，不影响支付',
						icon: 'none'
					})
					console.error('余额接口错误：', err)
				})
			},
			// 支付
			showPaySelectPopup() {
				if (this.orderInfo.pay_price <= 0) {
					uni.showToast({
						title: '订单金额异常，请重试',
						icon: 'none'
					})
					return
				}
				const selectedPay = this.payTypes.find(item => item.checked)
				if (!selectedPay) {
					uni.showToast({
						title: '请选择支付方式',
						icon: 'none'
					})
					return
				}
				// 健康金余额校验
				if (selectedPay.type === 2 && this.balance < this.orderInfo.pay_price) {
					uni.showToast({
						title: '健康金余额不足，无法支付',
						icon: 'none'
					})
					return
				}
				if (this.isPaying) return
				const data = {
					cinemaCode: this.orderInfo.cinemaCode,
					movieCode:this.orderInfo.movieCode,
					// cityName: app.globalData.city || '',
					cinemaName: this.orderInfo.cinemaName,
					posterUrl: this.orderInfo.postImageUrl,
					hallName: this.moviesData.hall,
					movieName: this.orderInfo.movieName,
					seatNames: seatNames.substr(0, seatNames.length - 1),
					switchSeat: true,
					sessionBeginTime: this.moviesData.showTime,
					originPrice: this.moviesData.originPrice,
					fastTicket: false,
					userMobile: this.orderInfo.phone,
					seats,
					pay_type: this.pay_type,
					cinameAddress: this.orderInfo.cinemaAddress,
					lat: this.orderInfo.lat,
					lng: this.orderInfo.lng,
					province: uni.getStorageSync('province') || '',
					city: uni.getStorageSync('city') || '',
					district: uni.getStorageSync('district') || '',
				
				}
			},
			// 选择支付方式
			selectPayType(index) {
				this.payTypes.forEach((item, i) => {
					item.checked = i === index
				})
			},
			onGuide() {
				nav(this.orderInfo.lat, this.orderInfo.lng, this.orderInfo.cinemaName, this.orderInfo.cinameAddress)
			},
			gomoneylog() {
				uni.navigateTo({
					url: '/pagesExt/money/moneylog'
				})
			},
			movieorderdetail() {
				app.post('three.ApiMovie/orderDetail', {
					order_id: this.order_id
				}, res => {
					if (res.code === 200) {
						this.orderInfo = res.data || null
						this.getQrcode(this.orderInfo.qrCodes, this.orderInfo.codes)
					} else {
						uni.showToast({
							icon: "none",
							title: res.message
						})
					}
				})
			},
			getHallName(dec) {
				return dec.split('|')[0];
			},
			getDate(dec) {
				return dec.split('|')[1] + ' ' + dec.split('|')[2]
			},
			getQrcode(qrCodes, codes) {
				if (qrCodes && codes) { // && this.orderInfo.status === 1
					this.qrCodes = qrCodes.split(',')
					this.codes = codes.split(',')
					this.qrCodes.forEach(async (item, index) => {
						await getQrcode(item, "myQrcode" + index)
					})
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.red_price{
		color: #E61C2C;
	}
	.movies-order-details {
		.movies-details {
			width: 100%;
			padding: 20rpx;

			.con {
				padding: 20rpx;
				background-color: white;
				box-shadow: 1px 1px 5px rgba(0, 0, 0, 0.1);
				border-radius: 6px;
			}

			.img {
				border-radius: 6px;

				image {
					width: 78px;
					height: 78px;
				}
			}

			.demo {
				padding-left: 20rpx;
				min-width: 0;
				flex-direction: column;

				.name {
					font-size: 15px;

					text {
						color: #FF8F3E;
						font-size: 13px;
						padding-left: 20rpx;
					}
				}

				.det {
					padding-top: 14rpx;
					font-size: 13px;
			

					/* 显示省略号 */
					.price {
						color: #FF4C4C;
					}

					text {
						color: #FF8F3E;
					}
				}
			}
		}

		.name-address {
			margin-bottom: 10rpx;
			padding: 0 20rpx 20rpx 20rpx;

			.con {
				padding: 20rpx;
				background-color: white;
				box-shadow: 1px 1px 5px rgba(0, 0, 0, 0.1);
				border-radius: 6px;
				font-size: 13px;
				.item{
					line-height: 20px;
				}
				.demo {
					padding-right: 10rpx;
				}

				.btn {
					color: #FF8F3E;
				}
			}
		}

		.movies-code {
			padding: 10rpx 20rpx;

			.con {
				padding: 20rpx;
				background-color: white;
				box-shadow: 1px 1px 5px rgba(0, 0, 0, 0.1);
				border-radius: 6px;
				font-size: 13px;

				.details {
					padding: 10rpx;
					text-align: center;
				}

				.img {
					padding: 10px;

					canvas {
						display: block;
						width: 200px;
						height: 200px;
						margin: 0 auto;
					}
				}

				.code {
					padding: 10rpx;
					text-align: center;
				}
			}
		}
	
		
		/* 操作按钮栏 */
		.action-bar {
			width: 100%;
			position: fixed;
			bottom: 15rpx;
			left: 0;
			display: flex;
			justify-content: center;
			padding: 0 24rpx;
			box-sizing: border-box;
		}
		
		.action-bar button {
			width: 100%;
			border-radius: 8rpx;
			height: 80rpx;
			line-height: 80rpx;
			color: #fff;
			background:#E61C2C;
		}
		
		.popup-container {
			background-color: #fff;
			border-top-left-radius: 24rpx;
			border-top-right-radius: 24rpx;
			padding: 30rpx 24rpx;
			margin:0 20rpx;
			box-sizing: border-box;
		}
		
		.popup-title {
			font-size: 32rpx;
			font-weight: 600;
			color: #333;
			margin-bottom: 30rpx;
		}
		
		.pay-type-list {
			margin-bottom: 40rpx;
		}
		
		.pay-type-item {
			display: flex;
			align-items: center;
			padding: 24rpx;
			border-bottom: 1px solid #f5f5f5;
		}
	
		.pay-icon {
			width: 56rpx;
			height: 56rpx;
			margin-right: 20rpx;
		}
		
		.pay-name {
			flex: 1;
			font-size: 28rpx;
			color: #333;
			display: flex;
			flex-direction: column;
			gap: 8rpx;
		}
		
		.pay-name text {
			font-size: 24rpx;
			color: #666;
		}
		
		.available {
			color: #f53f3f;
			font-weight: 600;
			margin-left: 10rpx;
		}
		
		.pay-radio {
			width: 32rpx;
			height: 32rpx;
		}
		
		.popup-buttons {
			display: flex;
			gap: 20rpx;
		}
		
		.cancel-btn,
		.confirm-btn {
			flex: 1;
			height: 72rpx;
			line-height: 72rpx;
			font-size: 28rpx;
			border-radius: 12rpx;
			border: none;
		}
		
		.cancel-btn {
			background-color: #f5f5f5;
			color: #333;
		}
		
		.confirm-btn {
			background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
			color: #fff;
		}
		
		.confirm-btn.disabled {
			opacity: 0.8;
		}
		
	}
</style>