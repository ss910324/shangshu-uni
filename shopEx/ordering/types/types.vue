<template>
	<view class="ordering-types" :class="{ 'lock-scroll': isShowCartDialog}">
		<view class="order-header">
			<view class="background">
				<image :src="bgUrl" mode="widthFix"></image>
			</view>
			<view class="location-container" v-if="shopData">
				<view class="con flex" @click="onGuide">
					<view class="left_img">
						<image class="img" v-if="brandCode == 'MDL'" :src="imgUrl + '/upload/tiao/mdl_icon.png'"
							mode="">
						</image>
						<image class="img" v-if="brandCode == 'Kfc'" :src="imgUrl + '/upload/tiao/kdj_icon.png'"
							mode="">
						</image>
						<image class="img" v-if="brandCode == 'XBK'" :src="imgUrl + '/upload/tiao/xbk_icon.png'"
							mode="">
						</image>
						<image class="img" v-if="brandCode == 'RXKF'" :src="imgUrl + '/upload/tiao/rx_icon.png'"
							mode="">
						</image>
						<image class="img" v-if="brandCode == 'NXDC'" :src="imgUrl + '/upload/tiao/nx_icon.png'"
							mode="">
						</image>
						<image class="img" v-if="brandCode == 'KD'" :src="imgUrl + '/upload/tiao/kd_icon.png'" mode="">
						</image>
					</view>
					<view class="demo">
						<view class="name ellipsis">{{ shopData.shopName }}</view>
						<view class="address ellipsis">{{ shopData.address }}</view>
						<view class="time ellipsis" v-if="shopData.openTime && shopData.closeTime">
							{{ formatTime(shopData.openTime) }}-{{ formatTime(shopData.closeTime) }}
						</view>
					</view>
				</view>
			</view>

		</view>

		<view style="height:324px;"></view>

		<view class="content">
			<view class="nav-left">
				<view class="con">
					<view class="item" v-for="(item, index) in list" :key="index" @click="onTab(index)">
						<text :class="currentIndex === index ? 'active' : ''" :style="{
      '--brand-color': getBrandColor(brandCode).bg,  
    }">{{ item.topName }}</text>
					</view>
				</view>
			</view>
			<view class="content-right">
				<view class="wrapper" v-for="(item, index) in list" :key="index">
					<view class="title">{{ item.topName }}</view>
					<view class="list">
						<view class="item flex" v-for="(aitem, aindex) in item.menuVoList" :key="aitem.productId">
							<view class="img">
								<image :src="aitem.imageUrl"></image>
							</view>
							<view class="demo">
								<view class="name">{{ aitem.nameCn }}</view>
								<view class="bottom flex">
									<view class="price">
										<text class="xj">¥{{aitem.priceHead}}</text>
										<!--  → 原价的30% -->
										<text
											class="yj">¥{{ ((Number(aitem.price) || 0) * (1 + Number(aitem.commission) / 100)).toFixed(2) }}</text>
									</view>
									<view class="btn" v-if="aitem.menuFlag === 'C'" @click="onShowRuleDialog(aitem)"
										:style="{
            backgroundColor: getBrandColor(brandCode).bg,
            color: getBrandColor(brandCode).text
          }">选规格
									</view>
									<view class="btn" v-else @click="addCart(aitem)" :style="{
            backgroundColor: getBrandColor(brandCode).bg,
            color: getBrandColor(brandCode).text
          }">添加</view>
								</view>
							</view>
						</view>
					</view>
				</view>

			</view>

		</view>
		<uni-load-more :status="menuLoading ? 'loading' : 'noMore'"></uni-load-more>

		<view v-if="isShowCartDialog">
			<view class="mask" @click="isShowCartDialog = false"></view>
			<view class="ordering-cart-dialog">
				<view class="wrapper">
					<view class="top flex aItem-center">
						<view class="title flex-1">已选{{ cartTotalNumber }}件商品</view>
						<view class="close flex aItem-center" @click="clearCart">
							<uni-icons type="trash" size="18"></uni-icons>
							<text style="display: inline-block;vertical-align: middle;margin-top: 0px;">清空</text>
						</view>
					</view>
					<view class="content">
						<view class="item flex aItem-center" v-for="(item, index) in cartList" :key="index">
							<view class="img">
								<image :src="item.imageUrl" mode="aspectFill"></image>
							</view>
							<view class="demo flex-1">
								<view class="name">{{ item.productName }}</view>
								<view class="det" v-if="item.config">
									{{ item.config }}
								</view>
								<view class="bottom flex aItem-center">
									<view class="price flex-1">¥{{ item.selPrice }}</view>
									<view class="minus-num-plus flex aItem-center">
										<view class="minus">
											<uni-icons type="minus" size="30" :color="getBrandColor(brandCode).bg"
												@click="onMinus(index)"></uni-icons>
										</view>
										<view class="num">{{ item.quantity }}</view>
										<view class="plus">
											<uni-icons type="plus-filled" size="30" :color="getBrandColor(brandCode).bg"
												@click="onPlus(index)"></uni-icons>
										</view>
									</view>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="count-navbar" v-if="cartTotalNumber > 0">
			<view class="navbar flex aItem-center">
				<view class="icon-price flex-1 flex aItem-center">
					<view class="icon" @click="onCart">
						<image src="https://api.ylyw.store/static/icon-cart.png" mode="aspectFill"></image>
						<view class="nums">{{ cartTotalNumber }}</view>
					</view>
					<view class="price flex-1">¥{{ cartTotalPrice}}</view>
				</view>
				<view class="btn" @click="onPay" :style="{
            backgroundColor: getBrandColor(brandCode).bg,
            color: getBrandColor(brandCode).text
          }">去结算</view>
			</view>
		</view>
		<view style="height: 120px;"></view>
	</view>
