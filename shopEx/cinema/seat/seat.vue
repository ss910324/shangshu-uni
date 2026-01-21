<template>
	<view class="seat-content flex">
		<!-- 使用自定义导航栏组件 -->
		<view class="flex flex-1" v-if="moviesData" style="flex-direction: column;">
			<view class="top flex">
				<view class="item flex aItem-center" v-for="(item, index) in priceList" :key="index">
					<view class="bar">
						<image :src="item.icon" mode="aspectFill"></image>
					</view>
					<view class="text">¥{{ getCommissionPrice(item.price) }}</view>
				</view>
			</view>
			<view class="movies-wrapper flex flex-1">
				<view class="movies-info">
					<view class="name">荧幕中央</view>
					<view class="det">{{ moviesData.hall }}</view>
				</view>

				<view class="flex-1" style="position: relative;">
					<scroll-view scroll-y="true" scroll-x="true" show-scrollbar="false">
						<view class="seat-wrapper">
							<view class="seat-list" :style="{width: sceneWidth + 'px'}">
								<view class="rows" v-for="(item, index) in seatList" :key="index"
									:style="{width: sceneWidth + 'px'}">
									<view class="cols" v-for="(aitem, aindex) in item.columns" :key="index+'-'+aindex">
										<view class="bar" v-if="aitem.type == 1">
											<image :src="aitem.selected" mode="aspectFill"
												v-if="aitem.state == 1 && aitem.status"
												@click="onSelectSeat(index, aindex)"></image>
											<image :src="aitem.select" mode="aspectFill"
												v-else-if="aitem.state == 1 && !aitem.status"
												@click="onSelectSeat(index, aindex)"></image>
											<image :src="aitem.unselect" mode="aspectFill" v-else></image>
										</view>
										<view class="bar double" v-else-if="aitem.type == 2">
											<image :src="aitem.selected" mode="aspectFill"
												v-if="aitem.state == 10 && aitem.status"
												@click="onSelectSeat(index, aindex)"></image>
											<image :src="aitem.select" mode="aspectFill"
												v-else-if="aitem.state == 10 && !aitem.status"
												@click="onSelectSeat(index, aindex)"></image>
											<image :src="aitem.unselect" mode="aspectFill" v-else></image>
										</view>
										<view class="bar" v-else></view>
									</view>
								</view>
							</view>
						</view>
					</scroll-view>
					<view class="line">
						<view class="line-bar" v-for="(item, index) in seatList" :key="index">{{ item.rowsNum || ' ' }}
						</view>
					</view>
				</view>
			</view>
			<view class="bottom flex">
				<view class="item flex aItem-center">
					<view class="bar">
						<image :src="imgUrl + '/upload/three/icon-seat-select.png'" mode="aspectFill">
						</image>
					</view>
					<view class="text">可选</view>
				</view>
				<view class="item flex aItem-center">
					<view class="bar">
						<image :src="imgUrl + '/upload/three/icon-seat-unselect.png'" mode="aspectFill">
						</image>
					</view>
					<view class="text">已售</view>
				</view>
				<view class="item flex aItem-center">
					<view class="bar double">
						<image  :src="imgUrl +  '/upload/three/icon-seat-double-select.png'"
							mode="aspectFill"></image>
					</view>
					<view class="text">情侣座</view>
				</view>
				<view class="item flex aItem-center">
					<view class="bar double">
						<image :src="imgUrl +   '/upload/three/icon-seat-double-unselect.png'"
							mode="aspectFill"></image>
					</view>
					<view class="text">已售</view>
				</view>
			</view>
			<view class="movies-details">
				<view class="con flex">
					<view class="img">
						<image :src="moviesData.postImageUrl" mode="aspectFill"></image>
					</view>
					<view class="demo">
						<view class="name ellipsis">
							{{ moviesData.movieName }} <text>{{ moviesData.filmType }}</text>
						</view>
						<view class="det">{{ moviesData.hall }}</view>
						<view class="det">{{ moviesData.showTime }}</view>
						<view class="det">已选择：
							<text class="seat" v-for="(item, index) in selectedList" :key="index">
								{{ showSeat(item) }}
							</text>
						</view>
						<view class="price-box">
							<text class="normal-price">¥{{ normalPrice }}</text>
						</view>
					</view>
				</view>
				<view class="bottom">
					<button @click="onConfirmSeat">确认座位</button>
				</view>
			</view>
		</view>
		<view class="dialog-details" v-if="isShowDialog">
			<view class="mask" @click="onCancelPay"></view>
			<view class="dialog-wrapper">
				<view class="movies-close">
					<uni-icons type="closeempty" size="24" @click="isShowDialog = false"></uni-icons>
				</view>
				<view class="movies-details">
					<view class="con flex">
						<view class="img">
							<image :src="moviesData.postImageUrl" mode="aspectFill"></image>
						</view>
						<view class="demo">
							<view class="name ellipsis">
								{{ moviesData.movieName }} <text>{{ moviesData.filmType }}</text>
							</view>
							<view class="det">{{ moviesData.hall }}</view>
							<view class="det">{{ moviesData.showTime }}</view>
							<view class="det">已选择：<text v-for="(item, index) in selectedList"
									:key="index">{{ showSeat(item) }}</text></view>
						</view>
					</view>
				</view>
				<view class="order-item">
					<uni-icons type="close" size="16" color="#f00"></uni-icons>
					<text>不支持改签、退票等功能</text>
				</view>
				<view class="order-item">
					<uni-forms ref="form" :modelValue="formData" label-position="top" label-width="120">
						<uni-forms-item label="联系人手机号" required>
							<uni-easyinput v-model="formData.phone" type="number" maxlength="11" placeholder="请输入联系人手机号"
								:clearable="false" />
						</uni-forms-item>
					</uni-forms>
				</view>
				<PayForm :pay_type="pay_type" :balance="balance" @onSelectPayType="onSelectPayType" />
				<view class="bottom">
					<button @click="onExchange">确认支付</button>
				</view>
			</view>
		</view>
		<view v-if="isShowAgreement">
			<view class="mask"></view>
			<view class="agreement-wrapper">
				<view class="title">温馨提示</view>
				<view class="content">
					<view class="item" v-for="(item, index) in agreementList" :key="index">{{item}}</view>
				</view>
				<view class="bottom">
					<view class="btn" @click="onAgree">我已知晓并接受</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import PayForm from '../../components/PayForm/PayForm.vue';
	const app = getApp();
	import {
		baseURL
	} from '@/common/comUrl.js'
	export default {
		components: {
			PayForm
		},
		data() {
			return {
				imgUrl: baseURL,
				ajaxFlag: true,
				title: "", //页面标题
				sessionId: "", //场次id
				date: "",
				pic: "",
				cinemaId: "", // 影院ID
				cinemaCode: "", // 影院ID
				movieId: "", // 影片ID
				movieCode: "", // 影片Code
				lat: '',
				lng: '',
				moviesData: null,
				seatList: [],
				priceList: [],
				selectedList: [],
				agreementList: [],
				sceneWidth: 0,
				size: 24,
				gap: 10,
				isShowDialog: false,
				isShowAgreement: false,
				coupon_list: [],
				diamondPrice: 0,
				goldPrice: 0,
				normalPrice: 0,
				icons: [
					'/upload/three/icon-seat-state11.png',
					'/upload/three/icon-seat-state12.png',
					'/upload/three/icon-seat-state13.png',
					'/upload/three/icon-seat-state14.png',
					'/upload/three/icon-seat-state15.png'
				],
				formData: {
					phone: ''
				},

				balance: 0,
				pay_type: 1
			}
		},
		onLoad(options) {
			console.log('options', options)
			this.sessionId = options.sessionId || "";
			this.date = options.date || "";
			this.cinemaId = options.cinemaId || "";
			this.cinemaCode = options.cinemaCode || "";
			this.movieId = options.movieId || "";
			this.movieCode = options.movieCode || "";
			this.lat = options.lat || '';
			this.lng = options.lng || '';
			if (uni.getStorageSync("pic")) {
				this.pic = uni.getStorageSync("pic");
				uni.removeStorageSync("pic")
			}
			this.getMovieSession();
			// this.movienotice();
			this.formData.phone = uni.getStorageSync('threephone') || '';
		},
		methods: {
			onAgree() {
				this.isShowAgreement = false;
			},
			onConfirmSeat() {
				this.isShowDialog = true;
				this.getBalance()
			},
			onCancelPay() {
				this.isShowDialog = false;
			},
			getSceneWidth(cols) {
				this.sceneWidth = (this.size + this.gap) * cols + this.gap;
			},
			onSelectSeat(index, aindex) {
				const findIndex = this.selectedList.findIndex(item => item === ((index + 1) + ":" + (aindex + 1)))
				console.log('findIndex', findIndex)
				if (findIndex !== -1) {
					if (this.seatList[index].columns[aindex].type === 2) {
						// 情侣座
						this.$set(this.seatList[index].columns[aindex], 'status', false)
						this.selectedList.splice(findIndex, 1);
						this.selectedList.splice(findIndex, 1);
					} else {
						// 普通座
						this.$set(this.seatList[index].columns[aindex], 'status', false)
						this.selectedList.splice(findIndex, 1);
					}
				} else {
					if (this.seatList[index].columns[aindex].type === 2) {
						// 情侣座
						this.selectedList.push((index + 1) + ":" + (aindex + 1))
						this.selectedList.push((index + 1) + ":" + (aindex + 2))
						this.$set(this.seatList[index].columns[aindex], 'status', true)
					} else {
						// 普通座
						this.selectedList.push((index + 1) + ":" + (aindex + 1))
						this.$set(this.seatList[index].columns[aindex], 'status', true)
					}

				}
				console.log('selectedList', this.selectedList)
				this.getPrice();
			},
			onSelectPayType(type) {
				if (type === this.pay_type) return
				this.pay_type = type
			},
			onExchange() {
				this.movieorder();
			},
			getMovieSession() {
				const that = this
				app.post('three.ApiMovie/getMovieSession', {
					cinemaId: this.cinemaCode,
					movieId: this.movieId,
					movieCode: this.movieCode,
					sessionId: this.sessionId
				}, res => {
					if (res.code === 200) {
						that.moviesData = res.data;

						that.title = that.moviesData.cinemaName;

						that.priceList = that.moviesData.areaPriceList || []
						that.priceList.forEach((item, index) => {
							that.$set(item, 'icon', that.imgUrl + that.icons[index])
						})
						let length = 0;
						that.moviesData.seatSection.seatRows.forEach(item => {
							length = Math.max(length, item.columns.length)
							item.columns.forEach(aitem => {
								if (aitem.type == 1) {
									// 普通座位
									if (aitem.state == 1) {
										// 可售
										const priceIndex = that.priceList.findIndex(priceObj =>
											priceObj.areaId === aitem.areaId);
										if (priceIndex !== -1) {
											that.$set(aitem, 'select', that.priceList[priceIndex]
												.icon)
											that.$set(aitem, 'selected',
												that.imgUrl + '/upload/three/icon-seat-selected.png'
												)
											that.$set(aitem, 'sectionPrice', that.priceList[
												priceIndex].price)
											that.$set(aitem, 'originPrice', that.priceList[
												priceIndex].originPrice)
										}
									} else {
										that.$set(aitem, 'unselect',
											that.imgUrl + '/upload/three/icon-seat-unselect.png'
											)
									}
								}
								if (aitem.type == 2) {
									// 情侣座位左侧
									if (aitem.state == 1) {
										// 可售
										const priceIndex = that.priceList.findIndex(priceObj =>
											priceObj.areaId === aitem.areaId);
										if (priceIndex !== -1) {
											that.$set(aitem, 'select',
											that.imgUrl + '/upload/three/icon-seat-double-select.png'
												)
											that.$set(aitem, 'selected',
											that.imgUrl + '/upload/three/icon-seat-double-selected.png'
												)
											that.$set(aitem, 'sectionPrice', that.priceList[
												priceIndex].price)
											that.$set(aitem, 'originPrice', that.priceList[
												priceIndex].originPrice)
										}
									} else {
										that.$set(aitem, 'unselect',
										that.imgUrl + '/upload/three/icon-seat-double-unselect.png'
											)
									}
								}

								if (aitem.type == 3) {
									// 情侣座位右侧
									if (aitem.state == 1) {
										// 可售
										const priceIndex = that.priceList.findIndex(priceObj =>
											priceObj.areaId === aitem.areaId);
										if (priceIndex !== -1) {
											that.$set(aitem, 'sectionPrice', that.priceList[
												priceIndex].price)
											that.$set(aitem, 'originPrice', that.priceList[
												priceIndex].originPrice)
										}
									}
								}
							})
						})
						that.seatList = that.moviesData.seatSection.seatRows
						console.log('seatList', this.seatList)
						that.getSceneWidth(length);
					}
				})
			},
			/**
			 * 下单接口
			 */
			movieorder() {
				if (this.selectedList.length === 0) {
					uni.showToast({
						icon: "none",
						title: "请选择座位"
					})
					return
				}
				// 手机号码正则表达式
				const phoneRegex = /^1[3-9]\d{9}$/;
				if (this.formData.phone === '') {
					uni.showToast({
						icon: 'none',
						title: '请输入手机号码'
					})
					return
				}
				if (!phoneRegex.test(this.formData.phone)) {
					uni.showToast({
						icon: 'none',
						title: '请输入有效的手机号码'
					})
					return
				} else {
					uni.setStorageSync('threephone', this.formData.phone)
				}
				let seatNames = ''
				let seats = []
				this.selectedList.forEach(item => {
					let arr = item.split(':');
					let row = arr[0] - 1;
					let col = arr[1] - 1;
					seatNames += this.seatList[row].columns[col].seatName + ','
					seats.push({
						seatNames: this.seatList[row].columns[col].seatName,
						price: this.seatList[row].columns[col].sectionPrice,
						originPrice: this.seatList[row].columns[col].originPrice
					})
				})
				const data = {
					cinemaCode: this.cinemaCode,
					movieCode: this.movieCode,
					cityName: app.globalData.city || '',
					cinemaName: this.moviesData.cinemaName,
					posterUrl: this.moviesData.postImageUrl,
					hallName: this.moviesData.hall,
					movieName: this.moviesData.movieName,
					seatNames: seatNames.substr(0, seatNames.length - 1),
					switchSeat: true,
					sessionBeginTime: this.moviesData.showTime,
					originPrice: this.moviesData.originPrice,
					fastTicket: false,
					userMobile: this.formData.phone,
					seats,
					pay_type: this.pay_type,
					cinameAddress: this.moviesData.cinemaAddress,
					lat: this.lat,
					lng: this.lng,
					province: uni.getStorageSync('province') || '',
					city: uni.getStorageSync('city') || '',
					district: uni.getStorageSync('district') || ''
				}
				console.log('movieorder ===> ', JSON.stringify(data))
				if (!this.ajaxFlag) return;
				this.ajaxFlag = false;
				uni.showLoading()
				app.post('three.ApiMovie/movieOrder', data, res => {
					uni.hideLoading()
					this.ajaxFlag = true;
					if (res.code === 200) {
						if (this.pay_type === 1) {
							this.pay(res.data)
						} else {
							uni.showToast({
								icon: "success",
								title: "支付成功"
							})
							this.getMovieData()
						}
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
					}
				})
			},
			pay(data) {
				uni.requestPayment({
					timeStamp: data.timeStamp,
					nonceStr: data.nonceStr,
					package: data.package,
					signType: data.signType,
					paySign: data.paySign
				}).then(res => {
					console.log('requestPayment', res)
					let isPaymentSuccess = false
					if (Array.isArray(res)) {
						res.forEach(item => {
							if (item && item.errmessage === 'requestPayment:ok') {
								isPaymentSuccess = true
							}
						})
					}
					if (isPaymentSuccess) {
						uni.showToast({
							icon: "success",
							title: "支付成功"
						})
						this.getMovieData()
					} else {
						uni.showToast({
							icon: "none",
							title: "支付失败"
						})
					}
				}).catch(err => {
					uni.showToast({
						icon: "none",
						title: "支付失败"
					})
				})
			},
			movienotice() {
				request("/movienotice", "post").then(res => {
					if (res.data.code === 200) {
						this.agreementList = res.data.data || [];
						if (this.agreementList.length > 0) {
							this.isShowAgreement = true;
						}
					}
				})
			},
			showSeat(data) {
				const arr = data.split(':');
				return this.seatList[arr[0] - 1].columns[arr[1] - 1].seatName
			},
			getPrice() {
				let price = 0;
				console.log('selectedList===>', this.selectedList)
				this.selectedList.forEach(item => {
					let arr = item.split(':');
					price += Number(this.seatList[arr[0] - 1].columns[arr[1] - 1].sectionPrice) * Number(this
						.moviesData.commission);
				})
				this.normalPrice = price.toFixed(2);
			},
			getCommissionPrice(price) {
				return Number(Number(price) * Number(this.moviesData.commission)).toFixed(2)
			},
			getMovieData() {
				setTimeout(() => {
					let selectedList = [];
					console.log('selectedList', this.selectedList)
					this.selectedList.forEach(item => {
						let arr = item.split(':');
						let row = arr[0] - 1;
						let col = arr[1] - 1;
						selectedList.push(row + ':' + col);
					})
					const data = {
						pic: this.pic,
						movieName: this.moviesData.movieName,
						hallName: this.moviesData.hall,
						showDate: this.moviesData.showDate,
						showTime: this.moviesData.showTime,
						selectedList,
						lat: this.lat,
						lng: this.lng,
						cinemaName: this.moviesData.cinemaName,
						cinemaAddress: this.moviesData.cinemaAddress,
						totalPrice: this.normalPrice
					}
					uni.setStorageSync("orderInfo", JSON.stringify(data));
					uni.redirectTo({
						url: "/shopEx/cinema/exchangeSuccessful/exchangeSuccessful"
					})
				}, 2000)
			},
			getBalance() {
				app.post('/api/member/getBalance', {}, res => {
					if (res.code === 200) {
						this.balance = res.data || 0
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
					}
				})
			}
		}
	}
