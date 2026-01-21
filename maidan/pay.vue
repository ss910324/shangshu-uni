<template>
	<view>
		<block v-if="isload">
			<view class="container">
				<view class="header">
					<view class="flex1">
						<view class="header_name">{{ name }}</view>
					</view>
				</view>
				<view class="page">
					<view class="page_module flex-y-center" @click="handleShowKey">
						<text class="page_tag">￥</text>
						<!-- <input class="page_price flex1" type="digit" @input="inputMoney" placeholder="请输入金额"></input> -->
						<view class="page_price flex-y-center">
							<text v-if="keyHidden && !money" class="page_notice">请输入金额</text>
							<text v-if="money">{{ money }}</text>
							<view v-if="!keyHidden" class="page_cursor"></view>
						</view>
					</view>
				</view>
			</view>

			<view v-if="!keyHidden" class="keyboard_page">
				<view @click="handleHiddenKey" class="keyboard_none"></view>
				<view class="keyboard_key hind_box" :class="menuindex > -1 ? 'tabbarbot' : 'notabbarbot'">
					<image @click="handleHiddenKey" class="key-down" :src="pre_url + '/static/img/pack_up.png'" mode="">
					</image>
					<view class="key-box">
						<view class="number-box clearfix">
							<view v-for="(item, index) in KeyboardKeys" :key="index"
								:class="index === 9 ? 'key key-zero' : 'key'" hover-class="number-box-hover"
								@click="handleKey(item)">{{ item }}</view>
						</view>
						<view class="btn-box">
							<!-- TODO: 需要替换成删除icon -->
							<view class="key" hover-class="number-box-hover" data-key="X" @click="handleKey('X')">×
							</view>
							<view :class="money ? 'key pay_btn' : 'key pay_btn pay-btn-display'"
								hover-class="pay-btn-hover" @tap="topay">付款</view>
						</view>
					</view>
				</view>
			</view>

			<!-- 支付方式弹窗组件 -->
			<pay-popup :show.sync="showPayPopup" :balance="health_money" :money="money" :preUrl="pre_url"
				@confirm="onPayConfirm" @cancel="onPayCancel" />
			<!-- 备注 -->
			<view v-if="isshowremark" class="popup__container popup__remark">
				<view class="popup__overlay" @tap.stop="toggleRemarkModal"></view>
				<view class="popup__modal">
					<view class="popup__title">
						<text class="popup__title-text">备注信息</text>
						<image :src="pre_url + '/static/img/close.png'" class="popup__close"
							style="width:36rpx;height:36rpx" @tap.stop="toggleRemarkModal" />
					</view>
					<view class="popup__content">
						<input type="text" class="remark" v-model="remark"
							placeholder-style="font-size:26rpx;color:#999" placeholder="请填写备注信息" />
					</view>
					<view class="popup__bottom">
						<button class="remark-confirm" @tap="remarkConfirm"
							:style="{ background: t('color1') }">确定</button>
					</view>
				</view>
			</view>
			<!-- 绿色消费券支付弹窗 -->
			<uni-popup ref="customModal" type="center">
				<view class="custom-modal">
					<view class="modal-content">
						<text>订单总金额为：</text>
						<text class="price">¥{{ money }}</text>
					</view>
					<view class="modal-btns">
						<button class="cancel-btn" @click="closeModal">取消</button>
						<button class="confirm-btn" @click="confirmPay">确认支付</button>
					</view>
				</view>
			</uni-popup>
		</block>
	</view>
</template>

<script>
import { Debounce, getopts } from '@/utils/utils.js';
import payPopup from '@/components/payPopup/payPopup.vue'
var app = getApp();

