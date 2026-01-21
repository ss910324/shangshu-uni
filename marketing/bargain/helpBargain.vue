<template>
	<view>
		<view v-if="errorCode == 999">
			<!-- 顶部横幅（组件化） -->
			<BargainHeader :height="height" :navTitle="headerTitle" :subtitle="headerSubtitle" :bgImage="headerBg"
				@back="goBack('index')">
			</BargainHeader>
			<view class="noData">
				<view class="errImg">
					<image
						src="https://plat.gdshangshu.net/storage/uploads/2025/12/F9pyffDEE0BJTZUqQesx8KBtxJW9GvLdVXsdqBbL.png"
						style="width: 400rpx;height: 400rpx;margin: 0 auto;margin-top: 100rpx;" mode="aspectFill">
					</image>
				</view>
				<view class="errText" style="margin-top: -50rpx;color: #999;">{{ errorMsg }}</view>
			</view>
		</view>
		<view class="helpBargain" v-else>
			<BargainHeader :height="height" :navTitle="headerTitle" :subtitle="headerSubtitle" :bgImage="headerBg"
				@back="goBack">
			</BargainHeader>
			<view class="cardTop">
				<view class="avatar">
					<image class="photo" :src="userInfo.avatar_url" mode="aspectFill"></image>
				</view>
				<view class="userName">
					{{ userInfo.nickname }}
				</view>
				<view class="userSlogan">
					我正在抢这个宝贝，请助我一臂之力~
				</view>
				<view class="card">
					<view class="thumb">
						<image class="bargainIcon" :src="getImagePath('bargain.png')" mode="aspectFill"></image>
						<image class="thumb_img" :src="getImagePath('bargain_bg.png')" mode="aspectFill" />
						<view class="thumb_left">
							<view v-if="couponDetail.scope_type == 1">通用</view>
							<view v-else-if="couponDetail.scope_type == 2">
								{{ getOrgTabLabel(couponDetail.org_table) }}
							</view>
						</view>
						<view class="thumb_right">
							<view class="thumb_price">￥<text class="thumb_num">{{ parseInt(couponDetail.amount)
							}}</text>
							</view>
							<text class="thumb_value">满{{ parseInt(couponDetail.min_amount) }}可用</text>
						</view>
					</view>
					<view class="info">
						<view class="title">{{ couponDetail.name }}</view>

						<view class="mini-row">
							<text class="mini-tag">最低可砍至￥0元</text>
						</view>

						<view class="price-row">
							<text class="price-origin">原价:￥{{ couponDetail.price }}</text>
						</view>
					</view>
				</view>

				<view class="progressLine" v-if="progressPercent > 0">
					<view class="progressBar" :style="{ width: progressPercent + '%' }">
						<text class="progressText">{{ progressPercent }}%</text>
						<view class="progressTooltip">
							已砍至￥{{ formatNumber(couponDetail.price - couponDetail.invite_progress.discount_amount) }}
						</view>
					</view>
				</view>
				<view class="originPrice" v-if="progressPercent > 0">
					￥{{ couponDetail.price }}
				</view>
				<text class="bargainSuccess" @click="getCouponHelp"
					:style="{ backgroundImage: 'url(' + bargainButtonBg + ')', backgroundSize: '100% 100%', backgroundRepeat: 'no-repeat' }">
					点击助力砍一刀
				</text>

			</view>

			<!-- 未砍价列表 -->
			<view class="list">
				<view class="listTitle">
					<image class="titleLine" :src="getImagePath('leftLine.png')" mode="aspectFill" />
					<text class="titleText">更多砍价商品</text>
					<image class="titleLine" :src="getImagePath('rightLine.png')" mode="aspectFill" />
				</view>
				<view class="card" v-for="item in list" :key="item.id">
					<view class="thumb">
						<image class="thumb_img" :src="getImagePath('bargain_bg.png')" mode="aspectFill" />

						<view class="thumb_left">
							<view v-if="couponDetail.scope_type == 1">通用</view>
							<view v-else-if="couponDetail.scope_type == 2">
								{{ getOrgTabLabel(couponDetail.org_table) }}
							</view>
						</view>
						<view class="thumb_right">
							<view class="thumb_price">￥<text class="thumb_num">{{ parseInt(item.amount) }}</text></view>
							<text class="thumb_value">满{{ parseInt(item.min_amount) }}可用</text>
						</view>
					</view>
					<view class="info">
						<view class="title">{{ item.name }}</view>

						<view class="mini-row">
							<text class="mini-tag more-tag">最低可砍至￥0元</text>
						</view>

						<view class="price-row">
							<text class="price-origin" v-if="item.amount">原价:￥{{ item.price }}</text>
						</view>

						<view class="bottom-row">
							<view class="stat">
								<image class="stat-icon" :src="getImagePath('bargain_icon.png')" mode="aspectFill">
								</image>
								<text class="stat-text">{{ item.invite_count }}人正在砍</text>
								<image class="stat-bargainIcon" :src="getImagePath('price_bg.png')" mode="aspectFill"
									@click="bargainDialogShow(item.id)">
								</image>
							</view>
						</view>
					</view>
				</view>
				<view class="load-more">
					<view v-if="loading" class="loading-text">加载中...</view>
					<view v-else-if="!hasMore" class="no-more-text">没有更多数据了</view>
				</view>
			</view>

			<!-- 助力成功 -->
			<view class="success-dialog-wrapper" v-if="showSuccessDialog">
				<view class="dialog-overlay" @click="closeSuccessDialog"></view>
				<view class="success-dialog">
					<image class="success-bg-image" :src="getImagePath('helpBargain.png')" mode="widthFix"></image>
					<view class="success-content">
						<text class="success-message">您已成功帮助好友砍掉<text class="redTxt">{{ hackVal }}</text>元</text>
						<button class="confirm-button" @click="goBarginIndex">我也要砍价拿</button>
					</view>
				</view>
				<view class="close-dialog-btn" @click="closeSuccessDialog">
					<image class="close-icon" :src="getImagePath('bargainClose.png')" mode="aspectFill"></image>
				</view>
			</view>
			<!-- 确认砍价弹窗 -->
			<view class="mask" v-if="showBargain">
				<view class="outBox">
					<view class="bargainModal">
						<image class="bargainBg" :src="getImagePath('bargainBg.png')" mode="aspectFit"></image>
						<view class="content">
							<view class="label">
								<text class="num numRed">1</text>
								<text class="bargainText">选择商品</text>
								<image class="finishIcon" :src="getImagePath('redNick.png')" mode="aspectFill"></image>
							</view>
							<text class="dottedLine dottedLineRed"></text>
							<view class="label">
								<text class="num">2</text>
								<text class="bargainText">邀请好友帮砍</text>
								<image class="finishIcon" :src="getImagePath('greyNick.png')" mode="aspectFill"></image>
							</view>
							<text class="dottedLine"></text>
							<view class="label">
								<text class="num">3</text>
								<text class="bargainText">用券购买</text>
								<image class="finishIcon" :src="getImagePath('greyNick.png')" mode="aspectFill"></image>
							</view>
						</view>
						<view class="comfirmBtn" @click="goCutDetail('no')">
							确认选择此商品
						</view>
					</view>
					<view class="btnBox">
						<image class="bargainClose" :src="getImagePath('bargainClose.png')" mode="aspectFill"
							@click="showBargain = false"></image>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
