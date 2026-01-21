<template>
	<view class="page">
		<view class="header"
			:style="{ background: 'url(' + resolveImageUrl(topImage.top_background_pic) + ') no-repeat' }">
			<view class="header-left">
				<view class="logo">
					<image :src="baseImage + '/images/index/logo.png'" mode="widthFix" class="logo-img" />
				</view>
				<view class="sub_title">10万+品牌门店战略合作</view>
			</view>
			<view class="hearder-content">
				<view class="search-area">
					<view class="search-box" @tap="toJdSearch">
						<image class="icon" :src="baseImage + '/images/index/search.png'" mode="widthFix" />
						<input class="search-input" placeholder="搜索商品" />
					</view>
					<!-- <view class="sign">
						<image :src="baseImage + '/images/index/singIcon.png'" mode="widthFix" class="sign-icon" />
						<text>签到</text>
					</view> -->
				</view>
				<view class="banner-btn" @tap="toNavigate('/shopEx/jdShop/index/index')">
					<!-- <view class="banner-btn"  @tap="toNavigate('/maidan/pay?merchant_id=12')"> -->
					<image class="to-shop" :src="baseImage + '/images/index/toshop.png'" mode="widthFix" />
				</view>
			</view>
		</view>

		<view v-if="filteredComponentModel&&filteredComponentModel.length > 0">
			<view class="service-grid" :style="{ '--item-count': itemCount }">
				<view class="service-item" v-for="(sub, num) in filteredCardList(filteredComponentModel)"
					:key="`card-${num}`" @click="toCategory" :data-item="sub">
					<image :src="resolveImageUrl(sub.navigation_icon)" mode="widthFix" />
					<text>{{ sub.text_title }}</text>
				</view>
			</view>
		</view>
		<view v-if="welfareComponentModel.length > 0">
			<view class="welfare"
				:style="{ background: 'url(' + resolveImageUrl(welfareComponentModel[3].icon) + ')' }">
				<view class="welfare-content">
					<view class="welfare-left"
						:style="{ background: 'url(' + resolveImageUrl(welfareComponentModel[0].icon) + ')' }"
						@tap="toNavigate('/' +welfareComponentModel[0].link)">
						<!-- <text class="welfare-title">成为商务</text>
					<text class="welfare-subtitle">邀请好友 赚取佣金</text> -->
					</view>
					<view class="welfare-right">
						<view class="btn"
							:style="{ background: 'url(' + resolveImageUrl(welfareComponentModel[1].icon) + ')' }"
							@tap="toNavigate('/' + welfareComponentModel[1].link)">
							<!-- <text class="welfare-title">分享有礼</text>
						<text class="welfare-subtitle">分享赚健康金</text> -->
						</view>
						<view class="coupon"
							:style="{ background: 'url(' + resolveImageUrl(welfareComponentModel[2].icon) + ')' }"
							@tap="toBusiness('/' + welfareComponentModel[2].link)">
							<!-- <text class="welfare-title">优惠券砍价</text>
						<text class="welfare-subtitle">砍价免费拿</text> -->
						</view>
					</view>
				</view>
			</view>
		</view>
		<!--  v-if="isPopshow == 0" -->
		<view
			v-if="pageInfo.component_model && pageInfo.component_model.findIndex(item => item.component_type == 'tab_bar') > -1">
			<jdShopGrid></jdShopGrid>
		</view>
		<!-- 测试弹窗组件 -->
		<custom-popup ref="testPopup" title="测试弹窗" :popup-info="popupInfo" :stop_comment="stop_comment"
			@confirm="onConfirm" @cancel="onCancel" :show="isPopshow === 1" />
		<Tabbar v-if="menuPageId" :currentPage="currentPage" />
	</view>
</template>