export default {
	data() {
		return {
			loading: false,
			isload: true,
			hiddenmodalput: true,
			moneypay: '',
			name: "",
			money: '',
			paymoney: 0,
			mdkey: 0,
			couponvisible: false,
			couponkey: 0,
			merchant_id: null,
			member_id: null,
			health_money: 0,
			KeyboardKeys: [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, '.'],
			keyHidden: false,
			isshowremark: false,
			//买单备注
			remark: '',
			// 支付弹窗控制
			showPayPopup: false,
			// 支付方式列表（可按需调整图标/字段）
			// 选中的支付方式名称
			selectedPayMethod: '',
		};
	},
	components: {
		payPopup
	},

	onLoad: function (opt) {
		console.log(opt, 'opt');
		this.$nextTick(() => {
			this.merchant_id = opt.merchant_id;
            uni.setStorageSync('MERCHANT_ID',opt.merchant_id);			
			this.getdata();
		});

	},
	onShow: function () {
		if (app.globalData.platform == 'wx' && app.globalData.hide_home_button == 1) {
			uni.hideHomeButton();
		}
	},
	onPullDownRefresh: function () {
		// this.getdata();
	},
	methods: {
		handleHiddenKey() {
			this.keyHidden = true;
		},
		// 显示键盘
		handleShowKey() {
			this.keyHidden = false;
		},
		// 键盘输入
		handleKey(key) {
			const that = this
			const {
				money
			} = this
			// 删除金额
			if (key === 'X') {
				if (money !== '') {
					const payMoney = money.slice(0, money.length - 1)
					that.money = payMoney
				}
			} else {
				// 添加金额
				const payMoney = money + key
				console.log(/^(\d+\.?\d{0,2})$/.test(payMoney), payMoney, 'payMoney')
				if (/^(\d+\.?\d{0,2})$/.test(payMoney)) {
					that.money = payMoney
				}
			}
		},

		getdata: function () {
			var that = this; //获取产品信息
			that.loading = true;
			app.post('/api/maidan/maidanCashre', {
				merchant_id: that.merchant_id,
			}, function (res) {
				that.loading = false;
				that.name = res.data.name;
				that.isload = true;
				that.health_money = res.data.health_money;
				that.member_id = res.data.member_id;
			});
		},
		modalinput: function () {
			this.$refs.dialogInput.open()
		},
		inputMoney: function (e) {
			console.log(e);
			var money = e.detail.value;
			if (!money) money = 0;
			var money = parseFloat(money);
			if (money <= 0) money = 0;
			this.money = money;
		},
		cancel: function () {
			this.hiddenmodalput = true;
		},
		topay: function (e) {
			// 当realAuthInfo存在，但is_realname不存在或为0时，都执行认证逻辑
			// if (app.globalData.scanCodePayIsRealName == 1) {
			// 	if (app.globalData.realAuthInfo &&
			// 		(app.globalData.realAuthInfo.is_realname === 0 ||
			// 			app.globalData.realAuthInfo.is_realname === undefined ||
			// 			app.globalData.realAuthInfo.is_realname === null
			// 		)) {
			// 		uni.showModal({
			// 			title: '提示',
			// 			content: '请先完成实名认证',
			// 			confirmText: '去认证',
			// 			cancelText: '暂不',
			// 			success: (res) => {
			// 				if (res.confirm) {
			// 					// 用户点击确定按钮
			// 					uni.navigateTo({
			// 						url: '/my/my/setrealname',
			// 						success: () => {
			// 							console.log('成功跳转到实名认证页面');
			// 						},
			// 						fail: (err) => {
			// 							console.error('跳转失败:', err);
			// 							uni.showToast({
			// 								title: '跳转失败，请稍后再试',
			// 								icon: 'none'
			// 							});
			// 						}
			// 					});
			// 				}
			// 			}
			// 		});
			// 		return;
			// 	}


			// 打开支付方式弹窗，由用户选择后再提交支付
			this.showPayPopup = true;
			return;
		},
		toPaySubmit: Debounce(function (e) {
			var that = this;
			var money = that.money;
			var couponrid = that.couponrid;
			var usescore = that.usescore;
			var itemId = 0;
			if (that.ispost) return;
			that.ispost = true;
			app.showLoading('提交中');
			app.post('ApiMaidan/maidan', {
				bid: that.bid,
				ymid: that.ymid,
				money: money,
				pay_method: that.selectedPayMethod,
				couponrid: couponrid,
				usescore: usescore,
				mdid: mdid,
				moneyrate: that.moneyrate,
				remark: that.remark,
				soundid: that.soundid,
				usededamount: that.usededamount,
				itemid: itemId,
				useshopscore: that.useshopscore,
				freezemoneyrate: that.freezemoneyrate,
			}, function (res) {
				app.showLoading(false);
				setTimeout(function () {
					that.ispost = false;
				}, 1000)
				if (res.status == 0) {
					app.error(res.message);
					return;
				} else if (res.status == 3) {
					app.alert(res.message, function () {
						app.goto(res.url);
					});
					return;
				}
				app.goto('/api/maidan/pay?id=' + res.payorderid + '&is_maidan=1');
			});
		}, 1000),
		showCouponList: function () {
			this.couponvisible = true;
		},
		handleClickMask: function () {
			this.couponvisible = false;
		},
		toggleRemarkModal: function () {
			this.isshowremark = !this.isshowremark
		},
		remarkConfirm: function () {
			if (this.remark == '') {
				app.error('请填写备注信息');
				return;
			}
			this.isshowremark = false;
		},
		// 支付弹窗确认
		onPayConfirm(payload) {
			console.log(payload, 'payload');
			if (!this.money || this.money == 0) {
				uni.showToast({
					title: '请输入支付金额',
					icon: 'none'
				});
				return;
			}
			const that = this
			that.handleHiddenKey()
			if (payload.item.pay_type == 1) {
				app.post('/api/maidan/pay', {
					type: payload.item.pay_type,
					merchant_id: this.merchant_id,
					member_id: this.member_id,
					price: this.money,
				}, (res) => {
					if (payload.item.pay_type == 1) {
						let resData = (res.data && res.data.original && res.data.original.data) ? res.data.original.data : (res.data || {});
						//#ifdef H5
						if(!resData || !resData.appId || !resData.timeStamp || !resData.nonceStr || !resData.package || !resData.signType || !resData.paySign) {
							uni.showToast({
								title: '支付信息不完整，请稍后再试',
								icon: 'none'
							});
							return;
						}
						WeixinJSBridge.invoke(
							'getBrandWCPayRequest', {
								appId: resData.appId, //公众号名称，由商户传入
								timeStamp: resData.timeStamp, //时间戳，自1970年以来的秒数
								nonceStr: resData.nonceStr, //随机串
								package: resData.package, //支付包
								signType: resData.signType, //微信签名方式：
								paySign: resData.paySign //微信签名
							}, function(res){
								if(res.err_msg == "get_brand_wcpay_request:ok" ) {
									uni.showToast({
										title: '支付成功',
										icon: 'success'
									});
									setTimeout(() => {
										uni.reLaunch({
											url: '/pages/index/index'
										});
									}, 1000)
								} else {
									app.post('/api/maidan/soundCancel', {merchant_id:that.merchant_id}, (res) => {
										console.log(res, '取消支付返回值');
									});
									uni.showToast({
										title: '取消支付',
										icon: 'none'
									});
								} 
								
							});
							
						//#endif
					}
				}, function (err) {
					console.error('支付失败', err)
					uni.showToast({
						title: err.message || '支付失败，请重试',
						icon: 'none'
					})
				})
			} else {
				this.$refs.customModal.open();
			}
		},
		onPayCancel() {
			this.showPayPopup = false;
		},
		confirmPay() {
			this.$refs.customModal.close();
			app.post('/api/maidan/pay', {
				type:2,
				merchant_id: this.merchant_id,
				member_id: this.member_id,
				price: this.money,
			}, (res) => {
				if (res.code == 200) {
					uni.showToast({
						title: '绿色消费券支付成功',
						icon: 'success'
					});
					setTimeout(() => {
						this.showPayPopup = false;
						uni.reLaunch({
							url: '/pages/index/index'
						});
					}, 1000)
				}

			});

		},
		closeModal() {
			this.$refs.customModal.close();
		}
	}
}
</script>
<style scoped lang="scss">
page {
	background: #f0f0f0;
}

