<template>
	<view class="goods-detail-page" :class="{ 'lock-scroll': isShowCartDialog || isShowSpe }">
		<!-- 顶部返回按钮导航栏 -->
		<view class="detail-header">
			<view class="header-back" @tap="navigateBack">
				<uni-icons type="back" size="24" color="#FFFFFF" />
			</view>
		</view>
		<!-- 商品轮播图（多图切换） -->
		<view class="goods-banner">
			<swiper class="banner-swiper" indicator-dots indicator-color="rgba(255,255,255,0.5)"
				indicator-active-color="#fff" autoplay circular interval="3000" duration="500">
				<swiper-item v-for="(img, index) in goodsInfo.images" :key="index">
					<image class="banner-img" :src="img.thumbnail" mode="widthFix" @error="handleImageError(img)">
					</image>
				</swiper-item>
			</swiper>
		</view>

		<!-- 价格&核心信息区 -->
		<!-- 红色价格条（仿图样式） -->
		<view class="price-strip">
			<view class="left">
				<view>
					<text class="price-num">¥{{ totalPrice }}</text>
					<text style="font-size: 22rpx;">起</text>
				</view>
				<view class="" style="display: flex;">
					<text class="origin">¥{{ goodsInfo.market_price||0 }}</text>
					<text v-if="initSku" style="font-size: 22rpx;margin-left: 20rpx;"> sku:{{initSku}}</text>

				</view>
			</view>
			<!-- <view class="right">
				<image
					class="dog-head"
					:src="baseImage + '/images/jdShop/jd_logo.png'"
					mode="aspectFill"
					@error="dogImgError = true"
				/> 
			</view>-->
		</view>

		<view class="info-panel">
			<!-- 标题行 -->
			<view class="info-row title-row">
				<view>
					<text class="self-operated-tag">自营</text>
					<text class="goods-title" @click="copySkuName">{{ goodsInfo.sku_name || '' }}</text>
				</view>
				<view class="rebate-info">最高补贴{{totalPrice}}健康金</view>
			</view>

			<view>
				<!-- 已选规格摘要 -->
				<view class="specs-row selectable" v-if="selectedSummary" @click="openSpecs">
					<image class="list-icon" :src="baseImage + '/images/jdShop/spec.png'" mode="aspectFill"
						@error="dogImgError = true" />
					<text class="row-label">已选：</text>
					<text class="row-value clamp-1">{{ selectedSummary }}</text>
					<uni-icons type="right" size="16" color="#D2D2D2" />
				</view>

				<!-- 属性标签行 -->
				<view class="attr-row" v-if="attrList && attrList.length">
					<image class="list-icon" :src="baseImage + '/images/jdShop/fenlei.png'" mode="aspectFill"
						@error="dogImgError = true" />
					<view class="attr-item" v-for="(t, i) in attrList.slice(0,3)" :key="i">
						<text>{{ t.value }}</text>
						<text>{{ t.name }}</text>
					</view>
					<view class="attr-more" v-if="attrList.length > 3" @click="openAttrModal">
						<uni-icons type="right" size="16" color="#D2D2D2" />
					</view>
				</view>

				<!-- 退换/服务政策行 -->
				<view class="policy-row selectable" v-if="policyText" @click="openPolicy">

					<uni-icons type="checkbox" color="#BDBDBD" size="18" />
					<text class="policy-text clamp-1">{{ policyText }}</text>
					<uni-icons type="right" size="16" color="#D2D2D2" />
				</view>
			</view>
			<!-- 服务信息行（移除可选链，兼容小程序 wxml 解析） -->
			<view class="logistics-row service-row"
				v-if="goodsInfo.raw_data && goodsInfo.raw_data.warrantDesc !== '无质保'">
				<image class="list-icon" :src="baseImage + '/images/jdShop/service.png'" mode="aspectFill"
					@error="dogImgError = true" />
				<view>
					<text class="service-label">服务</text>
					<text
						class="service-value add-text">{{ goodsInfo.raw_data && goodsInfo.raw_data.warrantDesc }}</text>
				</view>
			</view>
			<view class="price-info">
				<!-- 配送信息行 -->
				<view class="delivery-row" v-if="goodsInfo.logisticsType == 1">
					<text class="delivery-label">配送</text>
					<text class="delivery-tag" :style="{backgroundColor: goodsInfo.deliveryTagBg}">平台配送</text>
				</view>

				<!-- 地址&配送时效行 -->
				<view class="address-row" @click="openAddress">
					<image class="list-icon" :src="baseImage + '/images/jdShop/car_icon.png'" mode="aspectFill"
						@error="dogImgError = true" />
					<view style="flex: 1;">
						<rich-text class="logistics-status" :class="{'highlight': logisticInfo.isToday}"
							:nodes="goodsInfo.deliveryStatus" />
						<view class="delivery add-text">
							<text class="address-label">送至</text>
							<view class="address" v-if="addressInfo.area">
								<text class="address-value">{{addressInfo.area}}</text>
								<text class="delivery-tip"
									v-show="goodsInfo.deliveryTip">{{goodsInfo.deliveryTip}}</text>
							</view>
							<view class="address" v-else style="display: flex;flex-direction: row;">
								<uni-icons type="location" color="#E82F3E" size="18"></uni-icons>
								<text>请选择配送地址</text>
							</view>
							<view>
								<uni-icons type="right" size="16" color="#AEAEAE"></uni-icons>
							</view>
						</view>
					</view>

				</view>
			</view>
			<!-- <view class="logistics-row comments-row" @tap="openComment">
				<view class="comments-left">
					<image class="list-icon" :src="baseImage + '/images/jdShop/pinjia.png'" mode="aspectFill"
						@error="dogImgError = true" />
					<text>买家评价</text>
				</view>

				<uni-icons type="right" size="16" color="#AEAEAE"></uni-icons>
			</view> -->
		</view>

		<!-- 商品详情内容 -->
		<view class="img-detail">
			<view class="divider">
				<view class="line"></view>
				<text style="color:212121;font-size: 20px;">商品详情</text>
				<view class="line"></view>
			</view>
			<!-- 图片样式详情：以图片流为主，宽度自适应 -->
			<view class="detail-images" v-if="detailImages && detailImages.length">
				<image v-for="(src, idx) in detailImages" :key="idx" :src="src" mode="widthFix" class="detail-img"
					lazy-load @error="onDetailImgError(idx)" />
			</view>
			<!-- 兜底：依旧渲染富文本，但会被图片流优先覆盖 -->
			<view class="detail-content" v-else>
				<rich-text :nodes="formattedIntroduction"></rich-text>
			</view>
		</view>
		<!-- 点击立即购买选择规格 -->
		<view id="dialogChangeDown" v-if="isShowSpe" ref="dialogChangeDown" type="bottom" background-color='#fff'>
			<!-- 遮罩层（点击关闭弹窗） -->
			<view class="mask" @click="isShowSpe = false"></view>
			<view class="shopSep">
				<view class="top">
					<uni-icons type="closeempty" size="28" @click="handleClose" class="close"></uni-icons>
				</view>
				<view class="center">
					<view class="c_top">
						<view class="c_top_img">
							<image :src="goodsDetails.imgUrl" mode="aspectFill"></image>
						</view>
						<view class="c_top_right">
							<view class="c_r_box" :class="{ 'out-of-stock': stock_desc == '无货' }">
								<view class="c_price">
									<text>¥{{ goodsDetailsTotal }}</text>
									<text style="font-size: 22rpx;">起</text>
								</view>
								<image :src="imgUrl +'/upload/tiao_jd/zxj.png'" class="tag-zx"></image>
								<!-- 无货时显示的标签 -->
								<view class="tag-no-stock">{{stock_desc}}</view>
							</view>
							<view class="suk-code">商品编码：{{ selectedSkuId }}</view>
							<view class="quantity-control">
								<button class="quantity-btn" @click="decrement" :disabled="num <= 1">-</button>
								<input class="quantity-input" type="number" :value="num" disabled />
								<button class="quantity-btn" @click="increment">+</button>
							</view>


						</view>
					</view>
					<view class="c_center" v-if="specs && specs.length > 0">
						<view class="list" v-for="(spec, sIdx) in specs" :key="sIdx">
							<view class="li_title">{{ spec.spec_name }}</view>
							<view class="li_content">
								<view v-for="(option, oIdx) in spec.spec_options" :key="oIdx"
									:class="['con', { 'btn-active': activeSelections[sIdx] === oIdx }]"
									@tap="selectSpecOption(sIdx, oIdx, option)">
									<image v-if="option.image_url" :src="option.image_url" class="opt-thumb"
										mode="aspectFill" />
									<text class="opt-label">{{ option.label }}</text>
								</view>
							</view>
						</view>
					</view>
					<!-- 空状态提示 -->
					<view v-else class="c_center" style="margin-top: 30px;">
						暂无规格数据
					</view>
				</view>
				<view class="shop_footer">
					<button class="action-btn " @click="buyNowSubmit">立即购买</button>
				</view>

			</view>
		</view>

		<!-- 属性更多弹框 -->
		<view v-if="showAttrModal" class="attr-modal-wrap">
			<view class="mask" @click="closeAttrModal"></view>
			<view class="attr-modal">
				<view class="attr-modal-header">
					<text class="attr-modal-title">商品参数</text>
					<uni-icons class="attr-modal-close" type="closeempty" size="22" color="#333"
						@click="closeAttrModal" />
				</view>
				<scroll-view scroll-y class="attr-modal-body">
					<view class="attr-row-item" v-for="(t, i) in attrList" :key="'m-'+i">
						<text class="attr-name">{{ t.name }}</text>
						<text class="attr-value">{{ t.value }}</text>
					</view>
				</scroll-view>
			</view>
		</view>


		<!-- 底部操作栏 -->
		<view v-if="!isShowCartDialog" class="bottom-action-bar">
			<!-- <view class="bar-item" @tap="goto" :data-url="kfurl" v-if="kfurl!='contact::'">
				<image class="img" :src="imgUrl+'/static/img/kefu.png'" />
				<view class="bar-text">客服</view>
			</view> -->
			<button class="action-btn buy-now" @click="buyNow">立即购买</button>
		</view>

		<!-- 支付弹窗组件 -->
		<pay-popup :show.sync="showPayPopup" :payTypes="payTypes" :balance="goodsDetails.sellPrice || 0"
			:preUrl="pre_url" @confirm="onPayConfirm" @cancel="onPayCancel"></pay-popup>
	</view>