</template>

<script>
	import {
		nav
	} from '../../common/utils';

	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	export default {
		data() {
			return {
				imgUrl: baseURL,
				ajaxFlag: true,

				shopsId: '',
				brandCode: '',
				title: '',
				shopName: '',
				bgUrl: '',

				shopData: null,

				shopInfo: null, // 商品规格 详情内容

				scrollTop: 0,
				currentIndex: 0,
				list: [],
				heightList: [],
				nums: 1,

				cartList: [],
				cartTotalNumber: 0,
				cartTotalPrice: 0,

				isShowCartDialog: false,
				menuLoading: false // 菜单加载状态
			}
		},

		onLoad(options) {
			console.log('options', options)
			this.brandCode = options.brandCode || '' // 品牌id
			this.title = options.name || ''
			this.bgUrl = options.bgUrl || ''

			if (uni.getStorageSync('shopData')) {
				this.shopData = JSON.parse(uni.getStorageSync('shopData'))
				this.shopsId = this.shopData.shopsId || '' // 店铺id
				this.shopName = this.shopData.shopName || ''
				uni.removeStorageSync('shopData')
			}
			this.getMenus()

			setTimeout(() => {
				this.getTypeHeight()
			}, 2000)
		},
		onShow() {
			this.getCartList()
		},
		onPageScroll(event) {
			let scrollTop = event.scrollTop
			let scrollArr = this.heightList
			if (scrollTop >= scrollArr[scrollArr.length - 1]) {
				return
			} else {
				for (let i = 0; i < scrollArr.length; i++) {
					if (scrollTop >= 0 && scrollTop < scrollArr[0]) {
						this.currentIndex = 0;
					} else if (scrollTop >= scrollArr[i - 1] && scrollTop < scrollArr[i]) {
						this.currentIndex = i
					}
				}
			}
		},
		methods: {
			formatTime(time) {
				const timeStr = time;
				return timeStr.split("T")[1].slice(0, 5);

			},
			// 获取品牌对应的颜色配置
			getBrandColor(brandCode) {
				// 5个品牌的颜色配置
				const brandColors = {
					'MDL': {
						bg: '#FFCC00',
						text: '#A80000',
						title: '#FFCC00'
					},
					'Kfc': {
						bg: '#D4242A',
						text: '#FFFFFF',
						title: '#D4242A'
					},
					'XBK': {
						bg: '#145C3E',
						text: '#FFFFFF',
						title: '#145C3E'
					},
					'RXKF': {
						bg: '#212878',
						text: '#FFFFFF',
						title: '#212878'
					},
					'NXDC': {
						bg: '#9FC823',
						text: '#FFFFFF',
						title: '#9FC823'
					},
					'KD': {
						bg: '#921F30',
						text: '#FFFFFF',
						title: '#921F30'
					}
				}
				// 默认颜色配置
				return brandColors[brandCode] || {
					bg: '#6639a6',
					text: '#FFFFFF'
				}
			},
			// 选择分类
			onTab(index) {
				this.currentIndex = index;
				if (index === 0) {
					uni.pageScrollTo({
						scrollTop: 0,
						duration: 200
					})
				} else {
					uni.pageScrollTo({
						scrollTop: this.heightList[index - 1],
						duration: 200
					})
				}
			},
			// 显示规格弹窗
			onShowRuleDialog(shopData) {
				console.log('shopData ===>', shopData)
				uni.setStorageSync('shopData', JSON.stringify(shopData))
				uni.navigateTo({
					url: "/shopEx/ordering/details/details?shopsId=" + this.shopsId + '&brandCode=' + this
						.brandCode + '&bgUrl=' + this.bgUrl + '&shopName=' + this.shopName
				})
			},
			// 加入购物车
			addCart(shopData) {
				const data = {
					brandCode: this.brandCode,
					shopId: this.shopsId,
					shopName: this.shopName,

					productId: shopData.productId,
					imageUrl: shopData.imageUrl,
					productName: shopData.nameCn,
					config: "",
					menuFlag: shopData.menuFlag ? shopData.menuFlag : 'A', //无规格商品传固定A
					quantity: 1,
					priceHead: shopData.priceHead,
					price: shopData.price,
					oPrice: shopData.price, //原价（加了规格的price）
					selPrice: shopData.priceHead, //现现售价（加了规格的price）
					selected: [],
					sales: shopData.sales,
					commission: shopData.commission,
				}
				if (!this.ajaxFlag) return
				this.ajaxFlag = false
				app.post('three.ApiFood/cartAdd', data, (res) => {
					this.ajaxFlag = true
					if (res.code === 200) {
						uni.showToast({
							icon: 'success',
							title: '加入购物车成功！'
						})
						this.getCartList()
					} else {
						uni.showToast({
							icon: 'none',
							title: '加入购物车失败！'
						})
					}
				})
			},
			onMinus(index) {
				if (!this.ajaxFlag) return
				this.ajaxFlag = false

				const data = this.cartList[index]
				this.editCart(data.id, 2)
			},
			onPlus(index) {
				if (!this.ajaxFlag) return
				this.ajaxFlag = false

				const data = this.cartList[index]
				this.editCart(data.id, 1)
			},
			onPay() {
				if (app.globalData.realAuthInfo &&
					(app.globalData.realAuthInfo.is_realname === 0 ||
						app.globalData.realAuthInfo.is_realname === undefined ||
						app.globalData.realAuthInfo.is_realname === null
					)) {
					uni.showModal({
						title: '提示',
						content: '请先完成实名认证',
						confirmText: '去认证',
						cancelText: '暂不',
						success: (res) => {
							if (res.confirm) {
								// 用户点击确定按钮
								uni.navigateTo({
									url: '/my/my/setrealname',
									success: () => {
										console.log('成功跳转到实名认证页面');
									},
									fail: (err) => {
										console.error('跳转失败:', err);
										uni.showToast({
											title: '跳转失败，请稍后再试',
											icon: 'none'
										});
									}
								});
							}
						}
					});
					return;
				}
				if (this.cartList.length === 0) return
				uni.setStorageSync('orderingPayInfo', JSON.stringify(this.cartList))
				uni.navigateTo({
					url: "/shopEx/ordering/pay/pay?brandCode=" + this.brandCode
				})
			},
			onCart() {
				this.isShowCartDialog = true
			},
			onGuide() {
				nav(this.shopData.lat, this.shopData.lng, this.shopData.shopName, this.shopData.address)
			},
			getTypeHeight() {
				// 获取每个锚点块的高度
				let query = uni.createSelectorQuery()
				let heightArr = []
				let h = 0
				query.selectAll('.wrapper').boundingClientRect((react) => {
					react.forEach((res) => {
						h += res.height
						heightArr.push(h)
					})
					this.heightList = heightArr
					console.log('heightList', this.heightList)
				}).exec()
			},
			/**
			 * 获取商品列表
			 */
			getMenus() {
				this.menuLoading = true
				app.post('three.ApiFood/getMenus', {
					shopId: this.shopsId,
					shopType: this.brandCode
				}, res => {
					this.menuLoading = false
					if (res.code === 200) {
						this.list = res.data || []
					}
				})
			},
			getCartList() {
				app.post('three.ApiFood/cartList', {
					brandCode: this.brandCode,
					shopId: this.shopsId
				}, res => {
					console.log(res)
					if (res.code === 200) {
						this.cartList = res.data || []
						this.cartTotalNumber = 0
						this.cartTotalPrice = 0
						this.cartList.forEach(item => {
							this.cartTotalNumber += item.quantity
							this.cartTotalPrice = (Number(this.cartTotalPrice) + Number((item.selPrice *
								item.quantity))).toFixed(2)
						})
					} else {
						uni.showToast({
							icon: 'none',
							title: res.data.message
						})
					}
				})
			},
			/**
			 * 编辑购物车
			 */
			editCart(id, type) {
				app.post('three.ApiFood/cartEdit', {
					id,
					type
				}, res => {
					this.ajaxFlag = true
					if (res.code === 200) {
						this.getCartList()
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message || '修改数量失败'
						})
					}
				}).catch(() => {
					// 接口报错时解锁，避免锁死
					this.ajaxFlag = true;
					uni.showToast({
						icon: 'none',
						title: '网络异常，修改失败'
					});
				});
			},
			clearCart() {
				if (!this.ajaxFlag) return
				this.ajaxFlag = false // 锁上操作，防止重复请求
				app.post('three.ApiFood/cartClear', {
					userId: app.globalData.uid,
					brandCode: this.brandCode,
					shopId: this.shopsId
				}, res => {
					this.ajaxFlag = true
					if (res.code === 200) {
						uni.showToast({
							icon: 'success',
							title: '清空购物车成功！'
						})
						this.getCartList()
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
					}
				}).catch(() => {
					// 额外保险：接口报错时也解锁，避免永久锁死
					this.ajaxFlag = true;
					uni.showToast({
						icon: 'none',
						title: '网络异常，清空失败'
					});
				});

			},
		}
	}