.container {
	position: fixed;
	height: 100%;
	width: 100%;
	/* overflow: hidden; */
	overflow-y: scroll;
	z-index: 5;
}

.header {
	position: relative;
	padding: 30rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.header_text {
	font-size: 24rpx;
	color: #666;
}

.header_name {
	font-size: 36rpx;
	color: #333;
	font-weight: bold;
}

.header_icon {
	position: relative;
	height: 85rpx;
	width: 85rpx;
	margin-right: 20rpx;
	border-radius: 10rpx;
}

.header_shop {
	font-size: 28rpx;
	color: #333;
	margin-top: 10rpx;
}

.page {
	position: relative;
	padding: 20rpx 50rpx 20rpx 50rpx;
	border-radius: 30rpx 30rpx 0 0;
	background: #fff;
	box-sizing: border-box;
	width: 100%;
	min-height: calc(100% - 150rpx);
}

.page_title {
	font-size: 24rpx;
	color: #333;
}

.page_module {
	position: relative;
	height: 125rpx;
	border-bottom: 1px solid #f0f0f0;
}

.page_notice {
	color: #999;
	font-size: 32rpx;
	font-weight: normal;
}

.page_tag {
	font-size: 58rpx;
	color: #333;
	font-weight: bold;
}

.page_price {
	margin-left: 20rpx;
	font-size: 54rpx;
	color: #333;
	font-weight: bold;
}

.page_cursor {
	width: 4rpx;
	height: 70rpx;
	background: #1AAD19;
	border-radius: 6rpx;
	animation: twinkling 1.5s infinite;
}

@keyframes twinkling {
	0% {
		opacity: 0;
	}

	90% {
		opacity: .8;
	}

	100% {
		opacity: 1;
	}
}

.info-box {
	position: relative;
	background: #fff;
}

.info-item {
	display: flex;
	align-items: center;
	border-bottom: 1px #f3f3f3 solid;
}

.info-item:last-child {
	border: none
}

.info-item .t1 {
	width: 200rpx;
	height: 120rpx;
	line-height: 120rpx;
	color: #000;
}

.info-item .t2 {
	height: 120rpx;
	line-height: 120rpx;
	color: #000;
	text-align: right;
	flex: 1;
	font-size: 28rpx
}

.info-item .t2 input {
	height: 80rpx;
	line-height: 80rpx;
	border: 1px solid #f5f5f5;
	padding: 0 5px;
	width: 240rpx;
	font-size: 30rpx;
	margin-right: 10rpx
}

.dkdiv {
	margin-top: 20rpx
}

.dkdiv-item {
	width: 100%;
	padding: 30rpx 0;
	background: #fff;
	border-bottom: 1px #ededed solid;
}

.dkdiv-item:last-child {
	border: none;
}

.dkdiv-item .f1 {
	display: block;
}

.dkdiv-item .f2 {
	text-align: right;
	flex: 1
}

.dkdiv-item .f3 {
	width: 30rpx;
	height: 30rpx;
}

.fpay-btn {
	width: 90%;
	margin: 0 5%;
	height: 80rpx;
	line-height: 80rpx;
	margin-top: 40rpx;
	float: left;
	border-radius: 10rpx;
	color: #fff;
	background: #1aac19;
	border: none;
	font-size: 30rpx;
}

.fpay-btn2 {
	width: 90%;
	margin: 0 5%;
	height: 80rpx;
	line-height: 80rpx;
	margin-top: 20rpx;
	float: left;
	border-radius: 10rpx;
	color: #fff;
	background: #e2cc05;
	border: none;
	font-size: 30rpx;
}

.mendian {
	width: 90%;
	line-height: 60rpx;
	border-radius: 10rpx;
	padding: 30rpx 5%;
	height: 800rpx;
	overflow-y: scroll;
	border: none;
	border-radius: 5px;
	-webkit-animation-duration: .5s;
	animation-duration: .5s;
}

.mendian label {
	display: flex;
	align-items: center;
	border-bottom: 1px solid #f5f5f5;
	padding: 20rpx 0;
	color: #333
}

.mendian input {
	margin-right: 10rpx
}

.submit {
	text-align: center
}

.mendian button {
	padding: 20rpx 60rpx;
	border-radius: 40rpx;
	border: 0;
	margin-top: 20rpx;
	color: #fff;
	background: #31C88E
}

.i-as {
	position: fixed;
	width: 100%;
	box-sizing: border-box;
	left: 0;
	right: 0;
	bottom: 0;
	background: #f7f7f8;
	transform: translate3d(0, 100%, 0);
	transform-origin: center;
	transition: all .2s ease-in-out;
	z-index: 900;
	visibility: hidden
}

.i-as-show {
	transform: translate3d(0, 0, 0);
	visibility: visible
}

.i-as-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, .7);
	z-index: 900;
	transition: all .2s ease-in-out;
	opacity: 0;
	visibility: hidden
}

