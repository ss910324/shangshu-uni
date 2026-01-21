<template>
	<view class="mine-page">
		<scroll-view scroll-y class="scroll-area">
			<view class="hero" :style="{
				background:
					memberInfoData && memberInfoData.background_pic
						? 'url(' + resolveImageUrl(memberInfoData.background_pic) + ') no-repeat center / cover'
						: memberInfoData.background
							? memberInfoData.background
							: 'linear-gradient(180deg, #ff5252 70%, #f7f7f7 100%)',
			}">
				<view class="member-card" :style="{ color: memberInfoData.sizeColor }">
					<!-- 用户信息区域 -->
					<view class="member-main">
						<view class="avatar">
							<image v-if="userInfo.avatar_url" :src="userInfo.avatar_url" mode="aspectFill"></image>
							<text v-else class="flex"></text>
						</view>
						<view class="member-info">
							<view class="member-name">
								<text class="name">{{ userInfo.nickname }}</text>
								<view class="tags">
									<text class="tag flex" @click.stop="goTopage('实名')">{{
										userInfo.idcard_staus == 1 ? "已实名" : "未实名"
									}}</text>
									<!-- <text class="tag tag--primary flex" @click.stop="goTopage('会员')">会员L1</text> -->
								</view>
							</view>
							<text class="member-id">用户ID：{{ userInfo.id||'' }}</text>
						</view>
						<view class="member-actions">
							<view class="action-btn" v-if="memberInfoData && memberInfoData.service === '1'"
								@click.stop="goPage('/my/money/signIn')">签到</view>
							<view class="action-btn" v-if="memberInfoData && memberInfoData.setting === '1'"
								@click.stop="goTopage('设置')">设置</view>
						</view>
					</view>

					<!-- 已累计补贴和公益捐赠并排 -->
					<view class="stats-donation-row">
						<!-- 已累计补贴卡片（左侧） -->
						<view class="subsidy-card">
							<view class="subsidy-header">
								<view class="subsidy-title-row" :style="{
									background:
										'url(' +
										baseImage +
										'/images/index/icon_btg.png)' +
										' no-repeat;background-size: 100% 100%;',
								}">
									<!--  :src="baseImage + '/images/index/logo.png'" -->
									<text class="subsidy-title">已累计补贴</text>
									<text class="subsidy-amount">{{
										userInfo.cumulative_subsidy || 0.0
									}}</text>
								</view>
								<text class="subsidy-more" @click.stop="goTopage('补贴')">
									更多 >
								</text>
							</view>

							<!-- 三个指标 -->
							<view class="stats-grid">
								<view class="stat-item" @click.stop="goTopage('健康金')">
									<text class="stat-value">{{
										userInfo.health_money || 0
									}}</text>
									<text class="stat-label">健康金</text>
								</view>
								<view class="stat-item" @click.stop="goTopage('佣金')">
									<text class="stat-value">{{
										userInfo.commission_money || 0
									}}</text>
									<text class="stat-label">佣金</text>
								</view>
								<!-- 								<view class="stat-item" @click.stop="goTopage('积分')">
									<text class="stat-value">{{ userInfo.points || 0 }}</text>
									<text class="stat-label">积分</text>
								</view> -->
							</view>

							<!-- 底部橙色条 -->
							<view class="subsidy-bottom-bar">
								<image :src="baseImage + '/upload/userInfo/my/icon4.png'" mode="" class="rotating-icon">
								</image>
								<view class="subsidy-bar-text">
									<text class="subsidy-bar-title"><text class="color1">+{{donorInfo.total_amount||0}}</text>健康金待领取</text>
									<view class="flex">
										<view class="subsidy-bar-desc">
											<text class="donor-number" :class="{ tick: donorTick }">
												<text class="color1">{{!donorInfo.min_countdown ? '0' : donorInfo.min_countdown}}</text>
											</text>
											<text>秒后将捐赠</text>
										</view>
										<image :src="baseImage + '/upload/userInfo/my/icon5.png'" mode=""
											class="text_img"></image>
									</view>
								</view>
								<view class="subsidy-bar-btn flex" @click.stop="goPage('/my/money/getMoney')">待领取</view>
							</view>
						</view>

						<!-- 公益捐赠卡片（右侧） style="display: none;"
							v-if="thaliRedList.length > 0 && thaliRedList[0].is_display === '1'" copyright_settings-->
						<view class="donation-card-inner" v-for="(item, index) in thaliRedList" :key="index"
							v-if="item.left_text == '累计捐赠' && item.is_display === '1'" @tap.stop="donation">
							<view class="donation-card-header">
								<image :src="baseImage + '/images/index/icon_bt_1.png'" mode=""></image>
							</view>
							<view class="donation-card-content">
								<view class="donation-orange-area flex" :style="{
									background:
										'url(' +
										baseImage +
										'/images/index/icon_bt_2.png)' +
										' no-repeat;background-size: 100% 100%;',
								}">
									<text class="donation-orange-label">累计捐赠</text>
									<view class="flex">
										<text class="donation-orange-value flex">{{donorInfo.donation_amount?donorInfo.donation_amount: "0.00" }}</text>
										<!-- <text style="font-size: 24rpx; padding-left: 10rpx" class="flex">元</text> -->
									</view>
								</view>
							</view>
							<text class="donation-card-tip">未领取的健康金将会公益捐赠</text>
						</view>
					</view>
				</view>

				<!-- thali_red组件（除了第一个用于公益捐赠，其他的渲染在这里） -->
				<block v-for="(item, index) in thaliRedList" :key="index">
					<view class="donation-card" v-if="item.left_text !== '累计捐赠' && item.is_display == 1">
						<view class="donation-row" @tap="onAicilck(item)">
							<view class="donation-left">
								<view class="donation-icon" v-if="item.icon_image">
									<image :src="resolveImageUrl(item.icon_image)" mode="aspectFill"></image>
								</view>
								<view class="donation-icon" v-else></view>
								<text class="donation-title">{{ item.left_text || "" }}</text>
								<text v-if="item.left_text === 'AI消费补贴'" class="color2">+20</text>
							</view>
							<view class="donation-right flex">
								<text class="donation-value" v-if="item.left_text === 'AI消费补贴'">0.000</text>
								<text class="donation-value" v-else>{{
									userInfo.subscribe
								}}</text>
								<uni-icons class="donation-arrow" type="right" size="16"></uni-icons>
							</view>
						</view>
					</view>
				</block>
			</view>
			<!-- 我的订单 -->
			<view class="my_order" v-if="orderData.is_status == 1">
				<view class="title_box flex">
					<text class="box_left">{{ orderData.title }}</text>
					<view class="box_right flex" @click.stop="goOrder('pagesExt/myOrder/index?id=0')">
						<text>全部</text>
						<uni-icons type="right" size="20" color="#666"></uni-icons>
					</view>
				</view>
				<view class="tab_list flex">
					<view class="list_item flex" v-for="(item, index) in filterOrderList" :key="index"
						@click.stop="goOrder(item.select_link)">
						<image :src="resolveImageUrl(item.navigation_icon)" mode=""></image>
						<text>{{ item.text_title }}</text>
					</view>
				</view>
			</view>

			<view class="section ad-section" v-if="adList.length > 0">
				<view class="ad-card">
					<image class="ad-image" src="https://dummyimage.com/640x160/ffe3c2/9b3b21&text=广告位"
						mode="aspectFill"></image>
					<view class="ad-info">
						<text class="ad-title">1天原始部落，3天青铜时代，7天盛世王朝，打造你的专属文明！</text>
						<view class="ad-button">了解更多</view>
					</view>
				</view>
			</view>
			<view class="section" v-if="favoriteData && favoriteData.is_status == '1'">
				<view class="section-header" v-if="favoriteData.title">
					<text class="section-title">{{ favoriteData.title }}</text>
				</view>
				<view v-if="filterFavoriteList.length" class="grid grid--four">
					<view class="grid-item" v-for="(item, index) in filterFavoriteList" :key="index"
						@click.stop="onClick(item)">
						<view class="grid-icon">
							<image v-if="item.navigation_icon" :src="resolveImageUrl(item.navigation_icon)"
								mode="aspectFill"></image>
						</view>
						<text class="grid-text">{{ item.text_title || "未命名" }}</text>
					</view>
				</view>
				<view v-else class="empty-tip"> 暂无推广内容 </view>
			</view>

			<view class="section">
				<view class="section-header">
					<text class="section-title">{{ navigationData.title }}</text>
				</view>
				<view v-if="isLoading" class="grid grid--four">
					<view class="grid-item" v-for="n in 4" :key="'loading-' + n">
						<view class="grid-icon grid-icon--skeleton"></view>
						<text class="grid-text grid-text--skeleton">加载中</text>
					</view>
				</view>

				<view v-else-if="filteredNavigationList.length" class="grid grid--four">
					<view class="grid-item" v-for="(item, index) in filteredNavigationList" :key="index"
						@click.stop="onEmpty(item)">
						<view class="grid-icon">
							<image v-if="item.navigation_icon" :src="resolveImageUrl(item.navigation_icon)"
								mode="aspectFill"></image>
						</view>
						<text class="grid-text">{{
							businessApplyStatus == 1 && item.text_title == "商家入驻" ? "商家中心" : item.text_title ||
								"未命名"
						}}</text>
					</view>
				</view>
				<view v-else class="empty-tip"> 暂无常用工具 </view>
			</view>
		</scroll-view>

		<view class="floating-service" v-if="customerServiceData && customerServiceData.icon" :style="{
			backgroundImage: 'url( ' + resolveImageUrl(customerServiceData.icon) + ' )',
			left: floatingLeft + 'px',
			top: floatingTop + 'px',
		}" @tap="toPhone()" @touchstart="touchStart" @touchmove="touchMove" @touchend="touchEnd">
			<text class="service-text"></text>
		</view>
		<Tabbar :currentPage="currentPage" />
	</view>