</script>
<style>
::v-deep .seat-content .uni-select {
	border: none;
	}
</style>
<style lang="scss" scoped>
	.seat-content {
		height: 100vh;
		flex-direction: column;

		.top {
			padding: 5px 10px;
			justify-content: center;

			.item {
				padding: 5px 10px;

				.bar {
					width: 22px;
					height: 22px;
					margin: 0 auto;

					image {
						display: block;
						width: 22px;
						height: 22px;
					}
				}

				.text {
					padding-left: 5px;
					color: #666666;
					font-size: 12px;
				}
			}
		}

		.bottom {
			padding: 5px 10px;
			justify-content: center;

			.item {
				padding: 5px 10px;

				.bar {
					width: 22px;
					height: 22px;

					image {
						display: block;
						width: 22px;
						height: 22px;
					}

					&.double {
						width: 50px;
						height: 22px;

						image {
							display: block;
							width: 50px;
							height: 22px;
						}
					}
				}

				.text {
					padding-left: 5px;
					color: #666666;
					font-size: 12px;
				}
			}
		}

		.movies-info {
			padding: 5px 10px;
			text-align: center;
			background-color: #e5e5e5;
			border-bottom-left-radius: 50rpx;
			border-bottom-right-radius: 50rpx;
			font-size: 13px;
		}

		.movies-details {
			padding: 20rpx;
			background-color: white;

			.img {
				width: 200rpx;
				height: 250rpx;
				border-radius: 6px;
				overflow: hidden;

				image {
					width: 200rpx;
					height: 250rpx;
					display: block;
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

					.seat {
						display: inline-block;
						color: #FF8F3E;
						font-size: 13px;
						padding-right: 10px;
					}
				}

				.price-box {
					padding-top: 14rpx;
					color: #666666;
					font-size: 13px;

					.normal-price {
						padding-right: 10px;
						color: #FF4C4C;
						font-size: 14px;
					}
				}
			}

			.bottom {
				padding: 20rpx;

				button {
					color: white;
					line-height: 44px;
					border-radius: 22px;
					font-size: 14px;
					background-color: #FF8F3E;
				}
			}
		}

		.seat-list {
			padding: 20px 30px;
			margin: 0 auto;

			.rows {
				display: flex;
				justify-content: center;
			}

			.cols {
				padding: 5px;

				.bar {
					width: 22px;
					height: 22px;

					image {
						display: block;
						width: 22px;
						height: 22px;
					}

					&.double {
						width: 50px;
						height: 22px;

						image {
							display: block;
							width: 50px;
							height: 22px;
						}
					}
				}
			}
		}

		.movies-wrapper {
			flex-direction: column;

			scroll-view {
				height: 100%;
				padding: 20rpx 0;
				box-sizing: border-box;

				.seat-wrapper {
					display: flex;
					height: 100%;
					align-items: center;
				}

				canvas {
					margin: 0 auto;
					position: relative;
					z-index: 0;
				}
			}
		}

		.order-item {
			padding: 20rpx;

			&.p5 {
				padding-top: 10rpx;
				padding-bottom: 10rpx;
			}

			.card-box {
				padding: 0 20rpx;
				border: 1px solid #e5e5e5;
				margin-top: 10rpx;
				border-radius: 3px;

				.lab {
					font-size: 13px;
				}
			}
		}

		.dialog-wrapper {
			position: fixed;
			bottom: 0;
			left: 0;
			right: 0;
			background-color: white;
			z-index: 10;
			border-top-right-radius: 20rpx;
			border-top-left-radius: 20rpx;
			.movies-close{
				padding-top: 20rpx;
				padding-right: 20rpx;
				display: flex;
				justify-content: flex-end;
			}
			.pay-form-content {
				margin-top: 10px;
				background-color: #FFFFFF;
			}

			.bottom {
				padding: 20rpx;

				button {
					color: white;
					line-height: 44px;
					border-radius: 22px;
					font-size: 14px;
					background-color: #FF8F3E;
				}
			}
		}

		.line {
			width: 20px;
			position: absolute;
			left: 5px;
			top: 50%;
			background-color: #e5e5e5;
			border-radius: 10px;
			transform: translateY(-50%);

			.line-bar {
				text-align: center;
				height: 32px;
				line-height: 32px;
				font-size: 13px;
			}

			&::after {
				content: "排";
				width: 20px;
				text-align: center;
				font-size: 13px;
				position: absolute;
				bottom: -20px;
				left: 0;
			}
		}

		.agreement-wrapper {
			position: fixed;
			width: 70%;
			top: 50%;
			left: 50%;
			z-index: 10;
			background-color: white;
			border-radius: 6px;
			padding: 10px;
			transform: translate(-50%, -50%);

			.title {
				font-size: 15px;
				text-align: center;
				padding-bottom: 10px;
			}

			.item {
				font-size: 13px;
				text-align: justify;
				line-height: 1.8em;
			}

			.bottom {
				padding: 10px 20px;

				.btn {
					line-height: 40px;
					color: white;
					text-align: center;
					background-color: #FF8F3E;
					border-radius: 20px;
				}
			}
		}
	}
	.mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
		z-index: 9;
		}
</style>