.i-as-mask-show {
	opacity: 1;
	visibility: visible
}

.i-as-header {
	background: #fff;
	text-align: center;
	position: relative;
	font-size: 30rpx;
	color: #555;
	height: 80rpx;
	line-height: 80rpx
}

.i-as-header::after {
	content: '';
	position: absolute;
	top: 0;
	left: 0;
	width: 200%;
	height: 200%;
	transform: scale(.5);
	transform-origin: 0 0;
	pointer-events: none;
	box-sizing: border-box;
	border: 0 solid #e9eaec;
	border-bottom-width: 1px
}

.i-as-cancel {
	margin-top: 20rpx
}

.i-as-cancel button {
	border: 0
}

.i-as-cancel button::after {
	border: 0;
}

.i-as-content {
	height: 700rpx;
	width: 710rpx;
	margin: 20rpx;
}


.op {
	width: 96%;
	margin: 20rpx 2%;
	display: flex;
	align-items: center;
	margin-top: 40rpx
}

.op .btn {
	flex: 1;
	height: 100rpx;
	line-height: 100rpx;
	background: #07C160;
	width: 90%;
	margin: 0 10rpx;
	border-radius: 10rpx;
	color: #fff;
	font-size: 28rpx;
	font-weight: bold;
	display: flex;
	align-items: center;
	justify-content: center
}