import BargainHeader from './components/BargainHeader.vue'
import {
	getImagePath
} from '@/utils/imageHelper.js'
import {
	getCouponInitApi,
	getCouponDetailApi,
	getInvitedUserInfoApi,
	getCouponHelpApi,
	getAvailableListApi
} from "./api/bargain.js"
import { getOrgTabStatus } from "@/api/index.js";
export default {
	name: 'helpBargain',
	data() {
		return {
			headerTitle: '正在助力张**砍价',
			headerBg: 'cutDetailHead.png',
			height: 520,
			progress: 40, // 当前砍价进度
			currentVal: 158.99, // 已砍至金额
			hackVal: 0, // 砍一刀金额
			coupon_id: null, // 砍价券id
			invited_member_id: null, // 邀请人id
			couponDetail: {
				invite_progress: {
					discount_amount: 0
				},
				price: 0
			},
			userInfo: {}, // 用户信息
			showSuccessDialog: false,
			bargainButtonBg: getImagePath('btnBg.png'), // 按钮背景图
			list: [], // 更多砍价列表
			page: 1,
			limit: 10,
			hasMore: true,
			loading: false,
			code: '',
			orgTabStatus: [],// 订单标识数据
			showBargain: false, // 砍价弹出框显示/隐藏
			errorCode: null,
			errorMsg: '',
		}
	},
	components: {
		BargainHeader
	},
	onLoad(options) {
		this.invited_member_id = options.invited_member_id;
		this.coupon_id = options.coupon_id
		this.getInitCoupon(this.coupon_id)
		this.getProgress(this.coupon_id)
		this.getUserDetailInfo()
	},
	computed: {
		progressPercent() {
			if (!this.couponDetail.invite_progress || !this.couponDetail.price) return '0';
			const value = this.couponDetail.invite_progress.discount_amount / this.couponDetail.price * 100;
			const num = parseFloat(value);
			if (isNaN(num)) return '0';

			// 如果是整数，不显示小数点
			if (Number.isInteger(num)) {
				return num.toString();
			}
			// 如果有小数，保留一位小数
			return num.toFixed(1);
		},
	},
	created() {
		this.getNoBargain()
		this.loadOrgTabStatus()
	},

	methods: {
		getImagePath,
		// 获取未砍价列表
		getNoBargain(isLoadMore = false) {
			// 如果是加载更多且没有更多数据或正在加载，则直接返回
			if (isLoadMore && (!this.hasMore || this.loading)) return;

			this.loading = true;

			getAvailableListApi({
				page: isLoadMore ? this.page : 1,
				limit: this.limit
			}).then(res => {
				if (res && res.code == 200) {
					if (isLoadMore) {
						// 加载更多：追加数据
						this.list = [...this.list, ...(res.data.list || [])];
						this.page++;
					} else {
						// 首次加载：替换数据
						this.list = res.data.list || [];
						this.page = 2;
					}

					// 判断是否还有更多数据
					this.hasMore = res.data.list && res.data.list.length === this.limit;
				}
			}).finally(() => {
				this.loading = false;
			});
		},
		goBack() {
			uni.switchTab({
				url: '/pages/index/index'
			});
		},
		fmt(v) {
			const n = Number(v);
			return Number.isNaN(n) ? (v || 0) : n.toFixed(1)
		},

		// 关闭砍价成功对话框
		closeSuccessDialog() {
			this.showSuccessDialog = false;
		},
		// 砍价初始化
		getInitCoupon(item) {
			getCouponInitApi({
				coupon_id: item,
				invited_member_id: this.invited_member_id
			}).then(res => {
				if (res.code == 200) {
					this.code = res.data.code
					this.getProgress(item, res.data.code)
				}
			}).catch((err) => {
				if (err.code == 999) {
					this.errorCode = err.code
					this.errorMsg = err.message
				} else {
					uni.showToast({
						title: err.message,
						icon: 'none'
					})
				}
			})
		},
		// 获取砍价进度
		getProgress(id, code) {
			getCouponDetailApi({
				id: id,
				code: code
			}).then(res => {
				console.log(res)
				if (res.code == 200) {
					this.couponDetail = res.data
					this.couponEndTime = res.data.end_time
				}
			})
		},
		//标题格式化
		formatNickname(nickname) {
			if (!nickname) return '**';
			return nickname.charAt(0) + '**';
		},
		// 获取用户信息
		getUserDetailInfo() {
			getInvitedUserInfoApi({ invited_member_id: this.invited_member_id }).then(res => {
				if (res.code == 200) {
					this.userInfo = res.data
					this.headerTitle = `正在助力${this.formatNickname(res.data.nickname)}砍价`
				}
			})
		},
		formatNumber(value) {
			if (value === null || value === undefined) return '0';

			const num = parseFloat(value);
			if (isNaN(num)) return '0';

			// 判断是否为整数
			if (Number.isInteger(num)) {
				return num.toString();
			}

			// 有小数则保留最多两位小数，去除末尾0
			return parseFloat(num.toFixed(2)).toString();
		},
		//   // 砍价弹窗显示
		bargainDialogShow(id) {
			this.showBargain = true;
			this.bargainIngId = id;
		},
		 // 显示砍价成功对话框
		showBargainSuccess() {
				this.showSuccessDialog = true;
		},
		// 帮忙砍一刀
		getCouponHelp() {
			getCouponHelpApi({
				coupon_id: this.coupon_id,
				invited_member_id: this.invited_member_id,
				code: this.code
			}).then(res => {
				if (res.code == 200) {
					this.hackVal = res.data.invite_record.discount_amount
					this.showBargainSuccess()
				} else {
					uni.showToast({
						title: res.message,
						icon: 'none'
					})
				}
			}).catch(err => {
				uni.showToast({
					title: err.message,
					icon: 'none'
				})

			})
		},
		goCutDetail(item) {
			//   const id = item === "no" ? this.bargainIngId : item;
			let id = 0
			console.log(item);
			if (item === "no") {
				id = this.bargainIngId
				console.log(111, id);
			} else {
				if (item.can_receive == 2) {
					uni.showToast({
						title: "当前优惠券已领至上限",
						icon: "none",
					})
				} else {
					id = item.coupon && item.coupon.id ? item.coupon.id : 0
				}
			}
			uni.navigateTo({
				url: `/marketing/bargain/bargainProgress?id=${id}`,
			});
			this.showBargain = false;
		},
		// 获取订单标识
		async loadOrgTabStatus() {
			try {
				const response = await getOrgTabStatus({})
				if (response.code === 200) {
					this.orgTabStatus = response.data || []
				} else {
					ElMessage.error('获取订单标识失败')
				}
			} catch (error) {
				console.error('请求订单标识错误:', error)
				// 不显示错误提示，避免影响页面正常显示
			}
		},
		getOrgTabLabel(orgTable) {
			const match = this.orgTabStatus.find(item => item.key == orgTable);
			return match ? match.value : '';
		},
		goBarginIndex() {
			uni.switchTab({
				url: '/pages/index/index'
			});
		},
		onReachBottom() {
			if (this.hasMore && !this.loading) {
				this.getNoBargain(true);
			}
		},
		onPullDownRefresh() {
			// 下拉刷新
			this.page = 1;
			this.getNoBargain();
			uni.stopPullDownRefresh();
		}
	},
}
</script>