<script>
import { baseImage } from '@/common/imgBaseUrl.js'
import { baseURL } from '@/common/comUrlanther.js'
import { myInfo } from '@/pagesBusiness/api/business'
import { getMemberPage, getDecorateApi } from '@/api/member'
import config from '@/config.js'
import jdShopGrid from '../../components/jdShopGrid/jdShopGrid.vue'
import customPopup from '../../components/customPopup/customPopup.vue'
import { parseQueryString } from '@/utils/utils.js'
import { resolveImageUrl } from '@/utils/url'
const app = getApp()
export default {
	components: {
		jdShopGrid,
		customPopup
	},
	data() {
		return {
			baseImage: baseImage,
			baseURL: baseURL,
			isPopshow: 0, // 控制弹框显示，1显示，0隐藏
			stop_comment: '', // 系统关闭提示信息
			pageInfo: {},
			popupInfo: {},
			currentPage: '',
			itemCount: 4, // 导航一行默认显示4个
			decorateId: 0,
			menuPageId: null,
		}
	},
	onLoad(options) {
		if (options.scene) {
			let scene = decodeURIComponent(options.scene);
			const params = scene ? parseQueryString(scene) : (typeof options === 'object' ? options : {});
			if (params.share_mid) {
				uni.setStorageSync('share_mid', params.share_mid || 0);
				uni.setStorageSync('share_type', params.share_type || 0);
			}
		}
		this.initShareMenu()
		// 页面加载时获取配置信息
		this.getAppConfig()
		const currentPage = getCurrentPages().pop();
		this.currentPage = currentPage.route;
		this.getDecorate()
	},
	
	onReady() {
		// 弹框显示逻辑已移到API回调中，这里不需要手动打开
	},
	computed: {
		filteredComponentModel() {
			const res = (this.pageInfo.component_model || []).filter(item => item.component_type === 'navigation_bar')
			if (res && res.length > 0 && res[0]) {
				this.itemCount = res[0].immersive_status || 4
				return res[0].list_content || [];
			}
			this.itemCount = 4;
			return [];
		},
		topImage() {
			return (this.pageInfo.page_settings || {});
		},
		welfareComponentModel() {
			return (this.pageInfo.component_model || [])
				.filter(item => item.component_type === 'active_set') // 筛选符合条件的项
				.map(item => item.active_items) // 提取 active_items
				.flat(); // 展平嵌套数组（如果 active_items 是数组）
		}
	},
	onShow() {
		// 页面加载时获取配置信息		
		this.getAppConfig()
		this.getDecorate()
		this.getMemberPageInfo()
	},
	methods: {
		resolveImageUrl,
		initShareMenu() {
			// #ifdef MP-WEIXIN
			try {
				uni.showShareMenu({
					menus: ['shareAppMessage', 'shareTimeline']
				})
			} catch (e) {
				// ignore
			}
			// #endif
		},
		getShareMid() {
			try {
				const userInfo = uni.getStorageSync('user_info') || {}
				return userInfo.id || 0
			} catch (e) {
				return 0
			}
		},
		getShareQuery() {
			const shareMid = this.getShareMid()
			const shareType = 0
			const queryParts = []
			if (shareMid) queryParts.push(`share_mid=${encodeURIComponent(shareMid)}`)
			queryParts.push(`share_type=${encodeURIComponent(shareType)}`)
			return queryParts.join('&')
		},
		getSharePath() {
			const query = this.getShareQuery()
			return query ? `/pages/index/index?${query}` : '/pages/index/index'
		},
		getShareTitle() {
			return (config && config.appInfo && config.appInfo.name) ? config.appInfo.name : '集品说'
		},
		getShareImageUrl() {
			// 使用首页已有 logo 作为分享图
			return this.baseImage + '/images/index/logo.png'
		},
		// 获取装修id
		getDecorate() {
			getDecorateApi().then(res => {
				if (res.code == 200) {
					this.getMemberPageInfo(res.data.index_page_id)
					uni.setStorageSync('decorateId', res.data)
					this.menuPageId = res.data.menu_page_id;
				}
			})
		},
		// 获取页面装修信息
		getMemberPageInfo(val) {
			const that = this
			getMemberPage({
				id: val || uni.getStorageSync('decorateId')['index_page_id'],
			}).then(res => {
				if (res.code == 200) {
					that.pageInfo = res.data.content
				} else {
					uni.showToast({
						title: res.message,
						icon: 'none'
					})
				}
			}).catch(err => {
				console.error('获取页面装修信息失败', err)
			})
		},
		// 获取设置详情/api/app/getAppConfig?key=server_shutdown
		getAppConfig() {
			const that = this;
			app.get('/api/app/getAppConfig', {
				key: 'server_shutdown'
			}, function (res) {
				if (res && res.data) {
					console.log('获取配置成功', res);
					that.popupInfo = res.data
					that.stop_comment = res.data.stop_comment
					// API请求完成后，根据返回值决定是否显示弹框
					if (res.data.is_stop === 1) {
						that.isPopshow = 1 // 设置isPopshow为1，触发组件的show属性变化
					} else {
						that.isPopshow = 0
					}
				} else {
					console.error('获取配置失败，响应数据格式不正确', res);
					that.isPopshow = 0
				}
			});
		},
		toCategory(e) {
			const item = e.currentTarget.dataset.item;
			if (item.text_title == '美团外卖') {
				this.takEout()
			} else if (item.text_title == '美团团购') {
				this.groupBuying()
			} else {
				uni.navigateTo({
					url: '/' + item.link
				})
			}
		},
		toNavigate(url, index) {
			if (url) {
				uni.navigateTo({
					url: url
				})
			}
			if (index == 5) {
				this.takEout()
			}
			if (index == 6) {
				this.groupBuying()
			}
			// if(index==this.cardList.length-1){
			// 	uni.showToast({
			// 		title:'敬请期待更多内容',
			// 		icon:'none'
			// 	})
			// }
		},
		// 美团外卖/api/meituan/mtWaimai
		takEout() {
			const that = this
			app.post('/api/meituan/mtWaimai', {}, (res) => {
				if (res.code == 200) {
					const redirectUrl = res.data;
					uni.navigateTo({
						url: '/Meituan/index/webView?redirectUrl=' + encodeURIComponent(JSON.stringify(
							redirectUrl))
					})
				} else if (res.code == 401) {
					uni.navigateTo({
						url: '/pages/index/login'
					})
				} else {
					uni.showToast({
						title: res.message,
						icon: 'none'
					})
				}
			}, function (err) {
				console.error('获取配置失败', err)
			})
		},
		// 美团团购/api/meituan/mtWaimai
		groupBuying() {
			const that = this
			app.post('/api/meituan/mtCanyin', {}, (res) => {
				if (res.code == 200) {
					const redirectUrl = res.data;
					uni.navigateTo({
						url: '/Meituan/index/webView?redirectUrl=' + encodeURIComponent(JSON.stringify(
							redirectUrl))
					})
				} else if (res.code == 401) {
					uni.navigateTo({
						url: '/pages/index/login'
					})
				} else {
					uni.showToast({
						title: res.message,
						icon: 'none'
					})
				}
			}, function (err) {
				console.error('获取配置失败', err)
			})
		},
		toJdSearch() {
			uni.navigateTo({
				url: '/shopEx/jdShop/goodsList/goodsList'
			})
		},
		// 确认事件
		onConfirm() {
			uni.showToast({
				title: '确认操作',
				icon: 'success'
			})
		},
		// 取消事件
		onCancel() {
			uni.showToast({
				title: '取消操作',
				icon: 'none'
			})
		},
		// 数据过滤
		filteredCardList(val) {
			return (val || []).filter(item => item.show === true);
		},
		toBusiness(item) {
			myInfo().then(res => {
				let business = res.data.business
				console.log(business && business.audit_status == 1 && business.is_activate == 1,'1111111111');
				console.log((business.audit_status == 1 && business.is_activate == 2) || business.audit_status == 0,'111111222221111');
				console.log((business && business.audit_status == 1 && business.is_activate == 2) || business.length == 0,'3333');
				if (business && business.audit_status == 1 && business.is_activate == 1) {
					uni.navigateTo({
						url: item
					})
					return
				}
				if ((business.audit_status == 1 && business.is_activate == 2) || business.audit_status == 0) {
					uni.navigateTo({
						url: '/pagesBusiness/business/index/applyResult?audit_time=' + business.audit_time + '&audit_status=' + business.audit_status
					})
					return
				}
				if ((business && business.audit_status == 1 && business.is_activate == 2) || business.length == 0) {
					uni.navigateTo({
						url: '/pagesBusiness/business/index/applyBusiness'
					})
					return
				}
			})
		},
	},
	// #ifdef MP-WEIXIN
	onShareAppMessage() {
		return {
			title: this.getShareTitle(),
			path: this.getSharePath(),
			imageUrl: this.getShareImageUrl()
		}
	},
	onShareTimeline() {
		return {
			title: this.getShareTitle(),
			query: this.getShareQuery(),
			imageUrl: this.getShareImageUrl()
		}
	},
	// #endif
}
</script>

