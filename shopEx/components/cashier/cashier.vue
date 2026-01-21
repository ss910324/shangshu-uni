<template>
	<view class="cashier">
		<view class="cashier__content">
			<view class="amount">
				<view class="amount__label">支付金额</view>
				<view class="amount__value">
					<text class="amount__currency">￥</text>
					<text class="amount__num">{{ displayPayAmount }}</text>
				</view>
				<view class="amount__time">
					<text class="amount__time-label">剩余支付时间：</text>
					<text class="amount__time-value">{{ timeText }}</text>
				</view>
			</view>

			<view class="card">
				<view class="card__title">订单明细</view>
				<view class="card__divider"></view>

				<view class="rows">
					<view class="row" v-for="item in resolvedDetailRows" :key="item.key" :class="{ 'row--clickable': item.key==='coupon' }" @click="item.key==='coupon' && openChooseCoupon()">
						<view class="row__left">
							<view class="row__label">
								<text>{{ item.label }}</text>
								<uni-icons v-if="item.showHelp" type="help" size="16" color="#999999"
									style="margin-left: 8rpx;" @click="onHelp(item.key)" />
							</view>
							<view v-if="item.subLabel" class="row__sub">{{ item.subLabel }}</view>
						</view>
						<view class="row__right" :class="{ 'row__right--minus': item.isMinus }">{{ item.value }}</view>
					</view>
				</view>

				<view v-if="fuliTip" class="tip">{{ fuliTip }}</view>
			</view>

			<view class="card">
				<view class="card__title">选择支付方式</view>
				<view class="card__divider"></view>

				<view class="pay-list">
					<view class="pay-item" v-for="item in resolvedPayMethods" :key="item.id" @click="selectPay(item.id)">
						<image class="pay-item__icon" :src="imgUrl+item.icon" mode="widthFix" />
						<view class="pay-item__mid">
							<view class="pay-item__name">{{ item.name }}</view>
							<view v-if="item.sub" class="pay-item__sub">
								<text class="pay-item__sub-label">{{ item.sub.label }}</text>
								<text class="pay-item__sub-value">{{ item.sub.value }}</text>
							</view>
						</view>
						<uni-icons
							:type="selectedPayId === item.id ? 'checkbox-filled' : 'circle'"
							size="22"
							:color="selectedPayId === item.id ? '#E61C2C' : '#C7C7C7'"
						/>
					</view>
				</view>
			</view>
		</view>

		<view class="footer">
			<button class="footer__btn" :disabled="isExpired" :class="{ 'is-disabled': isExpired }" @click="onConfirm">
				确认支付
			</button>
		</view>
	</view>
</template>

<script>
	const app = getApp()