</template>

<script>
const app = getApp();
import {
	getMemberPage, getDecorateApi
} from "@/api/member";
import {
	baseImage
} from "@/common/imgBaseUrl.js";
import {
	myInfo
} from "@/pagesBusiness/api/business";
import {
	getBusinessApplyStatusApi
} from "@/my/api/business";
import { resolveImageUrl } from '@/utils/url'
import { Debounce } from '@/utils/utils.js'
export default {
	data() {
		// 获取屏幕尺寸
		const systemInfo = wx.getSystemInfoSync();

		return {
			baseImage: baseImage,
			navigationData: {},
			navigationList: [],
			favoriteList: [],
			adList: {},
			orderData: {},
			orderList: [],
			favoriteData: null,
			thaliRedList: [],
			memberInfoData: null,
			customerServiceData: null,
			isLoading: false,
			userInfo: {},
			// 客服图标拖拽相关变量
			floatingLeft: systemInfo.windowWidth - 130, // 初始位置：右边距30rpx
			floatingTop: systemInfo.windowHeight - 260, // 初始位置：底部距160rpx
			touchStartX: 0,
			touchStartY: 0,
			isDragging: false,
			imgUrl: baseImage,
			identity_type: null, //1为商务
			businessApplyStatus: null,
			currentPage: '',
			decorateId: 0, // 装修id
			donorInfo:{},
			donorTimer: null,
			donorTick: false,
		};
	},
	computed: {
		filteredNavigationList() { // 过滤掉隐藏的工具
			return this.navigationList.filter(item => item.show == 1);
		},
		filterOrderList() { // 过滤掉隐藏的订单
			return this.orderList.filter(item => item.show == 1);
		},
		filterFavoriteList() { // 过滤掉隐藏的推广
			return this.favoriteList.filter(item => item.show == 1);
		}
	},
	onLoad() {
		// 恢复客服图标位置
		const savedPosition = wx.getStorageSync("floatingServicePosition");
		if (savedPosition) {
			this.floatingLeft = savedPosition.left;
			this.floatingTop = savedPosition.top;
		}
		const currentPage = getCurrentPages().pop();
		this.currentPage = currentPage.route;

		// 给 onEmpty 加防抖，避免快速点击多次跳转（实例级，互不影响）
		this.onEmptyDebounced = Debounce(this.onEmptyInner, 300)

	},
	onShow() {
		this.getUserinfo();
		this.getBusinessApplyStatus()
		this.getDecorate()
		this.getsidyDonorInfo()
	},

	onHide() {
		// 页面隐藏时清理定时器
		if (this.donorTimer) {
			clearInterval(this.donorTimer);
			this.donorTimer = null;
		}
	},

	onUnload() {
		if (this.donorTimer) {
			clearInterval(this.donorTimer);
			this.donorTimer = null;
		}
	},
	methods: {
		resolveImageUrl,
		// 获取健康金详细信息/api/subsidy/subsidyDonorInfo
		getsidyDonorInfo(){
			let that = this;
			app.get("/api/subsidy/subsidyDonorInfo", {}, function (res) {
				// console.log('获取用户信息======',res.data);
				that.donorInfo = res.data;
				that.startDonorCountdown()
				console.log("获取用户信息======", that.userInfo);
			});
		},

		startDonorCountdown() {
			// 清理已存在的定时器
			if (this.donorTimer) {
				clearInterval(this.donorTimer);
				this.donorTimer = null;
			}

			// 只有在存在有效数字时才启动
			let sec = parseInt(this.donorInfo.min_countdown*60*60 || 0, 10);
			if (isNaN(sec) || sec <= 0) return;

			// 保证显示为数字
			this.$set(this.donorInfo, 'min_countdown', sec);

			this.donorTimer = setInterval(() => {
				if (!this.donorInfo || typeof this.donorInfo.min_countdown === 'undefined') {
					clearInterval(this.donorTimer);
					this.donorTimer = null;
					return;
				}
				let val = parseInt(this.donorInfo.min_countdown || 0, 10);
				if (isNaN(val) || val <= 0) {
					// 倒计时结束，清理并尝试刷新数据
					clearInterval(this.donorTimer);
					this.donorTimer = null;
					this.getsidyDonorInfo();
					return;
				}
				val = val - 1;
				this.$set(this.donorInfo, 'min_countdown', val);
				// 切换标记以触发简单的过渡效果
				this.donorTick = !this.donorTick;
			}, 1000);
		},
		goPage(url) {
			uni.navigateTo({
				url: url,
			});
		},
		// 联系客服
		toPhone() {
			// 只有当不是拖拽操作时才执行客服调用
			if (!this.isDragging) {
				// #ifdef MP-WEIXIN
				wx.openCustomerServiceChat({
					extInfo: {
						url: "https://work.weixin.qq.com/kfid/kfc9d8371ebe8f112f8", // 客服链接（需替换）
					},
					corpId: "ww1d8a12fffdaff5d1", // 此处企业ID必须固定不变
					success(res) {
						console.log("客服调用成功", res);
					},
					fail(err) {
						console.error("客服调用失败", err); // 企业ID不一致会触发此错误
					},
				});
				// #endif
			}
		},
		// 触摸开始事件
		touchStart(e) {
			this.isDragging = false;
			this.touchStartX = e.touches[0].clientX;
			this.touchStartY = e.touches[0].clientY;
		},
		// 触摸移动事件
		touchMove(e) {
			// 计算移动距离
			const moveX = e.touches[0].clientX - this.touchStartX;
			const moveY = e.touches[0].clientY - this.touchStartY;

			// 如果移动距离超过5px，认为是拖拽操作
			if (Math.abs(moveX) > 5 || Math.abs(moveY) > 5) {
				this.isDragging = true;

				// 更新位置
				let newLeft = this.floatingLeft + moveX;
				let newTop = this.floatingTop + moveY;

				// 获取屏幕尺寸
				const systemInfo = wx.getSystemInfoSync();
				const screenWidth = systemInfo.windowWidth;
				const screenHeight = systemInfo.windowHeight;
				const iconSize = 50; // 客服图标尺寸（100rpx = 50px）

				// 限制拖拽范围在屏幕内
				newLeft = Math.max(0, Math.min(newLeft, screenWidth - iconSize));
				newTop = Math.max(0, Math.min(newTop, screenHeight - iconSize));

				// 更新位置
				this.floatingLeft = newLeft;
				this.floatingTop = newTop;

				// 更新起始位置
				this.touchStartX = e.touches[0].clientX;
				this.touchStartY = e.touches[0].clientY;
			}
		},
		// 触摸结束事件
		touchEnd(e) {
			// 可以在这里保存位置到本地存储，以便下次打开时恢复
			if (this.isDragging) {
				// 保存位置到本地存储
				wx.setStorageSync("floatingServicePosition", {
					left: this.floatingLeft,
					top: this.floatingTop,
				});
			}
			this.isDragging = false;
		},
		// 获取用户信息
		getUserinfo() {
			let that = this;
			app.get("/api/member/my", {}, function (res) {
				// console.log('获取用户信息======',res.data);
				that.userInfo = res.data;
				console.log("获取用户信息======", that.userInfo);
			});
		},
		// 我的订单
		goOrder(url) {
			uni.navigateTo({
				url: "/" + url,
			});
		},
		onAicilck(item) {
			if (item.left_text == "AI消费") {
				uni.navigateTo({
					url: "/pagesC/releasePoints/cashbacklog",
				});
			} else if (item.left_text == "消费贡献值") {
				uni.navigateTo({
					url: "/pagesD/newscore/ogLog",
				});
			}
		},
		onEmpty(item) {
			if (this.onEmptyDebounced) return this.onEmptyDebounced(item)
			return this.onEmptyInner(item)
		},
		onEmptyInner(item) {
			if (item.text_title == "商家入驻") {
				if (this.businessApplyStatus == 1) {
					// 入驻成功
					uni.navigateTo({
						url: "/" + item.select_link,
					});
				} else {
					uni.navigateTo({
						url: "/my/business/businessApply",
					});
				}
			} else if (item.text_title == "区域代理") {
				// uni.navigateTo({
				// 	url: '/pagesBusiness/regionalAgent/index/proxyGuidance'
				// })
				this.toPorxy();
			} else if (item.text_title == "商务中心") {
				// uni.navigateTo({
				// 	url: '/pagesBusiness/business/index/index'
				// })
				this.toBesiness();
			} else {
				uni.navigateTo({
					url: "/" + item.select_link,
				});
			}
		},
		onClick(item) {
			if (item.text_title == "分享海报") {
				if (this.userInfo.identity_type == 1) {
					// 用户为商务身份
					uni.navigateTo({
						url: "/" + item.select_link,
					});
				} else {
					uni.showModal({
						title: "提示",
						content: "需升级为商务，方可使用此功能。",
						success: function (res) {
							if (res.confirm) {
								console.log("用户点击确定");
							} else if (res.cancel) {
								console.log("用户点击取消");
							}
						},
					});
				}
			} else {
				uni.navigateTo({
					url: "/" + item.select_link,
				});
			}
		},
		goTopage(name) {
			if (name == "设置") {
				uni.navigateTo({
					url: "/my/my/set",
				});
			} else if (name == "实名") {
				uni.navigateTo({
					url: "/my/my/setrealname?usetInfo=" + JSON.stringify(this.userInfo),
				});
			} else if (name == "会员") {
				uni.navigateTo({
					url: "/my/my/levelinfo",
				});
			} else if (name == "健康金") {
				uni.navigateTo({
					url: "/my/money/moneylog",
				});
			} else if (name == "补贴") {
				uni.navigateTo({
					url: "/pagesD/newscore/ogLog",
				});
			} else if (name == "佣金") {
				uni.navigateTo({
					url: "/activity/commission/index",
				});
			}
		},
		// 获取装修id
		getDecorate() {
			getDecorateApi().then(res => {
				if (res.code == 200) {
					this.fetchMemberPage(res.data.member_page_id)
					uni.setStorageSync('decorateId', res.data)
				}
			})
		},
		async fetchMemberPage(val) {
			this.isLoading = true;
			try {
				let params = {
					id: val || uni.getStorageSync('decorateId')['member_page_id'],
				};
				const res = await getMemberPage(params);
				const componentModel = res?.data?.content?.component_model || [];

				// 获取会员信息组件（member_information）
				const memberInfoComponent = componentModel.find(
					(item) => item.component_type === "member_information"
				);
				if (memberInfoComponent) {
					this.memberInfoData = memberInfoComponent;
				}

				// 获取常用工具（navigation组件）
				const navigationComponent = componentModel.find(
					(item) => item.component_type === "navigation"
				);
				this.navigationData = navigationComponent;
				this.navigationList = navigationComponent?.list_content || [];

				// 获取我的推广（favorite组件）
				const favoriteComponent = componentModel.find(
					(item) => item.component_type === "favorite" && item.title === "我的推广"
				);
				if (favoriteComponent) {
					this.favoriteData = favoriteComponent;
					this.favoriteList = favoriteComponent?.list_content || [];
				}

				// 获取我的订单（favorite组件）
				const orderComponent = componentModel.find(
					(item) => item.component_type === "favorite" && item.title === "我的订单"
				);
				if (orderComponent) {
					this.orderData = orderComponent;
					this.orderList = orderComponent?.list_content || [];
				}

				// 获取所有thali_red组件（统一处理，可能有多个）
				this.thaliRedList = componentModel.filter(
					(item) =>
						item.component_type === "thali_red" ||
						item.component_type === "copyright_settings"
				);

				// 获取广告组件
				this.adList = componentModel.filter(
					(item) =>
						item.component_type === "wechat_advert"
				);

				// 获取客服组件（customer_service）
				const customerServiceComponent = componentModel.find(
					(item) => item.component_type === "customer_service"
				);
				if (customerServiceComponent && customerServiceComponent.icon) {
					this.customerServiceData = customerServiceComponent;
				}
			} catch (error) {
				console.error("获取会员页面数据失败", error);
				uni.showToast({
					title: "页面数据加载失败",
					icon: "none",
				});
			} finally {
				this.isLoading = false;
			}
		},
		toLogin() {
			uni.navigateTo({
				url: "/pages/index/login",
			});
		},
		toPorxy() {
			myInfo().then((res) => {
				if (res.data.agent.audit_status == 1) {
					uni.navigateTo({
						url: "/pagesBusiness/regionalAgent/index/proxyGuidance",
					});
				} else {
					if (res.data.agent.audit_status == 0) {
						uni.showToast({
							title: "您的代理申请正在审核中，请耐心等待",
							icon: "none",
						});
					} else {
						uni.showToast({
							title: "您还未成为区域代理，请先申请",
							icon: "none",
						});
					}
				}
			});
		},
		toBesiness() {
			myInfo().then((res) => {
				let business = res.data.business;
				if (
					business &&
					business.audit_status == 1 &&
					business.is_activate == 1
				) {
					uni.navigateTo({
						url: "/pagesBusiness/business/index/index",
					});
					return;
				}
				if (
					(business.audit_status == 1 && business.is_activate == 2) ||
					business.audit_status == 0
				) {
					uni.navigateTo({
						url: "/pagesBusiness/business/index/applyResult?audit_time=" +
							business.audit_time +
							"&audit_status=" +
							business.audit_status,
					});
					return;
				}
				if (
					(business &&
						business.audit_status == 1 &&
						business.is_activate == 2) ||
					business.length == 0||(business &&
						business.audit_status == 2)
				) {
					uni.navigateTo({
						url: "/pagesBusiness/business/index/applyBusiness",
					});
					return;
				}
			});
		},
		// 商户入驻状态
		getBusinessApplyStatus() {
			getBusinessApplyStatusApi().then((res) => {
				if (res.code === 200 && res.data) {
					this.businessApplyStatus = res.data.status;
				}
			});
		},
		// 公益捐赠
		donation(){
			uni.navigateTo({
				url: "/my/money/prizePool",
			});
		}
	},
};
</script>

