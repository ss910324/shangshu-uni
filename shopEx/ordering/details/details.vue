<template>
	<view class="ordering-details">
		<view class="ordering-details-content">
			<view class="wrapper" :style="{'backgroundImage': 'url('+bgUrl+')'}">
				<view class="rule-content flex" v-if="shopInfo">
					<view class="top flex aItem-center">
						<view class="title flex-1">{{ shopInfo.product_name }}</view>
					</view>
					<view class="rule">
						<template v-if="shopInfo.specificationType === 1">
							<view class="con" v-for="(item, index) in shopInfo.details.optional" :key="index">
								<view class="lab">{{ item.name }}</view>
								<view class="row single-rules">
									<view class="col" v-for="(aitem, aindex) in item.sku_infos"
										:key="index + '_' + aindex">
										<view class="text" :class="aitem.checked ? 'active' : ''" :style="{'--brand-color': getBrandColor(brandCode).bg}" @click="onSelectRules(index, aindex)">{{ aitem.name }}</view>
									</view>
								</view>
							</view>
						</template>
						<view v-else>
							<block v-if="shopInfo.details.optional" >
								<view class="con" v-for="(item, index) in shopInfo.details.optional" :key="index">
									<view class="lab">{{ item.name }}</view>
									<view class="multiple-rules clearfix">
										<view class="col ellipsis" v-for="(aitem, aindex) in item.sku_infos" :key="aindex"
											:style="{ '--brand-color': getBrandColor(brandCode).bg}" @click="onSelectRules(index, aindex)">
											<view class="text" :class="aitem.checked ? 'active' : ''">{{ aitem.name }}
											</view>
										</view>
									</view>
								</view>
								
							</block>
							<view v-if="rulesChild.length > 0">
								<view class="lab">{{ rulesChildTitle }}</view>
								<view class="multiple-rules clearfix">
									<view class="col ellipsis" v-for="(item, index) in rulesChild" :key="index">
										<view class="text" :class="item.checked ? 'active' : ''"
											@click="onSelectRulesChild(index)">{{ item.name }}</view>
									</view>
								</view>
							</view>
						</view>
					</view>
					<view class="content flex-1" v-if="shopInfo.product_img || shopInfo.product_description">
						<view class="title">商品详情</view>
						<view class="det" v-if="shopInfo.product_description">{{ shopInfo.product_description }}</view>
						<image :src="shopInfo.product_img" mode="widthFix" v-if="shopInfo.product_img"></image>
					</view>
					<view style="height: 100px;"></view>
					<view class="bottom">
						<view class="price-box flex aItem-center">
							<view class="price flex-1"><text>单价：¥{{ selPrice }}</text></view>
							<view class="minus-num-plus flex aItem-center">
								<view class="minus">
									<uni-icons type="minus" size="30" :color="getBrandColor(brandCode).bg"
										@click="onMinus"></uni-icons>
								</view>
								<view class="num">{{ nums }}</view>
								<view class="plus">
									<uni-icons type="plus-filled" size="30" :color="getBrandColor(brandCode).bg"
										@click="onPlus"></uni-icons>
								</view>
							</view>
						</view>
						<view class="btn" @click="addCart" :style="{ backgroundColor: getBrandColor(brandCode).bg,color: getBrandColor(brandCode).text}">加入购物车</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	const app = getApp()
	export default {
		data() {
			return {
				ajaxFlag: true,

				bgUrl: '',
				shopsId: '',
				brandCode: '',
				shopName: '',

				shopData: null,
				shopInfo: null,

				rulesChild: [],
				rulesChildTitle: '',

				nums: 1,
				selPrice: 0,
				oPrice: 0
			}
		},
		onLoad(options) {
			this.bgUrl = options.bgUrl || ''
			this.shopsId = options.shopsId || ''
			this.brandCode = options.brandCode || ''
			this.shopName = options.shopName || ''
			if (uni.getStorageSync('shopData')) {
				this.shopData = JSON.parse(uni.getStorageSync('shopData'))

				uni.removeStorageSync('shopData')
				this.getGoodsDetail()
			}
		},
		methods: {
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
			onMinus() {
				if (this.nums <= 1) {
					uni.showToast({
						title: '该宝贝不能减少了',
						icon: 'none',
					})
					return
				}
				this.nums -= 1
			},
			onPlus() {
				this.nums += 1
			},
			// 加入购物车
			addCart() {
				const data = this.getParams(this.shopData)
				if (!this.ajaxFlag) return
				this.ajaxFlag = false
				app.post('three.ApiFood/cartAdd', data, (res) => {
					this.ajaxFlag = true
					if (res.code === 200) {
						uni.showToast({
							icon: 'success',
							title: res.message
						})
						uni.navigateBack()
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
					}
				})
			},
			onSelectRules(index, aindex) {
				if (this.shopInfo.specificationType === 1) {
					// 组合
					if (this.shopInfo.details.optional[index].sku_infos[aindex].checked) return
					this.shopInfo.details.optional.forEach((item, itemIndex) => {
						item.sku_infos.forEach((aitem, aItemIndex) => {
							if (itemIndex === index && aItemIndex === aindex) {
								this.$set(aitem, 'checked', true)
							} else {
								this.$set(aitem, 'checked', false)
							}
						})
					})
				} else {
					// 规格分类
					if (this.shopInfo.details.optional[index].sku_infos[aindex].checked) return
					this.shopInfo.details.optional[index].sku_infos.forEach((item, rowIndex) => {
						if (rowIndex === aindex) {
							this.$set(item, 'checked', true)
							if (item.child) {
								this.setChildRules(index, 0)
							}
						} else {
							this.$set(item, 'checked', false)
						}
					})
				}

				this.getSelPrice()
			},
			onSelectRulesChild(index) {
				this.rulesChild.forEach((item, rowIndex) => {
					if (rowIndex === index) {
						this.$set(item, 'checked', true)
					} else {
						this.$set(item, 'checked', false)
					}
				})
				this.getSelPrice()
			},
			getGoodsDetail() {
				app.post('three.ApiFood/getGoodsDetail', {
					shopId: this.shopsId,
					goodsId: this.shopData.productId, //商品ID
					shopType: this.brandCode //品牌
				}, res => {
					console.log('getGoodsDetail===>', res)
					if (res.code === 200) {
						this.shopInfo = res.data || null
						this.selPrice = this.shopInfo.salePrice || 0

						if (this.shopInfo.specificationType === 1) {
							this.shopInfo.details.optional.forEach((item, index) => {
								item.sku_infos.forEach((aitem, aindex) => {
									if (index === 0 && aindex === 0) {
										this.$set(aitem, 'checked', true)
									} else {
										this.$set(aitem, 'checked', false)
									}
								})
							})
						} else {
							this.shopInfo.details.optional.forEach((item, index) => {
								item.sku_infos.forEach((aitem, aindex) => {
									if (aindex === 0) {
										this.$set(aitem, 'checked', true)
										if (aitem.child) {
											this.setChildRules(index, 0)
										}
									} else {
										this.$set(aitem, 'checked', false)
									}
								})
							})
						}

						this.getSelPrice()
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
					}
				})
			},
			/**
			 * @param {Object} index
			 * 设置规则
			 */
			setChildRules(index, aindex) {
				if (this.shopInfo.details.optional[index].sku_infos[aindex].child) {
					const child = JSON.parse(JSON.stringify(this.shopInfo.details.optional[index].sku_infos[aindex].child))
					console.log('child ===>', child)
					this.rulesChild = child.sku_infos || []
					this.rulesChildTitle = child.name || ''
					this.setChildRulesChecked(0)
				} else {
					this.rulesChild = []
					this.rulesChildTitle = ''
				}
			},
			setChildRulesChecked(index) {
				this.rulesChild.forEach((item, itemIndex) => {
					if (itemIndex === index) {
						this.$set(item, 'checked', true)
					} else {
						this.$set(item, 'checked', false)
					}
				})
			},
			getSelPrice() {
				let selPrice = this.shopInfo.salePrice
				let oPrice = this.shopInfo.product_price
				this.shopInfo.details.optional.forEach((item, index) => {
					item.sku_infos.forEach((aitem, aindex) => {
						if (aitem.checked) {
							if (aitem.child) {
								aitem.child.sku_infos.forEach((aaitem) => {
									selPrice += aaitem.price
									oPrice += aaitem.price
								})
							} else {
								selPrice += aitem.price
								oPrice += aitem.price
							}
						}
					})
				})
				this.selPrice = selPrice.toFixed(2)
				this.oPrice = oPrice.toFixed(2)
			},
			/**
			 * 获取加入购物车参数
			 */
			getParams(shopData) {
				let data = {
					brandCode: this.brandCode,
					shopId: this.shopsId,
					shopName: this.shopName,

					sales: shopData.sales,
					commission: shopData.commission,

					productId: shopData.productId,
					imageUrl: shopData.imageUrl,
					productName: shopData.nameCn,
					config: "",
					menuFlag: shopData.menuFlag,
					quantity: this.nums,
					priceHead: shopData.priceHead,
					price: shopData.price,
					oPrice: this.oPrice, //原价（加了规格的price）
					selPrice: this.selPrice, //现现售价（加了规格的price）
					selected: []
				}

				const arr = []
				let str = ''

				if (this.shopInfo.specificationType === 1) {
					this.shopInfo.details.optional.forEach((item, index) => {
						item.sku_infos.forEach((aitem, aindex) => {
							if (aitem.checked) {
								arr.push({
									linkId: item.id,
									productId: aitem.id,
									quantity: 1
								})
								str += aitem.name + '/'
							}
						})
					})
				} else {
					this.shopInfo.details.optional.forEach((item, index) => {
						item.sku_infos.forEach((aitem, aindex) => {
							if (aitem.checked) {
								arr.push({
									linkId: item.id,
									productId: aitem.id,
									quantity: 1
								})
								str += aitem.name + '/'
								if (aitem.child) {
									aitem.child.sku_infos.forEach((aaitem) => {
										arr.push({
											linkId: aitem.child.id || '',
											productId: aaitem.id,
											quantity: 1
										})
										str += aaitem.name + '/'
									})
								}
							}
						})
					})
				}
				data.selected = arr
				data.config = str.slice(0, str.length - 1)
				console.log('data===>', data)
				return data
			}
		}
	}