import {baseURL} from '@/common/comUrl.js'
	export default {
		name: 'Cashier',
		props: {
			orderNo: {
				type: [String, Number],
				default: ''
			},

			goodsPrice: {
				type: [Number, String],
				default: 0
			},
			couponAmount: {
				type: [Number, String],
				default: 0
			},
			fuliDeductAmount: {
				type: [Number, String],
				default: 0
			},
			fuliBaoAmount: {
				type: [Number, String],
				default: 0
			},
			// 可选：如后端直接给“实付金额”，可覆盖计算值
			payAmount: {
				type: [Number, String],
				default: null
			},
			remainingSeconds: {
				type: Number,
				default: 9 * 60 + 59
			},
			autoCountdown: {
				type: Boolean,
				default: true
			},
			fuliTip: {
				type: String,
				default: '将为您默认开启福利宝，此单尊享福利补贴。'
			},
			// 可选：如你想完全自定义“订单明细”的展示，可以传入 detailRows 覆盖默认计算
			detailRows: {
				type: Array,
				default: () => []
			},
			payMethods: {
				type: Array,
				default: () => [
					{
						id: 'wxpay',
						name: '微信支付',
						icon: '/static/img/withdraw-weixin.png'
					},
					{
						id: 'health',
						name: '健康金支付',
						icon: '/static/img/pay-money.png',
						sub: {
							label: '可用余额：',
							value: '120'
						}
					}
				]
			},
			defaultPayId: {
				type: String,
				default: 'wxpay'
			},
			payApi: {
				type: String,
				default: '/api/cashier/autoPay'
			},
			autoPay: {
				// 作为“通用收银台组件”时，是否由组件内部直接发起支付
				type: Boolean,
				default: false
			},
			successUrl: {
				// 支付成功后的跳转地址（仅在 pageMode 下默认跳转；组件模式建议用事件接管）
				type: String,
				default: ''
			},
			extraPayData: {
				// 可选：支付接口除 order_no 外还需要的业务参数（例如 coupon_id、code 等）
				type: Object,
				default: () => ({})
			},
		},
		data() {
			return {
				imgUrl: baseURL,
				selectedPayId: this.defaultPayId,
				secondsLeft: Math.max(0, Number(this.remainingSeconds) || 0),
				timer: null,
				pageMode: false,
				pageOrderNo: '',
				pageGoodsPrice: 0,
				pageCouponAmount: 0,
				pageFuliDeductAmount: 0,
				pageFuliBaoAmount: 0,
				pagePayAmount: null,
				pagePayApi: '/api/cashier/autoPay',
				pageSuccessUrl: '',
				pageExtraPayData: {},
				balance: 0,
				isPaying: false
			}
		},
		computed: {
			effectiveOrderNo() {
				return this.pageMode ? this.pageOrderNo : this.orderNo
			},
			effectiveGoodsPrice() {
				return this.pageMode ? this.pageGoodsPrice : this.goodsPrice
			},
			effectiveCouponAmount() {
				return this.pageMode ? this.pageCouponAmount : this.couponAmount
			},
			effectiveFuliDeductAmount() {
				return this.pageMode ? this.pageFuliDeductAmount : this.fuliDeductAmount
			},
			effectiveFuliBaoAmount() {
				return this.pageMode ? this.pageFuliBaoAmount : this.fuliBaoAmount
			},
			effectivePayAmount() {
				const v = this.pageMode ? this.pagePayAmount : this.payAmount
				return v
			},
			computedGoodsTotal() {
				// 规则：实付金额 = 商品金额 + 福利宝 - 优惠券抵扣
				return (
					this.amountToNumber(this.effectiveGoodsPrice) +
					this.amountToNumber(this.effectiveFuliBaoAmount) -
					this.amountToNumber(this.effectiveCouponAmount)
				)
			},
			computedPayAmount() {
				const v = this.effectivePayAmount
				if (v === null || v === undefined || v === '') {
					return this.computedGoodsTotal
				}
				return this.amountToNumber(v)
			},

			resolvedSuccessUrl() {
				console.log(this.org_table,'this.org_table==================');
				if (this.pageMode) {
					return this.org_table=='coupon_invite_purchase'?'/pagesExt/coupon/index':'/pagesExt/myOrder/index'
				}
			},
			resolvedExtraPayData() {
				const base = (this.pageMode ? this.pageExtraPayData : this.extraPayData) || {}
				return (base && typeof base === 'object') ? base : {}
			},
			displayPayAmount() {
				return this.computedPayAmount.toFixed(2)
			},
			resolvedDetailRows() {
				if (Array.isArray(this.detailRows) && this.detailRows.length) return this.detailRows

				const goodsTotal = this.computedGoodsTotal
				const fuliBao = this.amountToNumber(this.effectiveFuliBaoAmount)
				const coupon = this.amountToNumber(this.effectiveCouponAmount)
				const fuliDeduct = this.amountToNumber(this.effectiveFuliDeductAmount)
				const payAmount = this.computedPayAmount
				const goodsPrice = this.amountToNumber(this.effectiveGoodsPrice)
				const rows = [
					{
						key: 'goods_total',
						label: '商品金额',
						value: `￥${goodsPrice.toFixed(2)}`
					},
					{
						key: 'fuli',
						label: '福利宝',
						subLabel: `最高补贴${fuliBao.toFixed(2)}健康金(积分)`,
						showHelp: true,
						value: `￥${fuliBao.toFixed(2)}`
					},
					{
						key: 'coupon',
						label: '优惠券抵扣',
						isMinus: true,
						value: `-￥${coupon.toFixed(2)}`
					},
					// {
					// 	key: 'fuli_service_fee',
					// 	label: '福利金抵扣服务费',
					// 	isMinus: true,
					// 	value: `-￥${fuliDeduct.toFixed(2)}`
					// },
					{
						key: 'payable',
						label: '实付金额',
						value: `￥${payAmount.toFixed(2)}`
					}
				]
				return rows.filter(item => {
					// 过滤掉金额为0的行（如无优惠券抵扣）
					if (item.key === 'coupon' && this.org_table=='coupon_invite_purchase') return false
					if (item.key === 'fuli' && this.org_table=='coupon_invite_purchase') return false
					return true
				})
			},
			resolvedPayMethods() {
				const list = Array.isArray(this.payMethods) ? this.payMethods : []
				return list.map(item => {
					if (item && item.id === 'health') {
						return {
							...item,
							sub: {
								...(item.sub || { label: '可用余额：', value: '' }),
								value: String(this.balance || (item.sub && item.sub.value) || 0)
							}
						}
					}
					return item
				})
			},
			isExpired() {
				return this.secondsLeft <= 0
			},
			timeText() {
				const safeSeconds = Math.max(0, Number(this.secondsLeft) || 0)
				const minutes = Math.floor(safeSeconds / 60)
				const seconds = safeSeconds % 60
				const mm = String(minutes).padStart(2, '0')
				const ss = String(seconds).padStart(2, '0')
				return `${mm}分${ss}秒`
			}
		},
		watch: {
			remainingSeconds: {
				immediate: true,
				handler(v) {
					this.secondsLeft = Math.max(0, Number(v) || 0)
					if (this.autoCountdown) {
						this.startCountdown()
					}
				}
			}
		},
		mounted() {
			if (this.autoCountdown) {
				this.startCountdown()
			}
		},
		onLoad(options) {
			// 作为页面打开时，从 url query 读取参数
			if (!options) return
			console.log(options,'options==================');
			
			this.pageMode = true
			this.pageOrderNo = options.order_no || options.orderNo || ''
			this.pageGoodsPrice = this.amountToNumber(options.goods_price)
			this.pageCouponAmount = this.amountToNumber(options.coupon_amount)
			this.pageFuliDeductAmount = this.amountToNumber(options.fuli_deduct_amount)
			this.pageFuliBaoAmount = this.amountToNumber(options.fuli_bao_amount)
			this.pageExtraPayData.coupon_id = options.coupon_id || 0
			const payAmount = options.pay_money !== undefined ? options.pay_money : options.pay_amount
			this.pagePayAmount = payAmount === undefined || payAmount === null || payAmount === '' ? null : this.amountToNumber(payAmount)
			this.org_table= options.org_table || ''
			const rawSuccessUrl = options.success_url || ''
			try {
				this.pageSuccessUrl = rawSuccessUrl ? decodeURIComponent(String(rawSuccessUrl)) : ''
			} catch (e) {
				this.pageSuccessUrl = String(rawSuccessUrl || '')
			}
			// 可选：额外业务参数
			try {
				if (options.extra_data) {
					const decoded = decodeURIComponent(String(options.extra_data))
					this.pageExtraPayData = JSON.parse(decoded)
				}
			} catch (e) {
				this.pageExtraPayData = {}
			}
			this.fetchBalance()
		},
		beforeDestroy() {
			this.stopCountdown()
		},
		methods: {
			amountToNumber(v) {
				const n = Number(v)
				return Number.isFinite(n) ? n : 0
			},
			fetchBalance() {
				app.get('/api/member/getBalance', {}, res => {
					if (res && res.code === 200) {
						this.balance = (res.data && res.data.health_money) || 0
						return
					}
					this.balance = 0
				})
			},
			startCountdown() {
				this.stopCountdown()
				if (this.secondsLeft <= 0) return
				this.timer = setInterval(() => {
					if (this.secondsLeft <= 1) {
						this.secondsLeft = 0
						this.stopCountdown()
						this.$emit('expired')
						return
					}
					this.secondsLeft -= 1
				}, 1000)
			},
			stopCountdown() {
				if (this.timer) {
					clearInterval(this.timer)
					this.timer = null
				}
			},
			selectPay(id) {
				this.selectedPayId = id
				this.$emit('change', id)
			},
			confirmHealthPay(next) {
				const amountText = this.displayPayAmount
				uni.showModal({
					title: '健康金支付确认',
					content: `将使用健康金支付￥${amountText}，确认继续？`,
					confirmText: '确认支付',
					cancelText: '取消',
					success: (res) => {
						if (res && res.confirm) {
							typeof next === 'function' && next()
						}
					}
				})
			},
			//跳转优惠券
			openChooseCoupon() {
				const org = this.org_table || ''
				const display = String(this.displayPayAmount || '')
				const url = `/pagesExt/coupon/chooseCoupon?org_table=${encodeURIComponent(org)}&displayPayAmount=${encodeURIComponent(this.pageGoodsPrice)}&coupon_id=${encodeURIComponent(this.pageExtraPayData.coupon_id || 0)}`
				uni.navigateTo({ url })
			},
			onCouponSelected(payload) {
				// payload 兼容：可能是 couponId(number) 或 { couponId, couponAmount, couponName }
				const couponId = payload && typeof payload === 'object' ? payload.couponId : payload
				const couponAmount = payload && typeof payload === 'object' ? payload.couponAmount : undefined
				if (couponId !== undefined && couponId !== null && couponId !== '') {
					this.pageExtraPayData = {
						...(this.pageExtraPayData || {}),
						coupon_id: couponId
					}
				}
				if (couponAmount !== undefined && couponAmount !== null && couponAmount !== '') {
					this.pageCouponAmount = this.amountToNumber(couponAmount)
				}
			},
			onHelp(key) {
				this.$emit('help', key)
			},
			onConfirm() {
				if (this.isExpired) return
				// 健康金支付二次确认
				if (this.selectedPayId === 'health') {
					this.confirmHealthPay(() => {
						if (this.pageMode || this.autoPay) {
							this.payNow()
							return
						}
						this.$emit('confirm', {
							payId: this.selectedPayId,
							orderNo: this.effectiveOrderNo,
							payAmount: this.computedPayAmount,
							goodsPrice: this.amountToNumber(this.effectiveGoodsPrice),
							couponAmount: this.amountToNumber(this.effectiveCouponAmount),
							fuliDeductAmount: this.amountToNumber(this.effectiveFuliDeductAmount),
							fuliBaoAmount: this.amountToNumber(this.effectiveFuliBaoAmount)
						})
					})
					return
				}
				if (this.pageMode || this.autoPay) {
					this.payNow()
					return
				}
				this.$emit('confirm', {
					payId: this.selectedPayId,
					orderNo: this.effectiveOrderNo,
					payAmount: this.computedPayAmount,
					goodsPrice: this.amountToNumber(this.effectiveGoodsPrice),
					couponAmount: this.amountToNumber(this.effectiveCouponAmount),
					fuliDeductAmount: this.amountToNumber(this.effectiveFuliDeductAmount),
					fuliBaoAmount: this.amountToNumber(this.effectiveFuliBaoAmount)
				})
			},
			payNow() {
				if (this.isPaying) return
				const hasOrderNo = !!this.effectiveOrderNo
				const extra = this.resolvedExtraPayData
				const hasExtra = extra && typeof extra === 'object' && Object.keys(extra).length > 0
				if (!hasOrderNo && !hasExtra) {
					uni.showToast({ title: '缺少支付参数', icon: 'none' })
					return
				}
				const payType = this.selectedPayId === 'health' ? 2 : 1
				const payMoney = this.amountToNumber(this.computedPayAmount)
				if (payType === 2 && Number(this.balance) < Number(payMoney)) {
					uni.showToast({ title: '健康金余额不足', icon: 'none' })
					return
				}
				this.isPaying = true
				uni.showLoading({ title: '处理中...' })
				const api = this.org_table=='coupon_invite_purchase'?'/api/coupon/invite/purchase':this.pagePayApi
				const payload = {
					...(hasExtra ? extra : {}),
					pay_type: payType,
					order_no: this.effectiveOrderNo,
					member_coupon_id: this.pageExtraPayData.coupon_id || '',
					pay_money:this.displayPayAmount
				}
				if (hasOrderNo) payload.order_no = String(this.effectiveOrderNo)
				app.post(api, payload, (res) => {
					uni.hideLoading()
					this.isPaying = false
					if (!res || res.code !== 200) {
						this.$emit('pay-fail', { orderNo: this.effectiveOrderNo, payType, payMoney, res })
						uni.showToast({ title: (res && res.message) || '支付失败', icon: 'none' })
						return
					}
					// 微信支付：后端返回支付参数
					if (payType === 1) {
						const data = res.data || {}
						uni.requestPayment({
							provider: 'wxpay',
							timeStamp: data.timeStamp ? String(data.timeStamp) : '',
							nonceStr: data.nonceStr,
							package: data.package,
							signType: data.signType || 'MD5',
							paySign: data.paySign,
							success: () => {
							this.$emit('pay-success', { orderNo: this.effectiveOrderNo, payType, payMoney, res })
							uni.showToast({ title: '支付成功', icon: 'success', duration: 1500 })
							setTimeout(() => {
								if (this.resolvedSuccessUrl) {
									uni.navigateTo({ url: this.resolvedSuccessUrl })
								}
							}, 800)
						},
						fail: (err) => {
							const msg = (err && (err.errMsg || err.errmessage)) || ''
							if (msg.includes('cancel')) {
								this.$emit('pay-cancel', { orderNo: this.effectiveOrderNo, payType, payMoney, err })
							} else {
								this.$emit('pay-fail', { orderNo: this.effectiveOrderNo, payType, payMoney, err })
							}
							uni.showToast({ title: msg.includes('cancel') ? '支付已取消' : '支付失败，请重试', icon: 'none' })
						}
					})
					return
					}
					// 健康金支付
					this.$emit('pay-success', { orderNo: this.effectiveOrderNo, payType, payMoney, res })
					uni.showToast({ title: '支付成功', icon: 'success', duration: 1500 })
					setTimeout(() => {
						if (this.resolvedSuccessUrl) {
							uni.navigateTo({ url: this.resolvedSuccessUrl })
						}
					}, 800)
				}, () => {
					uni.hideLoading()
					this.isPaying = false
					this.$emit('pay-fail', { orderNo: this.effectiveOrderNo, payType, payMoney, message: '网络错误' })
					uni.showToast({ title: '网络错误', icon: 'none' })
				})
			}
		}
	}