</script>
<style>
	page {
		height: 100%;
		background-color: white;
	}
</style>
<style lang="scss" scoped>
	.mask {
		position: fixed;
		width: 100%;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 998;
		background: rgba(0, 0, 0, .6);
		transition: all .3s ease;
	}



	.ordering-types {
		// background-color: white;
		width: 100%;
		min-height: 100vh;
		flex-direction: column;
		background: #f8f8f8;
		transition: all 0.3s ease;

		.aItem-center {
			align-items: center;
		}

		.flex-1 {
			flex: 1;
		}

		.order-header {
			position: fixed;
			width: 100%;

			.background {
				height: 253px;
				border-bottom-left-radius: 50px;
				width: 100%;
				z-index: 999;

				// overflow: hidden;
				image {
					width: 100%;
					height: 100%;
					display: block;
				}
			}

			.location-container {
				width: 100%;
				background-color: #FFFFFF;
				z-index: 2;
				padding: 10px;
				box-sizing: border-box;
				border-top-left-radius: 9.08px;
				border-top-right-radius: 9.08px;
				box-shadow: 0 2px 4px 0 #0000000d;

				.con {
					align-items: center;
				}

				.left_img {
					width: 92px;
					height: 79px;
					border-radius: 6px;

					image {
						width: 100%;
						height: 100%;
					}
				}

				.demo {
					padding: 0 10px;
					overflow: hidden;
					flex: 1;
				}

				.address {
					padding-top: 5px;
					color: #999999;
					font-size: 12px;
					display: -webkit-box;
					-webkit-line-clamp: 2;
					/* 限制显示的行数 */
					-webkit-box-orient: vertical;
					overflow: hidden;
					/* 超出部分隐藏 */
					text-overflow: ellipsis;
				}

				.time {
					color: #A6A6A6;
					font-size: 12px;
				}

				.name {
					font-size: 14px;
					color: #212121;
					font-weight: bold;
					display: -webkit-box;
					-webkit-line-clamp: 1;
					/* 限制显示的行数 */
					-webkit-box-orient: vertical;
					overflow: hidden;
					/* 超出部分隐藏 */
					text-overflow: ellipsis;
					/* 显示省略号 */
				}

			}

		}


		.content {
			display: flex;

			margin-top: 6%;
		}

		.nav-left {
			width: 82px;
			position: fixed;
			top: 349px;
			/* 头部高度 */
			bottom: 0px;
			/* 底部导航栏高度 */
			left: 0;
			z-index: 1;
			background-color: #f8f8f8;
			overflow-y: auto;
			padding-bottom: 50px;
			margin-top: 5px;
			box-sizing: border-box;

			.con {
				background-color: #FFFFFF;
			}

			.item {
				padding: 10px 0;
				font-size: 14px;
				background-color: #f8f8f8;

				text {
					display: inline-block;
					padding: 6px 10px;
					border-top-right-radius: 15px;
					border-bottom-right-radius: 15px;
					position: relative;
					overflow: hidden;
					width: 74px;
					box-sizing: border-box;
					font-size: 13px;

					&::after {
						content: "";
						display: block;
						width: 10px;
						height: 10px;
						border-radius: 50%;
						position: absolute;
						top: 50%;
						left: -5px;
						margin-top: -5px;
					}

					&.active {
						background-color: #FFFFFF;

						&::after {
							/* 使用CSS变量关联品牌颜色 */
							background-color: var(--brand-color);
						}
					}
				}
			}
		}

		.flex-display {
			flex-direction: column;
		}

		.content-right {
			width: 100%;
			height: 100%;
			padding-left: 85px;
			background-color: #FFFFFF;

			.wrapper {
				padding: 10rpx;

				.title {
					font-size: 14px;
					padding: 10px 0;

				}

				.item {
					padding: 10px;

					.img {
						width: 70px;
						height: 70px;
						border-radius: 3px;

						image {
							width: 100%;
							height: 100%;
						}
					}

					.demo {
						padding-left: 10px;
						flex: 1;

						.bottom {
							padding-top: 5px;
							align-items: center;
						}

						.price {
							flex: 1;
						}

						.lab {
							padding: 8px 0;
						}

						.xj {
							font-size: 16px;
							font-weight: bold;
							color: #FF4C4C;
							padding-right: 5px;
						}

						.yj {
							color: #999999;
							font-size: 12px;
							text-decoration: line-through;
						}

						.btn {
							color: #FFFFFF;
							padding: 5px 10px;
							border-radius: 15px;
							font-size: 12px;
							background-color: var(--brand-color);
						}
					}
				}
			}

		}

		.count-navbar {
			width: 100%;
			padding: 0 10px;
			position: fixed;
			bottom: 50px;
			left: 0;
			z-index: 9;
			box-sizing: border-box;

			.navbar {
				box-shadow: 0 0 5px rgba(0, 0, 0, 0.1);
				background-color: #FFFFFF;
				border-radius: 25px;
				padding: 5px 5px 5px 10px;
			}

			.icon {
				width: 40px;
				height: 40px;
				position: relative;

				image {
					display: block;
					width: 40px;
					height: 40px;
					border-radius: 50%;
					overflow: hidden;
				}

				.nums {
					width: 20px;
					height: 20px;
					text-align: center;
					line-height: 20px;
					border-radius: 50%;
					color: #FFFFFF;
					background-color: #FF4C4C;
					position: absolute;
					top: -5px;
					right: -5px;
				}
			}

			.price {
				font-size: 18px;
				font-weight: 600;
				padding-left: 10px;
				color: #FF4C4C;
			}

			.btn {
				padding-left: 25px;
				padding-right: 25px;
				line-height: 40px;
				border-radius: 20px;
				color: #FFFFFF;
				font-size: 13px;
			}
		}
	}

	.lock-scroll {
		overflow: hidden;
		height: 100vh;
		/* 固定高度防止页面跳动 */
		position: fixed;
		/* 固定定位彻底锁定滚动 */
		width: 100%;
	}

	.ordering-cart-dialog {
		width: 100%;
		padding: 0 10px;
		position: fixed;
		bottom: 0;
		left: 0;
		z-index: 999;
		box-sizing: border-box;
		background-color: #FFFFFF;
		border-top-right-radius: 15px;
		border-top-left-radius: 15px;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);

		.wrapper {
			display: flex;
			flex-direction: column;
			height: 100%;
			/* 占满弹窗高度 */
		}

		.top {
			padding: 15px 0;
			font-size: 13px;
			border-bottom: 1px solid rgba(0, 0, 0, 0.1);
		}

		.content {
			max-height: 400px;
			padding-bottom: 120px;
			overflow-y: auto;
			display: flex;
			flex-direction: column;

			.item {
				padding: 10px 0;
			}

			.img {
				width: 60px;
				height: 60px;
				overflow: hidden;
				border-radius: 3px;

				image {
					display: block;
					width: 60px;
					height: 60px;
				}
			}

			.demo {
				padding-left: 10px;

				.det {
					padding-top: 3px;
					padding-bottom: 3px;
					color: #666666;
					font-size: 12px;
				}

				.bottom {
					.price {
						font-size: 16px;
						font-weight: 600;
						color: #FF4C4C;
					}

					.num {
						font-size: 16px;
						min-width: 40px;
						text-align: center;
					}
				}
			}
		}
	}
</style>