</script>

<style>
	page {
		background-color: #FFFFFF;
	}
</style>
<style lang="scss" scoped>
	.ordering-details-content {
		.wrapper {
			padding-top: 180px;
			height: 100%;
			background-size: 100%;
			background-repeat: no-repeat;
			box-sizing: border-box;

			.rule-content {
				background-color: #FFFFFF;
				border-top-right-radius: 10px;
				border-top-left-radius: 10px;
				padding: 5px 10px;
				flex-direction: column;
				box-sizing: border-box;

				.top {
					padding: 10px 0;

					.title {
						font-size: 18px;
						font-weight: 600;
					}
				}

				.rule {
					padding: 5px 0;

					.lab {
						padding: 5px 10px 5px 0;
						font-weight: 600;
					}

					.row {

						flex-wrap: wrap;

						.col {
							width: 70%;
							padding: 5px;
							box-sizing: border-box;

							.text {
								padding: 8px 0;
								text-align: center;
								background-color: #EFEFEF;
								font-size: 13px;
								border-radius: 3px;

								&.active {
									background-color: var(--brand-color);
									color: #fff;
								}

							}
						}

					}

					.multiple-rules {
						display: flex;
						/* 允许换行 */
						flex-wrap: wrap;

						.col {
							width: calc(33.333% - 10px);
							/* 子元素样式 */
							padding: 5px;
							float: left;

							/* 元素之间的间距 */
							// margin: 0 5px 10px;
							.text {
								padding: 8px 0;
								text-align: center;
								background-color: #EFEFEF;
								font-size: 13px;
								border-radius: 3px;

								&.active {
									background-color: var(--brand-color);
									color: #fff;
								}

							}
						}
					}
				}

				.content {
					padding-bottom: 10px;

					.title {
						padding: 10px 0;
					}

					.det {
						padding: 0 10px;
						text-align: justify;
						font-size: 13px;
					}

					image {
						display: block;
						width: 100%;
					}
				}

				.bottom {
					width: 100%;
					padding: 10px;
					background-color: #FFFF;
					position: fixed;
					left: 0;
					bottom: 0;
					z-index: 2;
					box-sizing: border-box;
					border-top: 1px solid rgba(0, 0, 0, 0.1);

					.aItem-center {
						align-items: center;
					}

					.flex-1 {
						flex: 1;
					}

					.price-box {
						padding-bottom: 5px;

						text {
							color: #FF4C4C;
						}

						.num {
							font-size: 16px;
							min-width: 40px;
							text-align: center;
						}
					}

					.btn {
						line-height: 40px;
						text-align: center;
						color: #FFFFFF;
						border-radius: 20px;
						background-color: #6639a6;
					}
				}
			}
		}
	}
</style>