</script>

<style>
	page {
		background: #f6f6f6;
	}
</style>

<style lang="scss" scoped>
	.cashier {
		min-height: 100vh;
	}

	.cashier__content {
		padding: 30rpx;
		padding-bottom: 220rpx;
	}

	.amount {
		text-align: center;
		padding-top: 10rpx;
		padding-bottom: 30rpx;
	}

	.amount__label {
		font-size: 28rpx;
		color: #333333;
		opacity: 0.7;
	}

	.amount__value {
		margin-top: 16rpx;
		line-height: 1;
		color: #111111;
		font-weight: 600;
	}

	.amount__currency {
		font-size: 40rpx;
		margin-right: 6rpx;
	}

	.amount__num {
		font-size: 76rpx;
	}

	.amount__time {
		margin-top: 18rpx;
		font-size: 26rpx;
		color: #999999;
	}

	.amount__time-value {
		color: #E61C2C;
		font-weight: 500;
	}

	.card {
		background: #ffffff;
		border-radius: 18rpx;
		padding: 26rpx 24rpx;
		margin-bottom: 22rpx;
	}

	.card__title {
		font-size: 30rpx;
		font-weight: 600;
		color: #222222;
	}

	.card__divider {
		height: 2rpx;
		background: #f3f3f3;
		margin-top: 22rpx;
		margin-bottom: 10rpx;
	}

	.rows {
		padding-top: 4rpx;
	}

	.row {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		padding: 18rpx 0;
	}

	.row:nth-last-child(1) {
		padding-bottom: 10rpx;
	}

	.row__left {
		flex: 1;
		padding-right: 16rpx;
	}

	.row__label {
		display: flex;
		align-items: center;
		font-size: 28rpx;
		color: #333333;
	}

	.row__sub {
		margin-top: 8rpx;
		font-size: 24rpx;
		color: #999999;
	}

	.row__right {
		font-size: 28rpx;
		color: #333333;
		text-align: right;
		min-width: 160rpx;
	}

	.row__right--minus {
		color: #E61C2C;
	}

	.row--clickable {
		cursor: pointer;
	}

	.tip {
		margin-top: 8rpx;
		font-size: 24rpx;
		color: #E61C2C;
		line-height: 1.5;
	}

	.pay-list {
		padding-top: 6rpx;
	}

	.pay-item {
		display: flex;
		align-items: center;
		padding: 22rpx 0;
	}

	.pay-item:nth-last-child(1) {
		padding-bottom: 6rpx;
	}

	.pay-item__icon {
		width: 44rpx;
		height: 44rpx;
		margin-right: 18rpx;
	}

	.pay-item__mid {
		flex: 1;
	}

	.pay-item__name {
		font-size: 28rpx;
		color: #333333;
	}

	.pay-item__sub {
		margin-top: 6rpx;
		font-size: 24rpx;
		color: #999999;
	}

	.pay-item__sub-value {
		margin-left: 6rpx;
		color: #FF8812;
		font-weight: 500;
	}

	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		background: #ffffff;
		padding: 18rpx 30rpx;
		padding-bottom: calc(18rpx + env(safe-area-inset-bottom));
	}

	.footer__btn {
		width: 100%;
		height: 96rpx;
		line-height: 96rpx;
		border-radius: 999rpx;
		background: #E61C2C;
		color: #ffffff;
		font-size: 32rpx;
		font-weight: 600;
	}

	.footer__btn.is-disabled {
		opacity: 0.5;
	}
</style>