<style scoped lang="less">
.color1 {
	color: #fadd89 !important;
}

.color2 {
	color: rgba(255, 136, 18, 1) !important;
}

.my_order {
	background: #fff;
	padding: 0 20rpx 20rpx;
	border-radius: 16rpx;
	margin: 11px 12px;

	.title_box {
		justify-content: space-between;
		width: 100%;
		padding: 16rpx 0;

		.box_left {
			font-size: 30rpx;
			padding-left: 16rpx;
			font-weight: bold;
			color: #333;
		}

		.box_right {
			color: #666;
		}
	}

	.tab_list {
		display: flex;
		justify-content: space-around;

		.list_item {
			display: flex;
			align-items: center;
			flex-direction: column;
			justify-content: center;
			font-size: 24rpx;
			color: #666;

			image {
				width: 50rpx;
				height: 50rpx;
			}

			text {
				display: flex;
				padding-top: 3px;
			}
		}
	}
}

.mine-page {
	min-height: 100vh;
	background-color: #f7f7f7;
	position: relative;
	padding-bottom: 150rpx;
}

.scroll-area {
	height: 100vh;
}

.hero {
	background: linear-gradient(180deg, #ff5252 70%, #f7f7f7 100%);
	padding: 60rpx 20rpx 25rpx;
	/* padding-top: calc(var(--status-bar-height, 0) + 40rpx); */
}

.top-bar {
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 40rpx;
	color: #fff;
}

.hero-title {
	font-size: 34rpx;
	font-weight: 600;
}

.top-actions {
	display: flex;
	gap: 16rpx;
}

.icon-button {
	width: 48rpx;
	height: 48rpx;
	border-radius: 24rpx;
	background-color: rgba(255, 255, 255, 0.2);
	position: relative;
}

.icon-button::after {
	content: "";
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 22rpx;
	height: 22rpx;
	background-repeat: no-repeat;
	background-position: center;
	background-size: contain;
}

.icon-button--home::after {
	background-image: url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 10.5L12 4L20 10.5V20H14V14H10V20H4V10.5Z' stroke='%23FFFFFF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
}

.icon-button--dots::after {
	background-image: url("data:image/svg+xml,%3Csvg width='22' height='22' viewBox='0 0 24 24' fill='white' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='5' cy='12' r='2'/%3E%3Ccircle cx='12' cy='12' r='2'/%3E%3Ccircle cx='19' cy='12' r='2'/%3E%3C/svg%3E");
}

.icon-button--bell::after {
	background-image: url("data:image/svg+xml,%3Csvg width='22' height='22' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M18 15V10C18 7.239 16.561 4.877 14 4.29V4C14 2.897 13.103 2 12 2C10.897 2 10 2.897 10 4V4.29C7.439 4.877 6 7.239 6 10V15L4 17V18H20V17L18 15Z' stroke='%23FFFFFF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M13.73 21C13.373 21.597 12.735 22 12 22C11.265 22 10.627 21.597 10.27 21' stroke='%23FFFFFF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
}

.member-card {
	border-radius: 24rpx;
	padding: 32rpx 0 10rpx;
}

.member-main {
	display: flex;
	align-items: center;
}

.avatar {
	width: 112rpx;
	height: 112rpx;
	border-radius: 56rpx;
	margin-right: 24rpx;

	image {
		width: 100%;
		height: 100%;
		border-radius: 56rpx;
	}

	text {
		width: 100%;
		height: 100%;
		border-radius: 56rpx;
		position: relative;
		background: linear-gradient(135deg, #fcdcdc 0%, #f2a7a7 100%);
	}

	text::after {
		content: "头像";
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		color: #fff;
		font-size: 22rpx;
	}
}

.avatar::after {
	// // content: "头像";
	// position: absolute;
	// top: 50%;
	// left: 50%;
	// transform: translate(-50%, -50%);
	// color: #fff;
	// font-size: 22rpx;
}

.member-info {
	flex: 1;
	color: #8f1a1a;
}

.member-name {
	display: flex;
	align-items: center;
}

.name {
	font-size: 32rpx;
	font-weight: 600;
	margin-right: 16rpx;
	color: #fff;
}

.tags {
	display: flex;
	gap: 12rpx;
}

.tag {
	font-size: 20rpx;
	padding: 6rpx 12rpx 8rpx;
	border-radius: 12rpx;
	background-color: #f71d0d;
	color: #fff;
}

.tag--primary {
	background-color: #fff3;
	color: #ffc107;
}

.member-id {
	margin-top: 8rpx;
	font-size: 22rpx;
	color: #fff;
}

.member-actions {
	display: flex;
	flex-direction: column;
	gap: 12rpx;
}

.action-btn {
	padding: 12rpx 28rpx;
	border-radius: 999rpx;

	background-color: #fff3;
	font-size: 22rpx;
	color: #fff;
	text-align: center;
}

.stats-summary {
	margin-top: 0;
	padding-top: 0;
	border-top: none;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
}

.summary-left {
	display: flex;
	flex-direction: column;
}

.summary-label {
	font-size: 22rpx;
	color: #b56c6c;
}

.summary-value {
	font-size: 44rpx;
	font-weight: 600;
	color: #fff;
	margin-top: 6rpx;
}

.summary-more {
	font-size: 22rpx;
	color: #b56c6c;
}

.stats-grid {
	margin-top: 24rpx;
	display: flex;
	justify-content: space-between;
	text-align: center;
}

.stat-item {
	flex: 1;
}

.stat-value {
	font-size: 34rpx;
	font-weight: 600;
	color: #fff;
}

.stat-label {
	display: block;
	margin-top: 6rpx;
	font-size: 22rpx;
	color: #b56c6c;
}

.benefit-banner {
	margin-top: 28rpx;
	padding: 20rpx 24rpx;
	border-radius: 20rpx;
	background: linear-gradient(90deg, #f6d7a6 0%, #f4b96c 100%);
	display: flex;
	align-items: center;
	gap: 20rpx;
}

.benefit-icon {
	width: 70rpx;
	height: 70rpx;
	border-radius: 35rpx;
	background: radial-gradient(circle at top, #fff5d6 0%, #f0a420 100%);
	position: relative;
}

.benefit-icon::after {
	content: "金";
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	color: #a24e00;
	font-size: 26rpx;
	font-weight: 700;
}

.benefit-info {
	flex: 1;
}

.benefit-title {
	font-size: 28rpx;
	font-weight: 600;
	color: #7c3d00;
}

.benefit-desc {
	display: block;
	margin-top: 6rpx;
	font-size: 22rpx;
	color: #a76a28;
}

.benefit-action {
	padding: 14rpx 32rpx;
	background-color: #fff;
	color: #c8802c;
	border-radius: 999rpx;
	font-size: 24rpx;
	font-weight: 600;
}

.donation-card {
	margin-top: 24rpx;
	background-color: rgba(255, 255, 255, 0.92);
	border-radius: 24rpx;
	padding: 28rpx 32rpx;
	box-shadow: 0 16rpx 32rpx rgba(204, 31, 31, 0.12);
}

.donation-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.donation-left {
	display: flex;
	align-items: center;
	gap: 20rpx;
	flex: 1;
}

.donation-icon {
	width: 40rpx;
	height: 40rpx;

	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
	flex-shrink: 0;
}

.donation-icon image {
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.donation-title {
	color: #212121;
	font-size: 28rpx;
}

.donation-right {
	display: flex;
	align-items: center;
	gap: 12rpx;
}

.donation-value {
	color: #212121;
	font-size: 28rpx;
}

.donation-arrow {
	font-size: 24rpx;
	color: #d07c7c;
}

.donation-tip {
	margin-top: 12rpx;
	font-size: 22rpx;
	color: #d07c7c;
}

.stats-donation-row {
	margin-top: 28rpx;
	display: flex;
	gap: 20rpx;
	align-items: stretch;
}

/* 已累计补贴卡片 */
.subsidy-card {
	flex: 1;
	// background-color: #ffffff2b;
	border-radius: 20rpx;
	padding: 0 20rpx 24rpx;
	box-shadow: 0 8rpx 20rpx rgba(204, 31, 31, 0.08);
	display: flex;
	flex-direction: column;
	background: linear-gradient(139.7deg, #f5bf944d 0%, #ffcb9e1a 100%);
	background-size: 100% 100%;
}

.subsidy-header {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	margin-bottom: 22rpx;
	align-items: center;
	margin-left: -20rpx;
}

.subsidy-title-row {
	display: flex;
	align-items: center;
	gap: 10rpx;
	box-sizing: border-box;
	height: 52rpx;
	width: 75%;
	padding-left: 16rpx;
}

.subsidy-title {
	font-size: 28rpx;
	color: #9c5b1f;
}

.subsidy-amount {
	font-size: 30rpx;
	font-weight: 700;
	color: #9c5b1f;
}

.subsidy-more {
	font-size: 22rpx;
	color: #ffe2c7;
}

.subsidy-card .stats-grid {
	margin-top: 20rpx;
	margin-bottom: 20rpx;
	padding: 0;
	background: transparent;
	box-shadow: none;
}

.subsidy-card .stat-item {
	flex: 1;
}

.subsidy-card .stat-value {
	font-size: 32rpx;
	font-weight: 600;
	color: #ffe2c7;
}

.subsidy-card .stat-label {
	font-size: 22rpx;
	color: #ffffffeb;
}

/* 旋转动画 */
@keyframes rotate {
	from {
		transform: rotate(0deg);
	}

	to {
		transform: rotate(360deg);
	}
}

/* 底部橙色条 */
.subsidy-bottom-bar {
	margin-top: auto;
	background: #fff3;
	border-radius: 12rpx;
	padding: 16rpx 6rpx 16rpx 20rpx;
	display: flex;
	align-items: center;
	gap: 12rpx;
	color: #fff;

	image {
		width: 72rpx;
		height: 72rpx;
	}

	/* 健康金图标旋转 */
	.rotating-icon {
		animation: rotate 2s linear infinite;
	}
}

.subsidy-bar-icon {
	width: 32rpx;
	height: 32rpx;
	border-radius: 50%;
	background-color: rgba(255, 255, 255, 0.3);
	position: relative;
}

.subsidy-bar-icon::after {
	content: "!";
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	color: #fff;
	font-size: 20rpx;
	font-weight: 700;
}

.subsidy-bar-text {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 2px;

	.text_img {
		width: 24rpx !important;
		height: 24rpx !important;
		margin-left: 6rpx;
	}
}

.subsidy-bar-title {
	font-size: 24rpx;
	font-weight: 600;
	color: #fff;
}

.subsidy-bar-desc {
	font-size: 20rpx;
	color: #fff;
		display: flex;
		align-items: center;
}

	/* 倒计时数字滚动效果（简单位移过渡） */
	.donor-number {
		display: inline-block;
		min-width: 40rpx;
		text-align: center;
		transition: transform 0.25s ease, opacity 0.25s ease;
	}

.subsidy-bar-btn {
	width: 112rpx;
	height: 44rpx;
	border-radius: 218rpx;
	opacity: 1;
	background: linear-gradient(90deg, #ffd6b5 0%, #ffc085 100%);
	justify-content: center;
	color: #9c5b1f;
	font-size: 24rpx;
	margin-right: 14rpx;
}

/* 公益捐赠卡片 */
.donation-card-inner {
	width: 28%;
	border-radius: 20rpx;
	padding: 24rpx 15rpx;
	box-shadow: 0 8rpx 20rpx rgba(204, 31, 31, 0.08);
	display: flex;
	flex-direction: column;
	border: 1px solid #fad389;
	background: linear-gradient(139.7deg, #f5bf944d 0%, #ffcb9e1a 100%);
	align-items: center;
}

.donation-card-header {
	margin-bottom: 16rpx;
	text-align: center;

	image {
		width: 130rpx;
		height: 34rpx;
	}
}

.donation-card-title {
	font-size: 26rpx;
	font-weight: 600;

	color: #ff8c00;
	position: relative;
	top: -3px;
}

.donation-card-content {
	width: 100%;
}

.donation-orange-area {
	border-radius: 16rpx;
	flex-direction: column;
	// padding: 10rpx 20rpx;
	text-align: center;
	display: flex;
	// justify-content: center;
	align-items: center;
	width: 100%;
	height: 140rpx;
	color: #9c5b1f;
	background-size: cover;
	background-position: center;
}

.donation-orange-label {
	color: #9c5b1f;
	font-size: 20rpx;
	margin: 14rpx 0 8rpx 0;
}

.donation-orange-value {
	font-size: 35rpx;
	font-weight: 700;
	color: #9c5b1f;
}

.donation-card-tip {
	font-size: 20rpx;
	color: #ffe2c7;
	line-height: 1.4;
	text-align: center;
	margin-top: 10rpx;
}

/* 健康金待领取卡片移到外面 */
.benefit-banner {
	margin: 24rpx 30rpx 0;
	padding: 20rpx 24rpx;
	border-radius: 20rpx;
	background: linear-gradient(90deg, #f6d7a6 0%, #f4b96c 100%);
	display: flex;
	align-items: center;
	gap: 20rpx;
}

.section {
	padding: 0 30rpx 30rpx;
}

.section-card {
	background-color: #ffffff2b;
	border-radius: 24rpx;
	padding: 28rpx 32rpx;
	box-shadow: 0 12rpx 32rpx rgba(0, 0, 0, 0.04);
}

.card-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	/* margin-bottom: 16rpx; */
}

.card-row.muted {
	margin-bottom: 0;
	color: #bfbfbf;
}

.card-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #333;
}

.card-amount {
	font-size: 34rpx;
	font-weight: 600;
	color: #fff;
}

.card-label,
.card-placeholder {
	font-size: 24rpx;
	color: #979797;
}

.ad-section .ad-card {
	background-color: #fff;
	border-radius: 24rpx;
	overflow: hidden;
	box-shadow: 0 12rpx 32rpx rgba(0, 0, 0, 0.04);
}

.ad-image {
	width: 100%;
	height: 200rpx;
	display: block;
}

.ad-info {
	padding: 28rpx;
	display: flex;
	align-items: center;
	gap: 20rpx;
}

.ad-title {
	flex: 1;
	font-size: 26rpx;
	color: #333;
	line-height: 1.4;
}

.ad-button {
	padding: 16rpx 28rpx;
	border-radius: 999rpx;
	background: linear-gradient(90deg, #ff9f43 0%, #ff6f43 100%);
	color: #fff;
	font-size: 24rpx;
	font-weight: 600;
	white-space: nowrap;
}

.section-header {
	margin-bottom: 20rpx;
	display: flex;
	align-items: center;
}

.section-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #333;
}

.grid {
	background-color: #fff;
	border-radius: 24rpx;
	padding: 20rpx 0;
	box-shadow: 0 12rpx 32rpx rgba(0, 0, 0, 0.03);
	display: flex;
	flex-wrap: wrap;
}

.grid--four .grid-item {
	width: 25%;
	margin-bottom: 20rpx;
}

.grid-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 12rpx;
}

.grid-icon {
	width: 80rpx;
	height: 80rpx;
	border-radius: 24rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
}

.grid-icon image {
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.grid-icon--skeleton {
	background: linear-gradient(135deg, #f2f2f2 0%, #e0e0e0 100%);
}

.grid-text {
	font-size: 24rpx;
	color: #666;
}

.grid-text--skeleton {
	color: #bbb;
}

.empty-tip {
	margin-top: 16rpx;
	text-align: center;
	color: #b0b0b0;
	font-size: 24rpx;
}

.floating-service {
	position: fixed;
	width: 100rpx;
	height: 100rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	background-size: 100% 100%;
	background-repeat: no-repeat;
	z-index: 9999;
	/* 添加过渡效果，使移动更平滑 */
	transition: left 0.1s ease, top 0.1s ease;
	cursor: move;
}

.service-text {
	display: block;
	font-size: 20rpx;
	color: #fff;
	margin-top: 4rpx;
	text-shadow: 0 1rpx 2rpx rgba(0, 0, 0, 0.3);
}

.service-text {
	font-weight: 600;
}
</style>