</template>

<script>
	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	import {
		baseImage
	} from '@/common/imgBaseUrl.js'
	import {
		goodsDetailApi,
		getFreightApi,
		goodsSpecsApi,
		goodsStockApi,
		convertApi,
		convertLatLngApi,
		deliveryTimeApi,
		goodsPriceApi,
		addressListApi,
		createOrderApi,
		getComponentApi
	} from '@/shopEx/api/jdShopApi.js'
	import payPopup from '@/components/payPopup/payPopup.vue'
	export default {
		components: {
			payPopup
		},
		data() {
			return {
				imgUrl: baseURL,
				baseImage: baseImage,
				dogImgError: false,
				isShowSpe: false,
				activeSelections: [],
				skuMatrix: {},
				goodsDetails: {},
				// 规格价格缓存：key 为 skuId，value 为价格数值
				priceCache: {},
				nameImages: [],
				showPolicyModal: false,
				specs: [],
				selectedSkuId: '',
				// 是否用户手动选过规格（避免每次打开弹窗都强制重置到详情SKU）
				hasUserSelectedSpec: false,
				num: 1,
				stock_desc: '',
				goodsInfo: {},
				detailImages: [],
				formattedIntroduction: '',
				skuId: '',
				pre_url: app.globalData.pre_url,
				cartTotalNumber: 0,
				cartTotalPrice: 0,
				isShowCartDialog: false,
				cartList: [],
				ajaxFlag: true,
				initSku: '',
				// 防抖/锁定：防止重复触发购买弹窗或重复提交订单
				isBuying: false,
				isSubmittingOrder: false,
				addressInfo: {
					area: '',
					address: ''
				},
				addressRegionIds: {
					province_id: '',
					city_id: '',
					county_id: '',
					town_id: ''
				},
				kfurl: '',
				showAttrModal: false,
				freightInfo: {},
				order_no: '',
				// 支付弹窗控制
				showPayPopup: false,
				payTypes: [{
						name: '微信支付',
						icon: '/static/pay/wechat.png'
					},
					{
						name: '余额支付',
						icon: '/static/pay/balance.png',
						showBalance: true
					}
				],
				pendingPayAmount: 0,
			}
		},
		onLoad(options) {
			// this.getAddress()
			// 获取商品ID
			console.log(options, 'options');

			// #ifdef MP-WEIXIN
			// 开启“转发给朋友”和“分享到朋友圈”菜单
			uni.showShareMenu({
				menus: ['shareAppMessage', 'shareTimeline']
			})
			// #endif

			this.skuId = options.skuId || ''
			if (!this.skuId) {
				uni.showToast({
					title: '商品ID不存在',
					icon: 'none'
				})
				return
			}
			// 加载商品详情和购物车数据
			this.getDetail()
		},
		onShow() {
			// 回到页面（例如从地址列表返回）时，先拿到地址/定位再刷新运费
			this.refreshFreightInfo()
		},
		//分享
		onShareAppMessage() {
			const s = (this && this.getSharePayload) ? this.getSharePayload() : {
				title: '',
				path: '/shopEx/jdShop/details/details?skuId=' + this.skuId,
				imageUrl: ''
			}
			return {
				title: s.title,
				path: s.path,
				imageUrl: s.imageUrl
			}
		},
		onShareTimeline() {
			const s = (this && this.getSharePayload) ? this.getSharePayload() : {
				title: '',
				query: 'skuId=' + this.skuId,
				imageUrl: ''
			}
			return {
				title: s.title,
				query: s.query,
				imageUrl: s.imageUrl
			}
		},
		computed: {
			soldCount() {
				const g = this.goodsInfo || {}
				return g.sold || g.soldNum || g.sales || g.saleCount || g.sellNum || g.saleNum || 0
			},
			selectedSummary() {
				const g = this.goodsInfo || {}
				if (g.selectedSummary) return g.selectedSummary
				if (g.selectedSpecsText) return g.selectedSpecsText
				if (this.specs && this.specs.length) {
					const parts = []
					this.specs.forEach((spec, idx) => {
						const oIdx = this.activeSelections?.[idx]
						const opt = spec?.spec_options?.[oIdx ?? 0]
						if (opt?.label) parts.push(opt.label)
					})
					if (parts.length) return parts.join('，') + '，1件'
				}
				return ''
			},
			logisticInfo() {
				const g = this.goodsInfo || {}
				const info = {
					status: '',
					timeDesc: '',
					address: '',
					isToday: false
				}
				info.status = g.deliveryStatus || g.deliveryType || g.deliveryMode || g.logisticsTag || ''
				info.timeDesc = g.deliveryTimeDesc || g.deliveryTip || g.promiseDeliveryTime || ''
				info.address = this.addressInfo?.area ? (this.addressInfo.area + (this.addressInfo.address ? this
					.addressInfo.address : '')) : ''
				const todayKeywords = ['今日达', '当日达', '今达']
				info.isToday = todayKeywords.some(k => info.status.includes(k))
				return info
			},
			policyText() {
				const g = this.goodsInfo || {}
				return g.policyText || g.returnPolicy || g.servicePolicy || g.afterSaleDesc || ''
			},
			// 商品参数列表（模板中使用 attrList），统一映射 name/value
			attrList() {
				const list = (this.goodsInfo && this.goodsInfo.raw_data && this.goodsInfo.raw_data.categoryAttrList) || []
				return list
					.map(it => ({
						name: (it && it.cateAttrName) ? it.cateAttrName : '',
						value: Array.isArray(it && it.cateAttrValList) ? ((it.cateAttrValList && it.cateAttrValList[0]) || '') : ((it && it.cateAttrVal) || '')
					}))
					.filter(x => x.name || x.value)
			},
			totalPrice() {
				const g = this.goodsInfo || {}
				let p = Number(g.price ?? g.sellPrice ?? 0)
				if (!isFinite(p) || isNaN(p)) p = 0
				return isNaN(p) ? '0.00' : p.toFixed(2)
			},
			goodsDetailsTotal() {
				const p = Number(this.goodsDetails?.sellPrice ?? 0)
				const val = isFinite(p) ? p : 0
				return isNaN(val) ? '0.00' : val.toFixed(2)
			}
		},
		methods: {
			getSharePayload() {
				const skuId = String(this.selectedSkuId || (this.goodsInfo && this.goodsInfo.sku_id) || this.skuId || '').trim()
				const title = String((this.goodsInfo && this.goodsInfo.sku_name) || '商品详情')

				let imageUrl = ''
				const images = (this.goodsInfo && this.goodsInfo.images) ? this.goodsInfo.images : []
				if (Array.isArray(images) && images.length) {
					const first = images[0]
					if (first) imageUrl = first.thumbnail || first.url || first
				}
				if (!imageUrl && this.goodsDetails && this.goodsDetails.imgUrl) imageUrl = this.goodsDetails.imgUrl
				imageUrl = imageUrl ? String(imageUrl) : ''

				const query = skuId ? ('skuId=' + encodeURIComponent(skuId)) : ''
				const path = query ? ('/shopEx/jdShop/details/details?' + query) : '/shopEx/jdShop/details/details'

				return {
					title,
					imageUrl,
					query,
					path
				}
			},
			// 将指定 skuId 映射为 activeSelections（依赖 sku_matrix，找不到则返回 false）
			applySkuToSelections(targetSkuId) {
				const skuId = String(targetSkuId || '').trim()
				if (!skuId) return false
				const specs = Array.isArray(this.specs) ? this.specs : []
				const skuMatrix = this.skuMatrix || {}
				if (!specs.length || !skuMatrix || typeof skuMatrix !== 'object') return false

				// 反查 sku_matrix：找到对应的 matrixKey
				let hitKey = ''
				try {
					for (const k in skuMatrix) {
						if (Object.prototype.hasOwnProperty.call(skuMatrix, k) && String(skuMatrix[k]) === skuId) {
							hitKey = k
							break
						}
					}
				} catch (e) {
					hitKey = ''
				}
				if (!hitKey) return false

				// 解析 hitKey：形如 "0:黑色,1:XL" => {0:"黑色",1:"XL"}
				const specKeyMap = {}
				String(hitKey).split(',').forEach(seg => {
					const parts = String(seg || '').split(':')
					if (parts.length >= 2) {
						const idx = Number(parts[0])
						const key = parts.slice(1).join(':')
						if (isFinite(idx) && key !== undefined && key !== null) specKeyMap[idx] = String(key)
					}
				})

				const nextSelections = []
				for (let sIdx = 0; sIdx < specs.length; sIdx++) {
					const spec = specs[sIdx] || {}
					const specIndex = (spec.spec_index !== undefined && spec.spec_index !== null) ? Number(spec.spec_index) : sIdx
					const targetKey = specKeyMap[specIndex]
					if (!targetKey) return false
					const options = Array.isArray(spec.spec_options) ? spec.spec_options : []
					const oIdx = options.findIndex(opt => {
						if (!opt) return false
						const k = (opt.option_key !== undefined && opt.option_key !== null) ? String(opt.option_key) : (opt.label !== undefined && opt.label !== null) ? String(opt.label) : ''
						return k === targetKey
					})
					if (oIdx < 0) return false
					nextSelections[sIdx] = oIdx
				}

				this.activeSelections = nextSelections
				this.setSelectedSkuId(skuId)
				// 同步默认图（优先使用第一组规格当前选中项的图）
				try {
					const firstSpec = specs[0] || {}
					const firstOpt = Array.isArray(firstSpec.spec_options) ? firstSpec.spec_options[nextSelections[0] || 0] : null
					if (firstOpt && firstOpt.image_url) {
						this.goodsDetails = this.goodsDetails || {}
						this.goodsDetails.imgUrl = firstOpt.image_url
					}
				} catch (e) {}

				return true
			},
			// 根据当前已选规格，计算唯一 skuId（优先 sku_matrix，其次 sku_ids 交集）
			resolveSkuIdBySelections() {
				const specs = Array.isArray(this.specs) ? this.specs : []
				const selections = Array.isArray(this.activeSelections) ? this.activeSelections : []
				// 1) sku_matrix 精确匹配
				const skuMatrix = this.skuMatrix || {}
				if (skuMatrix && typeof skuMatrix === 'object' && specs.length) {
					const parts = []
					for (let sIdx = 0; sIdx < specs.length; sIdx++) {
						const spec = specs[sIdx] || {}
						const specIndex = (spec.spec_index !== undefined && spec.spec_index !== null) ? spec.spec_index : sIdx
						const oIdx = (selections[sIdx] !== undefined && selections[sIdx] !== null) ? selections[sIdx] : 0
						const option = (spec.spec_options && spec.spec_options[oIdx]) ? spec.spec_options[oIdx] : null
						const key = option && (option.option_key || option.label)
						if (key === undefined || key === null || key === '') return ''
						parts.push({ specIndex: Number(specIndex), key: String(key) })
					}
					parts.sort((a, b) => a.specIndex - b.specIndex)
					const matrixKey = parts.map(p => `${p.specIndex}:${p.key}`).join(',')
					const direct = skuMatrix[matrixKey]
					if (direct) return String(direct)
				}

				// 2) sku_ids 交集兜底
				let intersection = null
				for (let sIdx = 0; sIdx < specs.length; sIdx++) {
					const spec = specs[sIdx] || {}
					const oIdx = (selections[sIdx] !== undefined && selections[sIdx] !== null) ? selections[sIdx] : 0
					const option = (spec.spec_options && spec.spec_options[oIdx]) ? spec.spec_options[oIdx] : null
					const ids = option && Array.isArray(option.sku_ids) ? option.sku_ids.map(x => String(x)) : []
					if (!ids.length) continue
					if (intersection === null) {
						intersection = new Set(ids)
					} else {
						intersection = new Set(ids.filter(x => intersection.has(x)))
					}
				}
				if (intersection && intersection.size) {
					return Array.from(intersection)[0]
				}
				return ''
			},
			setSelectedSkuId(nextSkuId) {
				const skuId = String(nextSkuId || '').trim()
				this.selectedSkuId = skuId || (this.goodsInfo && this.goodsInfo.sku_id) || this.skuId
			},
			openJdSkuMiniProgram() {
				if (this._openingJdMiniProgram) return
				this._openingJdMiniProgram = true
				const skuId = String(this.selectedSkuId || this.goodsInfo?.sku_id || this.skuId || '').trim()
				if (!skuId) {
					uni.showToast({
						title: 'SKU不存在',
						icon: 'none'
					})
					this._openingJdMiniProgram = false
					return
				}

				// #ifdef MP-WEIXIN
				// 京东购物小程序 appId（如需替换为自家京东小程序/服务商小程序，请在这里改）
				const appId = 'wx91d27dbf599dff74'
				// 京东小程序不同版本/渠道可能存在不同详情页 path，这里做多 path 兜底
				const paths = [
					`pages/item/detail/detail?sku=${skuId}`
				]

				const done = () => {
					setTimeout(() => {
						this._openingJdMiniProgram = false
					}, 300)
				}

				const tryOpen = (idx) => {
					const path = paths[idx]
					uni.navigateToMiniProgram({
						appId,
						path,
						extraData: {
							sku: skuId
						},
						success: () => {
							done()
						},
						fail: (err) => {
							const msg = (err && (err.errMsg || err.errmsg || err.message)) ? String(err
								.errMsg || err.errmsg || err.message) : ''
							// 用户点击取消：按需求弹 4 次提示框
							if (msg.includes('cancel')) {
								done()
								return
							}
							// 其它失败：尝试下一个 path（如无兜底则提示一次失败）
							if (idx + 1 < paths.length) return tryOpen(idx + 1)
							done()
						}
					})
				}
				tryOpen(0)
				return
				// #endif

				// #ifndef MP-WEIXIN
				uni.showToast({
					title: '仅支持在微信小程序打开京东商品',
					icon: 'none'
				})
				this._openingJdMiniProgram = false
				// #endif
			},
			// 复制标题到剪贴板，防止重复快速点击
			copySkuName() {
				if (this._copyingSku) return
				this._copyingSku = true
				const text = (this.goodsInfo && this.goodsInfo.sku_name) ? String(this.goodsInfo.sku_name) : ''
				if (!text) {
					uni.showToast({
						title: '无可复制的标题',
						icon: 'none'
					})
					this._copyingSku = false
					return
				}
				// 微信小程序单独处理，确保可用
				// #ifdef MP-WEIXIN
				if (typeof wx !== 'undefined' && wx.setClipboardData) {
					wx.setClipboardData({
						data: text,
						success: () => {
							// 某些机型需要调用 getClipboardData 才有系统提示
							if (typeof wx.getClipboardData === 'function') {
								wx.getClipboardData({
									success: () => {
										uni.showToast({
											title: '已复制',
											icon: 'none'
										})
										setTimeout(() => {
											this._copyingSku = false
										}, 300)
									},
									fail: () => {
										uni.showToast({
											title: '复制失败',
											icon: 'none'
										})
										this._copyingSku = false
									}
								})
							} else {
								uni.showToast({
									title: '已复制',
									icon: 'none'
								})
								setTimeout(() => {
									this._copyingSku = false
								}, 300)
							}
						},
						fail: () => {
							uni.showModal({
								title: '提示',
								content: '复制失败，请长按选择文本',
								showCancel: false
							})
							this._copyingSku = false
						},
						complete: () => {
							// 若上面未 reset，则兜底重置
							setTimeout(() => {
								this._copyingSku = false
							}, 500)
						}
					})
					return
				}
				// #endif
				// 其他平台或兜底走 uni.setClipboardData
				try {
					uni.setClipboardData({
						data: text,
						success: () => {
							uni.showToast({
								title: '已复制',
								icon: 'none'
							})
						},
						fail: () => {
							uni.showToast({
								title: '复制失败',
								icon: 'none'
							})
						},
						complete: () => {
							setTimeout(() => {
								this._copyingSku = false
							}, 300)
						}
					})
				} catch (e) {
					uni.showToast({
						title: '复制失败',
						icon: 'none'
					})
					this._copyingSku = false
				}
			},
			// 组装名称下方图片内容
			openSpecs() {
				// 打开规格选择弹层
				this.isShowSpe = true
				// 若已有选中SKU且尚未加载价格，进行一次价格查询
				if (this.selectedSkuId && !this.goodsDetails.sellPrice) {
					this.querySpecPrice(this.selectedSkuId)
				}
			},
			openPolicy() {
				// 预留：后续可跳转到服务政策页
				uni.showToast({
					title: '服务政策',
					icon: 'none'
				})
			},
			openAttrModal() {
				this.showAttrModal = true
			},
			closeAttrModal() {
				this.showAttrModal = false
			},

			// 新规格选择：基于 specs/spec_options
			selectSpecOption(sIdx, oIdx, option) {
				this.$set(this.activeSelections, sIdx, oIdx)
				this.hasUserSelectedSpec = true
				const skuId = this.resolveSkuIdBySelections()
				this.setSelectedSkuId(skuId)
				console.log(this.selectedSkuId, 'this.selectedSkuId')
				
				if (option?.image_url) {
					this.goodsDetails = this.goodsDetails || {}
					this.goodsDetails.imgUrl = option.image_url
					console.log(this.goodsDetails, 'this.goodsDetails');
				}
				if (this.selectedSkuId) {
					this.GoodSales({
						sku_id: this.selectedSkuId
					})
					// SKU 变更后尝试刷新配送时效
					this.safeUpdateDeliveryPromise()
					// 查询该规格的最新价格
					this.querySpecPrice(this.selectedSkuId)
				}
			},
			handleClose() {
				this.isShowSpe = false
			},
			// 返回上一页
			navigateBack() {
				const pages = (typeof getCurrentPages === 'function') ? getCurrentPages() : []
				if (pages && pages.length > 1) {
					uni.navigateBack()
					return
				}
				// 没有上一页（例如分享/外部直达）则回到首页
				uni.switchTab({
					url: '/pages/index/index',
					fail: () => {
						uni.reLaunch({ url: '/pages/index/index' })
					}
				})
			},
			// 获取商品详情
			getDetail() {
				uni.showLoading({
					title: '加载中...'
				})
				goodsDetailApi(this.skuId).then(res => {
					uni.hideLoading()
					if (res.code === 200) {
						const resData = res.data;
						this.goodsInfo = resData
                        this.initSku=this.goodsInfo.sku_id
						// 构建图片样式详情与富文本兜底
						// this.formattedIntroduction = this.formatIntroduction(resData.detail_html || '')
						this.formattedIntroduction = resData.detail_html || ''
						this.buildDetailImages(resData.introduction || '')
						this.getGoodsSpecInfo()
						// 先请求到当前位置/选择的地址，再请求运费
						this.refreshFreightInfo()
					} else {
						uni.showToast({
							title: res.message || '获取详情失败',
							icon: 'none'
						})
					}
				})
			},
			// 初始化定位并查询配送承诺
			async initLocationAndDelivery() {
				// 防止重复调用（onLoad 与 onShow 都可能触发）
				if (this._initLocationInProgress) return
				this._initLocationInProgress = true
				try {
					// 优先读取缓存地址
					const cached = uni.getStorageSync('selected_address')
					if (cached && cached.province_id) {
						let addressInfo = await convertApi({
							address: cached.full_address
						})
						const province_id = addressInfo.data.province_id || addressInfo.data.provinceId || ''
						const city_id = addressInfo.data.city_id || addressInfo.data.cityId || ''
						const county_id = addressInfo.data.county_id || addressInfo.data.countyId || ''
						const town_id = addressInfo.data.town_id || addressInfo.data.townId || ''
						this.addressRegionIds = {
							province_id,
							city_id,
							county_id,
							town_id
						}
						const areaNames = cached.full_address
						this.addressInfo.receiver_name = cached.receiver_name
						this.addressInfo.receiver_mobile = cached.receiver_mobile
						this.addressInfo.area = areaNames || this.addressInfo.area
						this.addressInfo.address = cached.address || cached.detail_address || this.addressInfo.address
						this.addressInfo.id = cached.id || this.addressInfo.id
						this.safeUpdateDeliveryPromise()
						this.GoodSales({
							sku_id: this.skuId
						})
						return
					}
					// 无缓存则读取用户地址列表，优先默认地址，否则取第一个
					let user_id = (uni.getStorageSync('user_info') || {}).id || ''
					let resData = await addressListApi(user_id)
					if (resData && resData.code === 200) {
						let addressList = resData.data.list || []
						let selected = null
						if (Array.isArray(addressList) && addressList.length) {
							selected = addressList.find(a => a.is_default === 1 || a.is_default === true)
							if (!selected) selected = addressList[0]
						}
						console.log(selected, 'selectedaddress');

						if (selected) {
							let addressInfo = await convertApi({
								address: selected.full_address
							})
							const province_id = addressInfo.data.province_id || addressInfo.data.provinceId || ''
							const city_id = addressInfo.data.city_id || addressInfo.data.cityId || ''
							const county_id = addressInfo.data.county_id || addressInfo.data.countyId || ''
							const town_id = addressInfo.data.town_id || addressInfo.data.townId || ''
							this.addressRegionIds = {
								province_id,
								city_id,
								county_id,
								town_id
							}
							this.addressInfo.area = selected.full_address
							this.addressInfo.address = selected.address || selected.detail_address || this.addressInfo
								.address
							this.addressInfo.id = selected.id || this.addressInfo.id
							this.safeUpdateDeliveryPromise()
							this.GoodSales({
								sku_id: this.skuId
							})
							return
						}
					}
					// 若走到这里说明既无缓存也无地址列表，尝试获取当前位置并尝试用后端逆地理接口回填省市区
					try {
						uni.showLoading({
							title: '获取定位中...'
						})
						const loc = await new Promise((resolve, reject) => {
							uni.getLocation({
								type: 'wgs84',
								success: (r) => resolve(r),
								fail: (e) => reject(e)
							})
						})
						uni.hideLoading()
						if (loc && loc.latitude && loc.longitude) {
							this.addressInfo.latitude = loc.latitude
							this.addressInfo.longitude = loc.longitude
							// 显示经纬作为兜底文本
							this.addressInfo.area = `${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}`
							// 尝试调用后端逆地理接口（若后端实现了此接口可返回 province_id/city_id/county_id）
							try {
								const res = await convertLatLngApi({
									latitude: loc.latitude,
									longitude: loc.longitude
								})
								if (res && res.code === 200 && res.data) {
									const data = res.data
									const province_id = data.province_id || data.provinceId || ''
									const city_id = data.city_id || data.cityId || ''
									const county_id = data.county_id || data.countyId || ''
									const town_id = data.town_id || data.townId || ''
									if (province_id || city_id || county_id) {
										this.addressRegionIds = {
											province_id,
											city_id,
											county_id,
											town_id
										}
										this.addressInfo.area = [
											data.province_name || data.provinceName,
											data.city_name || data.cityName,
											data.county_name || data.countyName
										].filter(Boolean).join(' ')
										this.safeUpdateDeliveryPromise()
										this.GoodSales({
											sku_id: this.skuId
										})
									}
								}
							} catch (err) {
								// 后端逆地理不存在或失败，兜底仅展示经纬
								console.log('reverse geocode failed or not available:', err)
							}
						}
					} catch (locErr) {
						uni.hideLoading()
						console.log('getLocation failed:', locErr)
					}
				} catch (e) {
					// 拒绝定位或其他失败时静默处理
					console.log('initLocationAndDelivery error:', e)
				} finally {
					this._initLocationInProgress = false
				}
			},
			// 若 SKU 与地区均可用，则调用配送承诺
			async safeUpdateDeliveryPromise() {
				const skuId = this.selectedSkuId || this.goodsInfo?.sku_id
				const r = this.addressRegionIds || {}
				if (!skuId || !r.province_id || !r.city_id || !r.county_id) return
				// 去重：相同 sku + 地区 + 数量，在短时间内或请求中不重复打接口
				const requestKey = [
					String(skuId),
					String(this.num || 1),
					String(r.province_id || ''),
					String(r.city_id || ''),
					String(r.county_id || ''),
					String(r.town_id || '')
				].join('|')
				const now = Date.now()
				if (this._deliveryPromiseInFlightKey === requestKey && this._deliveryPromiseInFlight) return
				if (this._deliveryPromiseLastKey === requestKey && this._deliveryPromiseLastAt && (now - this._deliveryPromiseLastAt) < 300) return
				this._deliveryPromiseInFlight = true
				this._deliveryPromiseInFlightKey = requestKey
				this._deliveryPromiseLastKey = requestKey
				this._deliveryPromiseLastAt = now
				try {
					const params = {
						sku_id: String(skuId),
						sku_num: this.num || 1,
						province_id: r.province_id,
						city_id: r.city_id,
						county_id: r.county_id,
						town_id: r.town_id || undefined
					}
					console.log(params, 'safeUpdateDeliveryPromise');

					const res = await deliveryTimeApi(params)

					if (res && res.code === 200) {
						let data = res.data
						console.log(data, 'deliveryTimeApi');
						this.$set(this.goodsInfo, 'deliveryStatus', data.delivery_promise || '')
					}
				} catch (err) {
					console.log('deliveryTimeApi error:', err)
				} finally {
					this._deliveryPromiseInFlight = false
				}
			},
			// 统一入口：先请求到当前位置/选择的地址，再请求运费
			async refreshFreightInfo() {
				try {
					await this.initLocationAndDelivery()
				} catch (e) {
					// 静默兜底：没有地区信息时 getFreightInfo 会直接 return
				}
				this.getFreightInfo()
			},
			// 查询当前商品运费
			getFreightInfo() {
				// 运费已由商品价格覆盖，不再请求运费接口
				return
			},

			// 解析 introduction HTML，提取所有图片链接用于图片流展示
			buildDetailImages(html) {
				try {
					const urls = []
					if (html && typeof html === 'string') {
						const imgReg = /<img[^>]*src=["']([^"']+)["'][^>]*>/gi
						let match
						while ((match = imgReg.exec(html)) !== null) {
							urls.push(match[1])
						}
					}
					// 兜底：若无详情长图，则使用轮播图
					if ((!urls || urls.length === 0) && this.goodsInfo && Array.isArray(this.goodsInfo.banners)) {
						this.detailImages = this.goodsInfo.banners.map(b => b.shortPath || b)
					} else {
						this.detailImages = urls
					}
				} catch (e) {
					this.detailImages = []
				}
			},

			// 将 img 标签统一为自适应宽度
			formatIntroduction(html) {
				if (!html || typeof html !== 'string') return ''
				let h = html
				// 移除可能的固定宽高
				h = h.replace(/\s(width|height)=["'][^"']*["']/gi, '')
				// 给 img 注入样式
				h = h.replace(/<img/gi, '<img style="max-width:100%;width:100%;height:auto;display:block;"')
				return h
			},

			onDetailImgError(idx) {
				if (typeof idx === 'number') {
					this.detailImages.splice(idx, 1)
				}
			},


			// 图片加载失败处理
			handleImageError(img) {
				console.error('图片加载失败：', img.shortPath)
			},

			// 减少数量
			decrement() {
				if (this.num > 1) {
					this.num--
				}
			},

			// 增加数量
			increment() {
				this.num++
			},

			// 选择地址
			openAddress() {
				app.goto('/my/address/addressList');
			},
			// 打开评论页
			openComment() {
				const skuId = this.selectedSkuId || this.goodsInfo?.sku_id
				getComponentApi({
					sku_id: String(skuId),
					hiddenH5Nav: true
				}).then(res => {
					if (res.code === 200) {
						const resData = res.data;
						console.log(resData, 'getComponentApi jdShopComment');
						const url = resData.component_url
						uni.navigateTo({
							url: `/shopEx/jdShop/commonWeb?url=${encodeURIComponent(url)}`
						});
					} else {
						uni.showToast({
							title: res.message || '暂无评价',
							icon: 'none'
						})
					}
				})
			},

			// // 联系客服
			// goToService() {
			// 	// uni.showToast({
			// 	// 	title: '联系客服功能',
			// 	// 	icon: 'none'
			// 	// })

			// 	const serviceUrl = 'https://work.weixin.qq.com/kfid/kfc9d8371ebe8f112f8';
			// 	uni.navigateTo({
			// 		url: `/pages/index/webView?url=${encodeURIComponent(serviceUrl)}`
			// 	});
			// },
			// 判断商品是否有货
			GoodSales(item) {
				console.log(this.addressRegionIds, 'this.addressRegionIds');
				const params = {
					province: this.addressRegionIds.province_id || '',
					city: this.addressRegionIds.city_id || '',
					county: this.addressRegionIds.county_id || '',
					town: this.addressRegionIds.town_id || ''
				}
				// 去重：相同 sku + 地区，在短时间内或请求中不重复打接口
				const sku = item && item.sku_id ? String(item.sku_id) : ''
				if (!sku) return
				const requestKey = [sku, params.province, params.city, params.county, params.town].join('|')
				const now = Date.now()
				if (this._goodSalesInFlightKey === requestKey && this._goodSalesInFlight) return
				if (this._goodSalesLastKey === requestKey && this._goodSalesLastAt && (now - this._goodSalesLastAt) < 300) return
				this._goodSalesInFlight = true
				this._goodSalesInFlightKey = requestKey
				this._goodSalesLastKey = requestKey
				this._goodSalesLastAt = now
				goodsStockApi(item.sku_id, params).then(res => {
					if (res.code == 200) {
						const resData = res.data

						this.stock_desc = resData.stock.stock_state_desc || null
					}
				}).catch(err => {
					console.log('goodsStockApi error:', err)
				}).finally(() => {
					this._goodSalesInFlight = false
				})
			},
			// 获取规格（新结构）
			getGoodsSpecInfo() {
				goodsSpecsApi(this.goodsInfo.sku_id).then(res => {
					if (res.code === 200) {
						const resData = res.data
						console.log(resData, 'goodsSpecsApi')
						this.specs = resData?.specs || []
						this.skuMatrix = resData?.sku_matrix || resData?.skuMatrix || {}
						// 默认选中：优先用详情返回的 sku_id（initSku），找不到再回退到每组第一个
						const targetSku = this.initSku || this.goodsInfo?.sku_id || this.skuId
						const applied = this.applySkuToSelections(targetSku)
						if (!applied) {
							this.activeSelections = this.specs.map(() => 0)
							const skuId = this.resolveSkuIdBySelections()
							this.setSelectedSkuId(skuId)
							// 默认用第一个规格的选项图
							const first = this.specs && this.specs[0] && this.specs[0].spec_options ? this.specs[0]
								.spec_options[0] : null
							if (first && first.image_url) {
								this.goodsDetails = this.goodsDetails || {}
								this.goodsDetails.imgUrl = first.image_url
							}
						}
						// 初次规格确定后，如已定位，尝试查询配送时效
						this.safeUpdateDeliveryPromise()
						// 初次打开时查询默认规格价格
						this.querySpecPrice(this.selectedSkuId)
					} else {
						uni.showToast({
							title: res.message || '失败',
							icon: 'none'
						})
					}
				})
			},

			// 查询规格价格（若接口返回多字段尝试多兜底）
			querySpecPrice(skuId) {
				if (!skuId) return
				// 缓存命中直接赋值，不再请求
				if (this.priceCache.hasOwnProperty(skuId)) {
					this.goodsDetails = this.goodsDetails || {}
					this.$set(this.goodsDetails, 'sellPrice', this.priceCache[skuId])
					return
				}
				goodsPriceApi(skuId).then(res => {
					if (res.code === 200) {
						let data = res.data
						// 可能的字段名兜底
						const priceVal = data?.price || data?.sell_price || data?.jdPrice || data?.p || data
							?.value || data?.result?.price || 0
						this.goodsDetails = this.goodsDetails || {}
						this.$set(this.goodsDetails, 'sellPrice', priceVal)
						// 写入缓存
						this.$set(this.priceCache, skuId, priceVal)
					} else {
						console.log('goodsPriceApi fail', res.message)
					}
				}).catch(err => {
					console.log('goodsPriceApi error:', err)
				})
			},

			buyNow() {
				// 防抖：短时间内重复点击忽略
				if (this.isBuying) return;
				this.isBuying = true;
				setTimeout(() => {
					this.isBuying = false
				}, 800);
				// 当realAuthInfo存在，但is_realname不存在或为0时，都执行认证逻辑
				// if (app.globalData.realAuthInfo &&
				// 	(app.globalData.realAuthInfo.is_realname === 0 ||
				// 		app.globalData.realAuthInfo.is_realname === undefined ||
				// 		app.globalData.realAuthInfo.is_realname === null
				// 	)) {
				// 	uni.showModal({
				// 		title: '提示',
				// 		content: '请先完成实名认证',
				// 		confirmText: '去认证',
				// 		cancelText: '暂不',
				// 		success: (res) => {
				// 			if (res.confirm) {
				// 				// 用户点击确定按钮
				// 				uni.navigateTo({
				// 					url: '/my/my/setrealname',
				// 					success: () => {
				// 						console.log('成功跳转到实名认证页面');
				// 					},
				// 					fail: (err) => {
				// 						console.error('跳转失败:', err);
				// 						uni.showToast({
				// 							title: '跳转失败，请稍后再试',
				// 							icon: 'none'
				// 						});
				// 					}
				// 				});
				// 			}
				// 		}
				// 	});
				// 	return;
				// }
				// 若有规格则打开规格选择弹层；若无规格则直接发起购买
				if (this.specs && this.specs.length > 0) {
					// 打开前兜底：用户未手动选规格时，默认选中详情 sku
					if (!this.hasUserSelectedSpec) {
						const targetSku = this.initSku || this.goodsInfo?.sku_id || this.skuId
						this.applySkuToSelections(targetSku)
					}
					this.isShowSpe = true;
					return;
				}
				// 无规格：确保 selectedSkuId 存在并直接提交下单
				this.selectedSkuId = this.selectedSkuId || this.goodsInfo?.sku_id || this.skuId;
				this.isShowSpe = false;
				// 直接提交订单（buyNowSubmit 内含提交锁避免重复下单）
				this.buyNowSubmit();
			},

			// 立即购买
			buyNowSubmit() {
				// 防止重复提交下单
				if (this.isSubmittingOrder) return;
				this.isSubmittingOrder = true;
				uni.showLoading({
					title: '提交中'
				});
				// 必填字段校验
				const userId = uni.getStorageSync('user_info')?.id
				const skuId = this.selectedSkuId || this.goodsInfo.sku_id
				const quantity = this.num
				const addr = this.addressInfo
				if (!userId) {
					uni.showToast({
						title: '用户未登录',
						icon: 'none'
					});
					this.isSubmittingOrder = false;
					return
				}
				if (!skuId) {
					uni.showToast({
						title: '商品信息缺失',
						icon: 'none'
					});
					this.isSubmittingOrder = false;
					return
				}
				if (!addr || !addr.id) {
					uni.showToast({
						title: '请选择配送地址',
						icon: 'none'
					});
					this.isSubmittingOrder = false;
					return
				}
				if (this.stock_desc == '无货' || this.stock_desc == '') {
					uni.showToast({
						title: '商品无货',
						icon: 'none'
					});
					this.isSubmittingOrder = false;
					return
				}
				// 组装下单数据
				const orderData = {
					sku_list: [{
						skuId: String(skuId),
						quantity: quantity
					}],
					address_id: this.addressInfo.id || '',
					remark: '',
				}
				// 发起下单请求
				// uni.showToast({ title: '下单接口维护中', icon: 'none' })
				createOrderApi(orderData).then(res => {
					if (res.code === 200) {
						this.order_no = res.data.order_no || ''
						// 下单成功，准备发起支付：打开支付选择弹窗
						uni.navigateTo({
							url: `/shopEx/jdShop/order/orderDetail?order_no=${this.order_no}`
						})
					} else {
						uni.showToast({
							title: res.message || '下单失败',
							icon: 'none'
						})
					}
				}).catch(() => {
					uni.showToast({
						title: '下单接口异常',
						icon: 'none'
					})
				}).finally(() => {
					this.isSubmittingOrder = false;
					uni.hideLoading();
				})
			},

			// ===============余额支付二次确认===============
			confirmPay() {
				// 关闭弹框
				this.$refs.customModal.close();
				// 发起支付请求
				app.post('/api/jd/orders/pay', {
					pay_type: 2,
					order_no: this.order_no,
					pay_money: this.goodsDetails.sellPrice
				}, (res) => {
					if (res.code == 200) {
						uni.showToast({
							title: '支付成功',
							icon: 'success'
						});
						setTimeout(() => {
							uni.reLaunch({
								url: '/shopEx/jdShop/order/orderDetail?order_no=' + this.order_no
							})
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
			},

		}
	}
</script>

<style lang="scss" scoped>
	/* 红色价格条 */
	.price-strip {
		width: 100%;
		height: 128rpx;
		background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 12px 0 16px;
		box-sizing: border-box;
		color: #fff;

		.left {
			display: flex;
			flex-direction: column;
			align-items: baseline;
			gap: 10px;
		}

		.price-num {
			font-size: 26px;
			font-weight: 700;
			line-height: 1;
		}

		.origin {
			font-size: 12px;
			opacity: 0.8;
			text-decoration: line-through;
		}

		.sold {
			font-size: 12px;
			opacity: 0.95;
		}

		.right {
			position: relative;
			display: flex;
			align-items: center;
			justify-content: center;
		}

		.dog-head {
			position: absolute;
			top: -68rpx;
			right: 0;
			width: 196rpx;
			height: 196rpx;
		}
	}

	/* 页面基础样式 */
	.goods-detail-page {
		background-color: rgba(245, 245, 245, 1);
		min-height: 100vh;
		font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", Helvetica, Arial, sans-serif;
		transition: all 0.3s ease;
		/* 平滑过渡效果 */
	}

	/* 锁定底层页面滚动 */
	.goods-detail-page.lock-scroll {
		overflow: hidden;
		height: 100vh;
		/* 固定高度防止页面跳动 */
		position: fixed;
		/* 固定定位彻底锁定滚动 */
		width: 100%;
	}

	/* 购物车弹窗样式 */
	.mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
		z-index: 998;

		.wrapper {
			display: flex;
			flex-direction: column;
			height: 100%;
			/* 占满弹窗高度 */
		}
	}

	.Spe_box {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		background-color: #fff;
		border-radius: 16px 16px 0 0;
		z-index: 999;
		/* 弹窗高度固定为屏幕80%，确保有明确的高度限制 */
		height: 80vh;
		max-height: 600px;
		/* 最大高度限制，适配大屏幕 */
		overflow: hidden;
		/* 隐藏弹窗自身的滚动 */
	}

	.ordering-cart-dialog {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		background-color: #fff;
		border-radius: 16px 16px 0 0;
		z-index: 999;
		/* 弹窗高度固定为屏幕80%，确保有明确的高度限制 */
		height: 80vh;
		max-height: 600px;
		/* 最大高度限制，适配大屏幕 */
		overflow: hidden;
		/* 隐藏弹窗自身的滚动 */

		.wrapper {
			display: flex;
			flex-direction: column;
			height: 100%;
			/* 占满弹窗高度 */
		}

		/* 顶部标题栏（固定不滚动） */
		.top {
			padding: 16px;
			border-bottom: 1px solid #eee;
			background-color: #fff;
			z-index: 10;
			/* 固定标题栏高度，确保滚动容器可计算剩余高度 */
			height: 50px;
			box-sizing: border-box;

			.title {
				font-size: 16px;
				font-weight: bold;
			}

			.close {
				color: #FF4C4C;
				font-size: 14px;
			}
		}

		/* 商品列表滚动容器 */
		.goods-scroll-container {
			/* 计算剩余高度：弹窗高度 - 标题栏高度 */
			height: calc(100% - 270rpx);
			overflow-y: auto;
			/* 强制显示垂直滚动条 */
			-webkit-overflow-scrolling: touch;
			/* iOS平滑滚动优化 */
			padding: 0 16px;
			/* tabindex 无效为 CSS 属性，去除避免编译告警 */

			/* 强制显示滚动条（解决部分浏览器不显示问题） */
			&::-webkit-scrollbar {
				width: 6px;
				/* 滚动条宽度 */
				display: block;
			}

			&::-webkit-scrollbar-track {
				background: #f5f5f5;
				border-radius: 3px;
			}

			&::-webkit-scrollbar-thumb {
				background: #ccc;
				border-radius: 3px;
			}

			&::-webkit-scrollbar-thumb:hover {
				background: #aaa;
			}

			.content {
				padding: 16px 0;
				margin-bottom: 150rpx;

				.item {
					margin-bottom: 20rpx;
					padding-bottom: 16px;
					border-bottom: 1px solid #f5f5f5;

					/* 最后一项移除底部间距，避免被截断 */
					&:last-child {
						margin-bottom: 0;
						padding-bottom: 0;
						border-bottom: none;
					}

					.img {
						width: 80px;
						height: 80px;
						margin-right: 12px;

						image {
							width: 100%;
							height: 100%;
							border-radius: 8px;
						}
					}

					.name {
						font-size: 14px;
						color: #333;
						margin-bottom: 8px;
						overflow: hidden;
						text-overflow: ellipsis;
						display: -webkit-box;
						line-clamp: 2;
						/* standard property for compatibility */
						-webkit-line-clamp: 2;
						-webkit-box-orient: vertical;
					}

					.det {
						font-size: 12px;
						color: #999;
						margin-bottom: 8px;
					}

					.bottom {
						.price {
							color: #e60012;
							font-weight: bold;
						}

						.minus,
						.plus {
							padding: 0 8px;
						}

						.num {
							width: 40px;
							text-align: center;
						}
					}
				}

				.empty-cart {
					text-align: center;
					padding: 40px 0;
					color: #999;
					font-size: 14px;
				}
			}
		}
	}

	/* 购物车结算栏 */
	.count-navbar {
		width: 100%;
		padding: 0 10px;
		position: fixed;
		bottom: 20px;
		left: 0;
		z-index: 9;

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
			background-color: #e60012;
		}
	}

	/* 顶部返回栏 */
	.detail-header {
		position: absolute;
		top: 40px;
		left: 0;
		z-index: 10;
		padding: 16px;
	}

	.header-back {
		position: relative;
		width: 24px;
		height: 24px;
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1;
		background-color: rgba(0, 0, 0, 0.3);
		border-radius: 50%;
	}

	.back-bg {
		position: absolute;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background-color: rgba(0, 0, 0, 0.3);
		z-index: -1;
		backdrop-filter: blur(2px);
	}

	/* 商品轮播图 */
	.goods-banner {
		width: 100%;
		background-color: #f5f5f5;
		box-sizing: border-box;
		position: relative;
	}

	.banner-swiper {
		width: 100%;
		height: 390px;
		overflow: hidden;
	}

	.banner-img {
		width: 100%;
		height: 100%;
		display: block;
		object-fit: cover;
	}

	/* 核心信息面板 */
	.info-panel {

		.price-info {
			padding: 10px;
			background-color: #fff;
			margin-bottom: 10px;
		}

		.rebate-info {
			margin-top: 12rpx;
			display: inline-flex;
			align-items: center;
			padding: 0 10rpx;
			line-height: 40rpx;
			height: 40rpx;
			border-radius: 8rpx;
			opacity: 1;
			background: #ffeded;
			color: #e61c2c;
			font-size: 24rpx;

		}

		/* 价格行 */
		.price-row {
			display: flex;
			flex-direction: column;
			justify-content: center;
			margin-bottom: 8px;

			.cu-price {
				display: flex;
				align-items: center;

				.ai-tag {
					height: 20px;
					border: 1px solid #e60012;
					color: #e60012;
					margin-left: 20px;
				}
			}

			.current-price {
				font-size: 28px;
				color: #e60012;
				font-weight: 700;
				line-height: 1.2;
				margin-right: 20px;
			}

			.tag-zx {
				width: 49px;
				height: 18px;
				margin-right: 20px;
			}

			.tag-zg {
				width: 90px;
				height: 18px;
			}

			.origin-price {
				font-size: 14px;
				color: #999;
				text-decoration: line-through;
				margin-left: 12px;
				line-height: 1;
			}
		}

		/* 标题行 */
		.title-row {
			margin-bottom: 10px;
			padding: 24rpx 20rpx;
			background-color: #fff;

			.self-operated-tag {
				background-color: #e60012;
				color: #fff;
				font-size: 12px;
				padding: 2px;
				border-radius: 3px;
				margin-right: 8px;
				line-height: 1;
				width: 120rpx;
			}

			.goods-title {
				font-size: 16px;
				color: #212121;
				line-height: 1.4;
				font-weight: bolder;
				overflow: hidden;
				text-overflow: ellipsis;
				line-clamp: 2;
				/* standard property for compatibility */
				-webkit-line-clamp: 2;
				-webkit-box-orient: vertical;
			}
		}

		/* 通用信息行样式 */
		.specs-row,
		.logistics-row,
		.policy-row {
			display: flex;
			align-items: center;
			background: #fff;
			padding: 8px 10px;
			font-size: 14px;
			color: #212121;
		}

		.list-icon {
			width: 36rpx;
			height: 36rpx;
			margin-right: 20rpx;
		}

		.comments-row {
			justify-content: space-between;
			margin-bottom: 20rpx;
		}

		.comments-left {
			display: flex;
			align-items: center;
		}

		.selectable {
			cursor: pointer;
			margin-bottom: 20rpx;
		}

		.row-label {
			color: #999;
		}

		.row-value {
			flex: 1;
		}

		.clamp-1 {
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		/* 属性标签行 */
		.attr-row {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
			padding: 10px;
			margin-bottom: 10px;
			background: #fff;
		}

		.attr-item {
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			text-align: center;
			padding: 4px 10px;
			font-size: 12px;
			line-height: 1;
			gap: 10px;
		}

		.attr-item text:last-child {
			color: #999999;
		}

		/* 属性更多箭头 */
		.attr-more {
			display: flex;
			align-items: center;
			justify-content: center;
			padding: 0 6px;
		}

		/* 物流行 */
		.logistics-left {
			flex: 1;
			display: flex;
			flex-direction: column;
		}

		.logistics-status {
			font-weight: 600;
			margin-bottom: 2px;
			color: #e60012;
		}

		.logistics-extra {
			font-size: 12px;
			color: #666;
			margin-top: 2px;
		}

		/* 政策行 */
		.policy-text {
			flex: 1;
			margin-left: 6px;
			font-size: 12px;
			color: #666;
		}

		/* 名称下方图片内容 */
		.name-images {
			display: flex;
			gap: 6px;
			padding-top: 6px;
		}

		.name-image {
			flex: 1;
			height: 61px;
			border-radius: 8px;
			background: #f7f7f7;
			object-fit: cover;
		}

		/* 商品编号行 */
		.sku-row {
			font-size: 14px;
			color: #666;
			margin-bottom: 12px;

			.sku-label {
				color: #999;
				margin-right: 4px;
			}
		}



		/* 服务信息行 */
		.service-row {
			font-size: 14px;
			color: #333;
			margin-bottom: 10px;

			.service-label {
				color: #999;
				margin-right: 6px;
			}
		}

		/* 配送信息行 */
		.delivery-row {
			font-size: 14px;
			color: #333;
			margin-bottom: 10px;

			.delivery-label {
				color: #999;
				margin-right: 6px;
				margin-right: 20px;
			}

			.delivery-tag {
				color: #E61C2C;
				padding: 2px 4px;
				border-radius: 4px;
				font-size: 12px;
				text-align: center;
				line-height: 1;
				border: 1px solid #e61c2c;
			}
		}

		/* 地址行 */
		.address-row {
			display: flex;
			align-items: center;
			font-size: 14px;
			color: #333;

			.address {
				display: flex;
				flex-direction: column;
				flex: 1;
			}

			.delivery {
				display: flex;
				justify-content: space-between;
				width: 100%;
			}

			.address-label {
				color: #212121;
				margin-right: 6px;
				font-size: 14px;
			}

			.address-value {
				flex: 1;
				line-height: 1.4;
			}

			.delivery-tip {
				width: 100%;
				font-size: 12px;
				color: #666;
				margin-top: 4px;
				line-height: 1.2;
			}
		}
	}

	/* 属性弹框 */
	.attr-modal-wrap {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 1000;
	}

	.attr-modal {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		transform: translateY(0);
		width: 100%;
		max-height: 70vh;
		background: #fff;
		border-top-left-radius: 16px;
		border-top-right-radius: 16px;
		overflow: hidden;
		box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.12);
		z-index: 999;
		animation: sheetUp .22s ease-out;
	}

	.attr-modal-header {
		position: relative;
		padding: 12px 16px;
		text-align: center;
		border-bottom: 1px solid #f0f0f0;
	}

	.attr-modal-title {
		font-weight: 600;
		color: #212121;
	}

	.attr-modal-close {
		position: absolute;
		right: 8px;
		top: 8px;
	}

	.attr-modal-body {
		max-height: calc(70vh - 50px);
		padding: 8px 16px 16px;
	}

	.attr-row-item {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 10px 0;
		border-bottom: 1px solid #f7f7f7;
	}

	.attr-row-item:last-child {
		border-bottom: none;
	}

	.attr-name {
		width: 80px;
		color: #999;
		flex-shrink: 0;
	}

	.attr-value {
		color: #212121;
		flex: 1;
	}

	@keyframes sheetUp {
		from {
			transform: translateY(100%);
		}

		to {
			transform: translateY(0);
		}
	}

	/* 图文详情 */
	.img-detail {
		background-color: #fff;
		padding-top: 10px;
		font-weight: bolder;

		.divider {
			display: flex;
			justify-content: space-between;
			align-items: center;

			.line {
				height: 1px;
				width: 30%;
				background: #eeeeee;
				margin: auto;
			}
		}


		/* 图片样式容器 */
		.detail-images {
			padding: 10px 10px 58px;
		}

		.detail-img {
			width: 100%;
			display: block;
			background-color: #f7f7f7;
		}
	}

	.detail-content {
		padding: 0 10px 58px;
	}

	.add-action-bar {
		position: fixed;
		bottom: 0;
		left: 0;
		width: 100%;
		height: 58px;
		display: flex;
		align-items: center;
		background-color: #fff;
		border-top: 1px solid #eee;
		padding: 0 10px;
		box-sizing: border-box;
		z-index: 999;
	}

	/* 底部操作栏 */
	.bottom-action-bar {
		position: fixed;
		bottom: 0;
		left: 0;
		width: 100%;
		height: 58px;
		display: flex;
		align-items: center;
		background-color: #fff;
		border-top: 1px solid #eee;
		padding: 0 20rpx;
		box-sizing: border-box;
		// z-index: 999;

		.img {
			width: 24px;
			height: 24px;
		}

		.bar-item {
			flex: 1;
			display: flex;
			flex-direction: column;
			// align-items: center;
			// justify-content: center;
			margin-left: 25rpx;
			justify-content: flex-start;
			font-size: 11px;
			color: #999;
			cursor: pointer;
			position: relative;
			/* 用于角标定位 */
		}

		.action-btn {
			height: 40px;
			line-height: 40px;
			padding: 0 15px;
			border-radius: 20px;
			font-size: 16px;
			margin: 0 5px;
		}

		.add-cart {
			background-color: #fff;
			color: #E61C2C;
			border: 1px solid #e61c2c;
		}

		.buy-now {
			padding-bottom: env(safe-area-inset-bottom);
			width: 100%;
			background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
			color: #fff;
		}

		/* 底部购物车按钮的角标样式 */
		.nums {
			position: absolute;
			top: -5px;
			right: 25%;
			width: 20px;
			height: 20px;
			line-height: 20px;
			text-align: center;
			border-radius: 50%;
			background-color: #e60012;
			color: white;
			font-size: 12px;
			font-weight: bold;
		}
	}

	.shopSep {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		padding: 20rpx 40rpx;
		box-sizing: border-box;
		z-index: 999;
		/* 最大高度限制，适配大屏幕 */
		overflow: hidden;
		/* 隐藏弹窗自身的滚动 */
		background: #fff;
		border-top-right-radius: 30rpx;
		border-top-left-radius: 30rpx;

		.top {
			display: flex;
			justify-content: flex-end;

		}

		.center {
			margin-bottom: 160rpx;

			.c_top {
				display: flex;
				align-items: center;

				.c_top_img {
					width: 88px;
					height: 88px;

					image {
						width: 100%;
						height: 100%;
					}
				}

				.c_top_right {
					padding-left: 10px;

					.c_r_box {
						display: flex;
						align-items: center;
						margin-bottom: 10px;

						.c_price {
							font-size: 26px;
							color: #E61C2C;
							font-weight: 500;
							margin-right: 10px;
						}

						.tag-zx {
							width: 49px;
							height: 18px;
						}
					}

				}


			}

			.c_center {
				min-height: 20px;
				max-height: 60vh;
				overflow: auto;

				.list {
					margin-top: 10px;
					margin-bottom: 20px;
				}

				.li_title {
					color: #212121;
					font-size: 15px;
					font-weight: 500;
				}

				.li_content {
					margin-top: 10px;
					/* 设置为flex布局 */
					display: flex;
					/* 允许自动换行 */
					flex-wrap: wrap;
					/* 水平方向间距 */
					gap: 10rpx;

					/* 可选：添加内边距 */
					.con {
						padding: 4px 8px;
						color: #212121;
						background: #f6f7f9;
						/* 文字居中 */
						display: flex;
						align-items: center;
						opacity: 1;
						border-radius: 6px;
						gap: 6px;
						// margin-right: 10px;
						// overflow: hidden;
						// text-overflow: ellipsis;
						// white-space: nowrap;
					}

					/* 规格选项缩略图样式 */
					.opt-thumb {
						width: 28px;
						height: 28px;
						border-radius: 4px;
						object-fit: cover;
						background: #fff;
						border: 1px solid #eee;
					}

					/* 规格选项文字样式 */
					.opt-label {
						font-size: 14px;
						color: #212121;
						line-height: 1.2;
					}

					.btn-active {
						border: 1px solid #e61c2c;
						background: #fff2f2;
						color: #E61C2C;

					}

					.disabled {
						color: #999 !important;
						background: #f0f0f0 !important;
						border: 1px solid #e0e0e0 !important;
						cursor: not-allowed !important;
						opacity: 0.6 !important;
					}
				}
			}
		}

		.shop_footer {
			position: absolute;
			bottom: env(safe-area-inset-bottom);
			left: 0%;
			width: 100%;
			display: flex;
			align-items: center;
			height: 140rpx;
			line-height: 140rpx;
			padding: 5rpx 0;
			background-color: #fff;

			.action-btn {
				width: 345px;
				height: 90rpx;
				line-height: 90rpx;
				border-radius: 122rpx;
				opacity: 1;
				color: #fff;
				font-size: 30rpx;
				font-weight: bolder;
				background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%) !important;
			}
		}

	}

	/* 数量选择行 */
	.quantity-control {
		display: inline-flex;
		align-items: center;

		.quantity-btn {
			width: 26px;
			height: 26px;
			line-height: 26px;
			text-align: center;
			border: 1px solid #ccc;
			background-color: #EEEEEE;
			font-size: 20px;
			border: 0.5px solid #eeeeee;
		}

		.quantity-btn:disabled {
			opacity: 0.6;
		}

		.quantity-input {
			width: 40px;
			height: 26px;
			line-height: 26px;
			text-align: center;
			font-size: 16px;
			color: #333;
			border-radius: 0;
			border: 0.5px solid #eeeeee;
		}
	}

	/* 无货状态样式 */
	.action-btn.out-of-cart {
		background-color: #f5f5f5;
		color: #212121;
		cursor: not-allowed;
		position: relative;
	}

	/* 无货状态样式 */
	.action-btn.out-of-stock {
		background-color: #f5f5f5;
		color: #fff;
		cursor: not-allowed;
		position: relative;
	}

	/* 价格区域基础样式 */
	.c_r_box {
		position: relative;
		display: flex;
		align-items: center;
	}

	.suk-code {
		width: 310rpx;
		padding: 0 4px;
		font-size: 12px;
		color: #999;
		margin-bottom: 10px;
		border: 1px solid #e61c2c;
		background: #fff2f2;
		border-radius: 8rpx;
	}

	/* 无货状态价格样式 */
	.c_r_box.out-of-stock .c_price {
		color: #999999;
		/* 无货时价格变灰 */
		text-decoration: line-through;
		/* 添加删除线 */
		opacity: 0.7;
		/* 降低透明度 */
	}

	/* 无货标签样式 */
	.tag-no-stock {
		position: relative;
		margin-left: 10px;
		padding: 2px 3px;
		background-color: #f5f5f5;
		color: #ff4444;
		font-size: 12px;
		border-radius: 4px;
		border: 1px solid #ffdddd;
	}

	/* 原标签在无货时的调整 */
	.c_r_box.out-of-stock .tag-zx {
		opacity: 0.5;
		/* 原标签弱化 */
	}
</style>