<style scoped>
.cardTop {
	width: auto;
	margin: 0 30rpx;
	background: linear-gradient(#ffe0e4 6%, #ffffff 44%);
	border-radius: 16rpx;
	position: relative;
	margin-top: -250rpx;
	padding-bottom: 40rpx;
}

.photo {
	width: 120rpx;
	height: 120rpx;
	opacity: 1;
	border: 4rpx solid #ffffff;
	border-radius: 50%;
	position: absolute;
	left: 50%;
	transform: translateX(-50%);
	top: -60rpx;
}

.userName {
	font-size: 30rpx;
	font-weight: bold;
	color: #212121;
	text-align: center;
	padding-top: 80rpx;
}

.userSlogan {
	border-radius: 28rpx;
	border: 2rpx solid #ffffff;
	background: #fff0f1;
	color: #e61c2c;
	font-size: 26rpx;
	width: 470rpx;
	height: 56rpx;
	line-height: 56rpx;
	margin: 30rpx auto 36rpx;
	text-align: center;
}

.thumb {
	width: 220rpx;
	height: 220rpx;
	border-radius: 12rpx;
	background: #f2f2f2;
	color: #E61C2C;
	flex-shrink: 0;
	position: relative;
}

.thumb_img {
	width: 220rpx;
	height: 220rpx;
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	margin: auto;
}

.bargainIcon {
	position: absolute;
	left: -20rpx;
	top: 20rpx;
	width: 132rpx;
	height: 44rpx;
	z-index: 1;
}

.thumb_left {
	position: absolute;
	left: 32rpx;
	top: 53rpx;
	width: 27rpx;
	height: 116rpx;
	font-size: 24rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.thumb_right {
	position: absolute;
	right: 30rpx;
	top: 62rpx;
	width: 110rpx;
	text-align: center;
}

.thumb_price {
	font-size: 28rpx;
}

.thumb_num {
	font-size: 48rpx;
	font-weight: bolder;
	vertical-align: sub;
}

.thumb_value {
	font-size: 19rpx;
	font-weight: 500;
}

.info {
	flex: 1;
	margin-left: 16rpx;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.title {
	height: 36rpx;
	opacity: 1;
	color: #212121;
	font-size: 30rpx;
	font-weight: bold;
	font-family: "苹方";
	line-height: 36rpx;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	flex-shrink: 0;
}

.mini-tag {
	color: #e02e24;
	font-size: 28rpx;
	padding: 4rpx 0;
	border-radius: 6rpx;
	margin: 40rpx 46rpx 30rpx 0;
}

.more-tag {
	margin: 0;
}

.mini-row {
	margin-top: 10rpx;
	display: flex;
	align-items: center;
	gap: 8rpx;
}

.price-row {
	margin-top: 10rpx;
	display: flex;
	align-items: baseline;
	gap: 12rpx;
}

.price-origin {
	color: #9aa0a6;
	font-size: 22rpx;
	text-decoration: line-through;
}

.progressLine {
	position: relative;
	margin: 32rpx 20rpx 24rpx;
	height: 36rpx;
	border-radius: 20rpx;
	background-color: #FFF0F1;
}

.progressBar {
	height: 100%;
	background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
	border-radius: 15rpx;
	width: 60%;
	position: relative;
}

.progressText {
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	color: #fff;
	font-size: 24rpx;
	font-weight: bold;
	z-index: 2;
	text-shadow: 0 1rpx 2rpx rgba(0, 0, 0, 0.3);
}

.progressTooltip {
	position: absolute;
	bottom: -60rpx;
	left: 60%;
	transform: translateX(-50%);
	background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
	color: #fff;
	padding: 0 20rpx;
	height: 40rpx;
	line-height: 40rpx;
	border-radius: 20rpx;
	font-size: 24rpx;
	white-space: nowrap;
	z-index: 3;
}

.progressTooltip::after {
	content: '';
	position: absolute;
	top: -10rpx;
	left: 50%;
	transform: translateX(-50%);
	width: 0;
	height: 0;
	border-left: 10rpx solid transparent;
	border-right: 10rpx solid transparent;
	border-bottom: 10rpx solid #e62c3b;
}

.progressBar {
	height: 100%;
	background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
	border-radius: 20rpx;
	width: 60%;
}

.originPrice {
	font-size: 28rpx;
	color: #999;
	margin: 0 20rpx;
}

.bargainSuccess {
	display: block;
	width: 650rpx;
	height: 90rpx;
	border-radius: 104rpx;
	text-align: center;
	line-height: 90rpx;
	background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
	font-size: 30rpx;
	font-weight: bold;
	color: #ffffff;
	margin: 40rpx auto 0;
}

.list {
	padding: 30rpx 30rpx 0 30rpx;
	background: #fff;
	top: 520rpx;
	left: 0;
	border-radius: 20rpx 20rpx 0 0;
	margin-top: 20rpx;
}

.gapLine {
	height: 20rpx;
	background-color: #F7F7F7;
}

.card {
	display: flex;
	border-radius: 16rpx;
	margin: 0 20rpx 30rpx;
}

.thumb {
	width: 220rpx;
	height: 220rpx;
	border-radius: 12rpx;
	background: #f2f2f2;
	color: #E61C2C;
	flex-shrink: 0;
	position: relative;
}

.thumb_img {
	width: 220rpx;
	height: 220rpx;
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	margin: auto;
}

.listTitle {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10rpx;
	margin-bottom: 30rpx;
}

.titleText {
	color: #e61c2c;
	font-size: 32rpx;
	font-weight: bold;
}

.titleLine {
	width: 88rpx;
	height: 6rpx;
}

.thumb_left {
	position: absolute;
	left: 32rpx;
	top: 53rpx;
	width: 27rpx;
	height: 116rpx;
	font-size: 24rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.thumb_right {
	position: absolute;
	right: 30rpx;
	top: 62rpx;
	width: 110rpx;
	text-align: center;
}

.thumb_price {
	font-size: 28rpx;
}

.thumb_num {
	font-size: 48rpx;
	font-weight: bolder;
	vertical-align: sub;
}

.two-line {
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	line-clamp: 2;
	overflow: hidden;
}

.bottom-tag {
	color: #e02e24;
	font-size: 28rpx;
	padding: 4rpx 0;
	border-radius: 6rpx;
}

.price-row {
	margin-top: 10rpx;
	display: flex;
	align-items: baseline;
	gap: 12rpx;
}

.price-low {
	color: #e02e24;
	font-size: 32rpx;
	font-weight: 700;
}

.price-origin {
	color: #9aa0a6;
	font-size: 22rpx;
	text-decoration: line-through;
}

.newPrice {
	margin-top: 10rpx;
	gap: 12rpx;
	font-size: 28rpx;
	display: flex;
	align-items: baseline;
	justify-content: space-between;
}

.originPrice {
	color: #9aa0a6;
}

.nowPrice {
	color: #E61C2C;
}

.bottom-row {
	margin-top: 14rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 32rpx;
}

.stat {
	display: flex;
	align-items: center;
	background-color: #FFE6E8;
	width: 100%;
	height: 60rpx;
	line-height: 60rpx;
	border-radius: 10rpx;
}

.stat-icon {
	width: 26rpx;
	height: 24rpx;
	margin: 18rpx;
}

.stat-text {
	color: #E61C2C;
	font-size: 24rpx;
}

.stat-bargainIcon {
	width: 134rpx;
	height: 60rpx;
	margin-left: auto;
}

.success-dialog-wrapper {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 9999;
	display: flex;
	align-items: center;
	justify-content: center;
}

.dialog-overlay {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.6);
}

.success-dialog {
	position: relative;
	width: 80%;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.success-bg-image {
	width: 100%;
	height: auto;
}

.success-content {
	position: absolute;
	bottom: 40rpx;
	display: flex;
	flex-direction: column;
}

.success-title {
	font-size: 36rpx;
	font-weight: bold;
	color: #E61C2C;
	margin-bottom: 20rpx;
}

.success-message {
	font-size: 32rpx;
	color: #666;
	margin-bottom: 40rpx;
	text-align: center;
}

.redTxt {
	color: #E61C2C;
}

.confirm-button {
	width: 100%;
	height: 90rpx;
	line-height: 90rpx;
	background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
	border-radius: 50rpx;
	color: #fff;
	font-size: 30rpx;
	font-weight: bold;
	border: none;
	text-align: center;
}

.close-dialog-btn {
	position: absolute;
	bottom: 220rpx;
	left: 50%;
	transform: translateX(-50%);
	width: 84rpx;
	height: 84rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.close-icon {
	width: 84rpx;
	height: 84rpx;
}

.mask {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.45);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 999;
}

.modal {
	width: 600rpx;
	background: #fff;
	border-radius: 20rpx;
	padding: 32rpx 28rpx;
}

.modal-title {
	font-size: 32rpx;
	font-weight: 600;
	color: #111;
}

.modal-desc {
	margin-top: 16rpx;
	font-size: 26rpx;
	color: #666;
	line-height: 1.6;
}

.modal-actions {
	margin-top: 28rpx;
	display: flex;
	justify-content: flex-end;
	gap: 16rpx;
}

.btn {
	min-width: 160rpx;
	height: 68rpx;
	line-height: 68rpx;
	border-radius: 999rpx;
	font-size: 28rpx;
}

.btn::after {
	border: none;
}

.btn.cancel {
	background: #f2f3f5;
	color: #333;
}

.btn.confirm {
	background: #e02e24;
	color: #fff;
}

.bargainModal {
	width: 620rpx;
	height: 632rpx;
	border-radius: 42rpx;
	opacity: 1;
	border: 2rpx solid #ffffff;
	background: linear-gradient(0deg, #ffffff 0%, #e82e3d 100%);
	position: relative;
}

.bargainBg,
.content {
	width: 548rpx;
	height: 384rpx;
	position: absolute;
	left: 50%;
	transform: translateX(-50%);
	z-index: 0;
	top: 48rpx;
}

.content {
	box-sizing: border-box;
	padding: 27rpx 48rpx;
}

.label {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 86rpx;
}

.num {
	width: 36rpx;
	height: 36rpx;
	border-radius: 50%;
	color: #999999;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 24rpx;
	background-color: #e3e3e3;
	margin-right: 20rpx;
}

.numRed {
	background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
	color: #fff;
}

.bargainText {
	flex: 1;
	color: #999999;
	font-size: 30rpx;
	font-weight: 粗体;
	line-height: 30rpx;
	margin-left: 0 20rpx;
}

.finishIcon {
	width: 40rpx;
	height: 40rpx;
	flex-shrink: 0;
}

.dottedLine {
	border-bottom: 2rpx dashed #999999;
	width: 85rpx;
	transform: rotatez(270deg);
	display: inline-block;
	height: 13rpx;
	position: relative;
	left: -31rpx;
	top: -5rpx;
}

.dottedLineRed {
	border-bottom: 2rpx dashed #e61c2c;
}

.comfirmBtn {
	width: 548rpx;
	height: 90rpx;
	line-height: 90rpx;
	color: #fff;
	border-radius: 104rpx;
	opacity: 1;
	background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
	font-size: 30rpx;
	font-weight: bold;
	text-align: center;
	position: absolute;
	bottom: 58rpx;
	left: 36rpx;
}

.btnBox {
	height: 84rpx;
	text-align: center;
}

.bargainClose {
	width: 84rpx;
	height: 84rpx;
	margin-top: 80rpx;
}

.load-more {
	text-align: center;
	padding: 20rpx 0;
	color: #999;
}

.loading-text,
.no-more-text {
	font-size: 28rpx;
	padding: 20rpx 0;
}
</style>