.op .btn .img {
	width: 48rpx;
	height: 48rpx;
	margin-right: 20rpx
}


.keyboard_page {
	position: fixed;
	height: 100%;
	width: 100%;
	top: 0;
	left: 0;
	z-index: 999;
}

.keyboard_none {
	position: absolute;
	height: 100%;
	width: 100%;
	top: 0;
	left: 0;
}

.keyboard_key {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	height: 0;
	z-index: 10;
	background: #f7f7f7;
	z-index: 9999999999;
	transition: height 0.3s;
	padding: 20rpx 0 0 0;
}

.hind_box {
	height: 515rpx;
}

.key-box {
	display: flex;
	padding-left: 16rpx;
	padding-bottom: 16rpx;
	padding-bottom: calc(16rpx + constant(safe-area-inset-bottom));
	padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
}

.key-down {
	height: 50rpx;
	width: 50rpx;
	display: block;
	margin: 0 auto;
}

.number-box {
	flex: 3;
}

.number-box .key {
	float: left;
	margin: 16rpx 16rpx 0 0;
	width: calc(100% / 3 - 16rpx);
	height: 90rpx;
	border-radius: 10rpx;
	line-height: 90rpx;
	text-align: center;
	font-size: 40rpx;
	font-weight: bold;
	background-color: #fff;
}

.number-box .key.key-zero {
	width: calc((100% / 3) * 2 - 16rpx);
}

.keyboard .number-box-hover {
	/* 临时定义颜色 */
	background-color: #e1e1e1 !important;
}

.btn-box {
	flex: 1;
}

.btn-box .key {
	margin: 16rpx 16rpx 0 0;
	height: 90rpx;
	border-radius: 10rpx;
	line-height: 90rpx;
	text-align: center;
	font-size: 40rpx;
	font-weight: bold;
	background-color: #fff;
}

.btn-box .pay_btn {
	height: 298rpx;
	line-height: 298rpx;
	font-weight: normal;
	background-color: #1AAD19;
	color: #fff;
	font-size: 32rpx;
}

.btn-box .pay_btn.pay-btn-display {
	background-color: #9ED99D !important;
}

.btn-box .pay_btn.pay-btn-hover {
	background-color: #179B16;
}

.pstime-item {
	display: flex;
	border-bottom: 1px solid #f5f5f5;
	padding: 20rpx 30rpx;
}

.pstime-item .radio {
	flex-shrink: 0;
	width: 32rpx;
	height: 32rpx;
	background: #FFFFFF;
	border: 2rpx solid #BFBFBF;
	border-radius: 50%;
	margin-right: 30rpx
}

.pstime-item .radio .radio-img {
	width: 100%;
	height: 100%
}

/* 广告位 */
.ad-box {
	width: 100%;
	padding-bottom: 20rpx;
}

.ad-item {
	width: 100%;
	display: flex;
	justify-content: center;
	margin-bottom: 20rpx;
	border-radius: 12rpx;
}

.ad-item image {
	max-width: 100%;
	border-radius: 10rpx;
	width: 100%;
}

.flex-sb {
	display: flex;
	justify-content: space-between;
	flex: 1;
	align-items: center;
}

.remark-btn {
	margin-left: 10rpx;
}

.remark-item {
	padding-top: 10rpx;
}

.remark-txt {
	color: #999;
}

.custom-modal {
	background: #fff;
	border-radius: 16rpx;
	padding: 40rpx;
	z-index: 1000;

	.modal-content {
		text-align: center;
		padding: 20rpx 100rpx;
		font-size: 32rpx;

		.price {
			color: #ff4d4f;
			/* 红色 */
			font-weight: bold;
			font-size: 36rpx;
			margin-left: 10rpx;
		}
	}

	.modal-btns {
		display: flex;
		margin-top: 20rpx;

		.cancel-btn,
		.confirm-btn {
			flex: 1;
			width: 48%;
			height: 80rpx;
			line-height: 80rpx;
			border-radius: 40rpx;
			margin: 0 10rpx;
		}

		.cancel-btn {
			background: #f5f5f5;
			color: #333;
		}

		.confirm-btn {
			background: #E62C3B;
			color: #fff;
		}

	}
}
</style>