<style scoped lang="scss">
.page {
	background: #f7f7f7;
	min-height: 100vh;
}

.header {
	height: 564rpx;
	width: 100%;
	position: relative;
	/* 让背景图铺满整个容器，保持比例并居中裁切 */
	background-size: cover !important;
	background-position: center center !important;
	background-repeat: no-repeat !important;
}

.header-left {
	display: flex;
	flex-direction: column;
	margin-left: 20rpx;
}

.logo {
	margin-top: 88rpx;
	width: 152rpx;
	height: 48rpx;
}

.logo image {
	width: 100%;
	height: 100%;
}

.sub_title {
	color: #ffffff;
	font-size: 24rpx;
}

.hearder-content {
	padding: 0 20rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.search-area {
	display: flex;
	align-items: center;
	margin: 20rpx 0;
	flex: 1;
}

.search-box {
	flex: 1;
	display: flex;
	align-items: center;
	background: #fff;
	border-radius: 40rpx;
	padding: 10rpx 20rpx;
	box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05)
}

.icon {
	margin-right: 10rpx;
	width: 32rpx;
	height: 32rpx;
}

.test-btn {
	margin: 20rpx auto;
	padding: 10rpx 40rpx;
	background-color: #1989fa;
	color: #fff;
	border-radius: 20rpx;
	font-size: 28rpx;
	border: none;
}

.search-input {
	flex: 1;
	height: 40rpx;
	border: none;
	outline: none
}

.sign {
	width: 44rpx;
	opacity: 1;
	color: #ffffff;
	font-size: 22rpx;
	margin-left: 30rpx;
	line-height: 1;
}

.sign image {
	width: 40rpx;
	height: 40rpx;
}

.sign text {
	font-size: 20rpx;
}

.banner-btn {
	position: absolute;
	left: 50%;
	transform: translateX(-50%);
	bottom: -20rpx;
	color: #fff;
}

.to-shop {

	width: 184rpx;
	height: 68rpx;

}


.service-grid {
	display: flex;
	flex-wrap: wrap;
	margin-top: 10rpx;
	padding: 20rpx;

	.service-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: calc(100% / var(--item-count)); // 动态计算宽度
		margin-bottom: 24rpx;

		image {
			width: 84rpx;
			height: 84rpx;
		}

		text {
			color: #212121;
			font-size: 24rpx;
		}
	}
}

.icon-box {
	width: 56rpx;
	height: 56rpx;
	background: #ffeef0;
	border-radius: 8rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #e02e24;
	font-weight: 700
}

.title {
	margin-top: 8rpx;
	font-size: 26rpx;
	color: #333
}

.sub {
	color: #999;
	font-size: 20rpx
}

.welfare {
	margin: 0 20rpx;
	padding: 24rpx 16rpx;
	height: 362rpx;

}

.welfare-header {
	display: flex;
}

.welfare-content {
	display: flex;
	gap: 20rpx;
	margin-top: 60rpx;
	height: 256rpx;
	width: 100%;
}

.welfare-left {
	padding: 24rpx 20rpx;
	height: 256rpx;
	width: 330rpx;
}

.welfare-left text {
	display: block;
	margin-bottom: 20rpx;

}

.welfare-title {
	display: block;
	font-size: 32rpx;
	line-height: 1;
	font-weight: 600;
}

.welfare-subtitle {
	color: #e61c2c;
	font-size: 26rpx;
	line-height: 1;
}

.welfare-right {
	width: 240rpx;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
}

.card-title {
	color: #ffffff;
	font-size: 36rpx;
	font-weight: 400;
}

.card-sub {
	color: #ffffff;
	font-size: 28rpx;
	margin-left: 20rpx;
}

.btn,
.welfare-left,
.coupon,
.welfare {
	background-size: cover !important;
	background-position: center center !important;
	background-repeat: no-repeat !important;

}

.btn {
	padding: 22rpx 18rpx;
	border-radius: 8rpx;
	color: #212121;
	border: none;
	height: 118rpx;
	width: 328rpx;
}

.btn,
.coupon {
	padding: 22rpx 18rpx;
	border-radius: 8rpx;
	color: #212121;
}

.btn text:first-child,
.coupon text:first-child {
	margin-bottom: 16rpx;
}

.btn.primary {
	background: #fff;
	color: #e02e24
}

.coupon {
	height: 118rpx;
	width: 328rpx;
}
</style>