<template>
	<view class="container" :class="{ 'lock-scroll': showSignModal || showRulesModal || showpay }">


		<block>
			<view v-if="style == 3" class="style3">
				<!-- 头部信息 -->
				<view class="info_header">
					<image :src="imgUrl + '/upload/tiao_my/signIn/icon2.png'" mode="widthFix" class="top_img"
						@load="isBgLoaded = true">
					</image>
					<view class="header_title flex relative">
						<uni-icons type="left" size="24" color="#212121" @click="goBack"></uni-icons>

						<view class="flex" style="width: 100%;justify-content: center;">
							<image :src="baseImage + '/images/index/icon_bt_6.png'" mode=""
								style="width: 238rpx;height: 38.16rpx;"></image>
							<!-- 连续
							<text class="color1">7天</text>
							领好礼 -->
						</view>

					</view>
				</view>
				<scroll-view
					:style="'margin-top:' + (headHeight + 84) + 'px;height:calc(100vh - ' + (headHeight + 40) + 'px);'"
					scroll-y="true" class="scroll-Y" @scrolltolower="onReachScollBottom">

					<view class="signInBox">
						<view class="days flex">
							<view class="dayInfo info1">
								<image :src="imgUrl + '/upload/tiao_my/signIn/icon9.png'" mode="widthFix" class="img">
								</image>
								<view class="info1-text">
									<text>{{ checkinInfo.continuous_days }}</text><text class="minText">天</text>
								</view>

							</view>
							<view class="dayInfo info2 flex">
								<view class="flex box1" v-for="(item, index) in weekList" :key="index">
									<image :src="item.signed ? imgUrl + item.signedIcon : imgUrl + item.defaultIcon"
										mode="widthFix"></image>
									<text :class="{ 'signed-text': item.signed }">{{ item.text }}</text>
								</view>
							</view>
						</view>
						<view class="taskBox flex">
							<view class="taskPoup relative">
								<!--  v-if="display" -->
								<!-- <view class="signlog2" @tap="goto('/my/sign/signRank')">签到排名</view> -->
								<view class="signlog" @tap="goto('/my/sign/signrecord')">签到记录</view>
								<view class="center_img">
									<image :src="imgUrl + '/upload/tiao_my/signIn/icon1.png'" mode="widthFix"
										class="center_img">
									</image>
								</view>


								<!-- 任务气泡：循环渲染，根据气泡数据动态定位 -->
								<view v-for="(bubble, index) in bubbleList" :key="index" v-if="bubble.show"
									:id="'bubble-' + index" @click="collectPoints(index, bubble)"
									class="bubble-container relative" :style="{
										top: bubble.top,
										right: bubble.right,
										bottom: bubble.bottom,
										left: bubble.left,
										transform: bubble.isFlying ? `translate(${bubble.flyDX}px, ${bubble.flyDY}px) scale(0.9)` : 'translate(0, 0) scale(1)',
										opacity: bubble.isFlying ? 0 : 1,
										transition: 'transform 0.8s ease-out, opacity 0.8s ease-out'
									}">
									<image :src="imgUrl + '/upload/tiao_my/signIn/icon7.png'" mode="widthFix"
										class="bubble_img"
										:class="{ 'bubble-float': true, 'bubble-fly': bubble.isFlying }" :style="{
											width: `${90 + bubble.points * 0.5}rpx`
										}">
									</image>
									<text class="bubbleText" :class="{ 'bubble-text-fly': bubble.isFlying }" :style="{
										fontSize: `${30 + bubble.points * 0.02}rpx`
									}">{{ bubble.points }}</text>

								</view>
							</view>
							<view class="signBtn flex relative">
								<view class="btn1 flex" @click="showRulesModal = true">
									查看签到规则
									<uni-icons type="right" color="#9c5b1f" size="12"></uni-icons>
								</view>
								<!-- <image :src="imgUrl + '/upload/tiao_my/signIn/icon8.png'" mode="widthFix"
									class="relative">
								</image> -->

								<!-- <view class="btn" @click="signinNew">{{!hassign ?  '立即签到' : '今日已签到'}}</view> -->
								<view class="the_btn" @click="signinNew">
									<image v-if="checkinInfo.has_today_check_in == false"
										:src="baseImage + '/images/index/icon_bt_7.png'" mode=""></image>
									<image v-else :src="baseImage + '/images/index/icon_bt_8.png'" mode=""></image>
								</view>


							</view>
							<view style="color:#9c5b1f;" v-if="signset.type == 1">我的积分：{{ userinfo.score }}积分</view>
							<view class="wxad-box">
								<!--  v-if="signset.ad_type != 1 && signset.rewardedvideoad" -->
								<ad v-if="advertInfo && advertInfo.length > 1 && advertInfo[1].advert_id"
									:unit-id="advertInfo[1].advert_id" class="ad-rewarded" @error="onAdError"></ad>
								<!--<ad :unit-id="signset.rewardedvideoad" ad-type="video" ad-theme="white" v-if="params.adtype == 'video'" ></ad>
						<ad-custom :unit-id="signset.rewardedvideoad" v-if="params.adtype == 'custom'" ></ad-custom> -->
							</view>
							<!-- 做任务赚积分 -->
							<view class="task_box" style="display: none;">
								<image :src="pre_url + '/images/index/icon_bt_3.png'"></image>
								<view class="not_available flex" v-if="taskList.length == 0">—— 暂无任务 ——</view>
								<view class="task_list" v-else>
									<view class="list_item flex" v-for="(item, index) in 5" :key="index">
										<view class="flex">
											<image class="item_left" :src="pre_url + '/images/index/icon_bt_4.png'"
												mode="">
											</image>
											<view class="item_cen flex">
												<text class="flex">做任务赚积分</text>
												<text class="flex">+2积分</text>
											</view>
										</view>

										<view class="item_right">
											<text class="notyet flex" v-if="index == 2">未完成</text>
											<text class="already flex" v-else>去完成</text>
										</view>
									</view>
								</view>
							</view>
							<!-- 邀请好友 -->
							<view class="invite-box" style="display: none;">
								<view class="invite-head invite-head1 ">
									<view class="line-head-l flex">
										<view class="line line1"></view>
										<text class="head-text">我的邀请</text>
										<view class="line line2"></view>
									</view>

									<view class="line-text" @click="detailRules">
										<uni-icons type="help" color="#9C5B1F" size="16"></uni-icons>
										<text>规则说明</text>
									</view>
								</view>
								<view class="invite-num flex">
									<view class="num-left">
										<view>
											<text class="red">{{ invitation_person_count }}</text>
											<text class="word">人</text>
										</view>
										<view style="margin-top: 10rpx;">已成功邀请</view>
									</view>
									<view class="num-line">

									</view>
									<view class="num-right">
										<view>
											<text class="red">{{ invitation_total_rights }}</text>
											<text class="word">健康金</text>
										</view>
										<view style="margin-top: 10rpx;">已获得奖励</view>
									</view>
								</view>
								<view class="invite-btn" @click="goInvite">
									前往邀请

								</view>
								<view class="invite-btext">
									已获得的健康金发放至账户中
								</view>
							</view>
							<!-- 邀请记录 -->
							<view class="invite-record" style="display: none;">
								<view class="invite-head invite-head2 flex">
									<view class="line line1"></view>
									<text class="head-text">邀请记录</text>
									<view class="line line2"></view>

								</view>
								<view class="invite-list">
									<view class="invite-list">
										<!-- 有邀请记录时显示列表 -->
										<view v-if="inviteList && inviteList.length > 0">
											<view v-for="(item, index) in inviteList" :key="index" class="item flex">
												<view class="f1">
													<image :src="item.headimg" mode="widthFix"></image>
													<view class="fl-top">
														<text class="t1">{{ item.nickname }}</text>
														<text class="t2" v-if="item.invitation_success_time">{{
															formatDateTime(item.invitation_success_time) }}</text>
													</view>
												</view>
												<view class="f2">
													<text class="t1">+{{ item.score ? item.score : 0 }}</text>
												</view>
											</view>
										</view>

										<!-- 没有邀请记录时显示空状态 -->
										<view v-else class="empty-state">
											<text class="empty-text">暂无邀请记录</text>
											<text class="empty-desc">快去邀请好友加入吧~</text>
										</view>
									</view>
									<view class="list-footer" v-if="inviteLoading">加载中...</view>
									<view class="list-footer"
										v-else-if="!inviteLoading && !inviteHasMore && inviteList.length">没有更多了</view>
								</view>
							</view>
						</view>
					</view>
				</scroll-view>
				<!-- 立即签到 -->
				<view class="signModal " v-if="showSignModal">
					<view class="signModal__mask" @click="showSignModal = false"></view>
					<view class="signModal__container">
						<image :src="imgUrl + '/upload/tiao_my/signIn/icon14.png'" mode="widthFix" class="signModal__bg"
							@load="isBgLoaded = true">
						</image>
						<view class="signModal__content">
							<view class="signModal__title">签到成功</view>
							<view class="signModal__points">
								<text>+{{ scoreadd ? scoreadd : 0 }}</text>
								<text class="signModal_minText">积分</text>
							</view>
							<view class="signModal__btn" @click="showSignModal = false">我知道了</view>
						</view>
					</view>
				</view>
				<!-- 签到规则 -->
				<view class="rulesModal" v-if="showRulesModal">
					<!-- 半透明遮罩层 -->
					<view class="mask" @click="showRulesModal = false"></view>
					<view class="popup-box">
						<view class="close-btn" @click="showRulesModal = false">
							<image :src="imgUrl + '/upload/userInfo/my/icon6.png'"></image>
						</view>

						<!-- 弹出层内容 -->
						<view class="popup-content">
							<view class="icon-title">签到规则</view>
							<view class="guize_txt flex">
								<view v-for="(item, index) in checkinInfo.check_in_rules.daily_points">
									<text>{{ item.desc }}</text>
								</view>
								<view v-for="(item, index) in checkinInfo.check_in_rules.bonus_points">
									<text>{{ item.desc }}</text>
								</view>
								<!-- <parse :content="checkinInfo.check_in_rules" /> -->
							</view>
						</view>
					</view>
				</view>



			</view>
			<!-- #ifdef APP-PLUS -->
			<ad-rewarded-video v-if="advertInfo && advertInfo.length > 1 && advertInfo[1].advert_id"
				ref="adRewardedVideo" :adpid="advertInfo[1].advert_id" :preload="false" :loadnext="false"
				:disabled="true" v-slot:default="{ loading, error }" @close="onadclose" @error="onaderror">
			</ad-rewarded-video>
			<!-- #endif -->

		</block>

		<loading v-if="loading"></loading>

		<popmessage ref="popmessage"></popmessage>
	</view>
</template>

<script>
let videoAd = null;
var app = getApp();
import {
	formatDateTime
} from '@/utils/dateUtil';
import {
	baseURL
} from '@/common/comUrl.js'
import {
	baseImage
} from "@/common/imgBaseUrl.js";
import uniCalendar from './uni-calendar/uni-calendar.vue';
export default {
	components: {
		uniCalendar
	},
	data() {
		return {
			baseImage: baseImage,
			taskList: [], //任务列表
			checkinInfo: '',
			formatDateTime: formatDateTime,
			inviteList: [],
			invitePageNum: 1,
			invitePageSize: 10,
			inviteHasMore: true,
			inviteLoading: false,
			invitation_person_count: 0,
			invitation_total_rights: 0,
			timer: null, // 定时器
			timers: {}, // 任务倒计时定时器对象
			countDown: '', // 倒计时显示文本
			opt: {},
			isload: false,
			imgUrl: baseURL,
			showSignModal: false,
			showRulesModal: false,
			headHeight: '',
			loading: false,
			hassign: false,
			forget: 0,
			signImg: false,
			signvio: false,
			is_forget: false,
			display: false,
			showpay: false,
			signset: {
				adset_st: 1
			},
			style: 3, //样式1，2，3
			userinfo: {},
			list: [],
			nomore: false,
			nodata: false,
			pagenum: 1,
			userPoints: 0, // 用户当前积分
			// 任务列表数据
			taskList: [],
			// 气泡数据：根据任务列表动态生成位置
			bubbleList: [],
			bubbleQueue: [], // 隐藏待展示的气泡索引队列
			maxVisibleBubbles: 4, // 同屏最多展示的气泡数量
			weekList: [],
			pmlist: [],
			cynum: 0,
			bonusprice: 0,
			video_url: '',
			scoreadd: 0,
			opt: {},
			loading: false,
			isload: false,
			menuindex: -1,
			pre_url: baseURL,
			start_date: '',
			end_date: '',
			selectedDate: [], //{date: '2022-08-02', info: '已签'}

			imgurl: '',
			signtime: '',
			endDate: '',
			adsetError: '',
			isBgLoaded: false,
			isSigning: false, // 新增：签到状态锁
			advertInfo: [], // 广告配置数组，初始化为空数组
		}
	},

	onReady() {
		// #ifdef APP-PLUS
		if (this.signset.adset_st == 1) {
			this.$refs.adRewardedVideo.load();
		}
		// #endif
		uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
			this.headHeight = data.height
		}).exec()

	},
	onLoad: function (opt) {
		// this.opt = app.getopts(opt);
		this.getdata();
		this.getBubbleLists()
		this.getInviteLists(true)
		this.myInvitationSummary()
	},
	onShow() {
		this.getadvertConfig()
		this.getdata();
		// this.signin()
	},
	onPullDownRefresh: function () {
		this.getdata();
		this.getBubbleLists()
		this.getInviteLists(true)
		this.myInvitationSummary()
	},

	methods: {
		// 获取广告id /api/app/advertConfig
		getadvertConfig() {
			var that = this;
			app.get('/api/app/advertConfig', {}, (res) => {
				console.log(res, 'res')
				if (res.code == 200) {
					that.advertInfo = res.data
				} else {
					uni.showToast({
						title: res.message,
						icon: 'none'
					});
				}
			}, (err) => {
				console.error('获取任务失败', err);
			});
		},

		// 跳转页面 
		goto(url) {
			uni.navigateTo({
				url: url
			})
		},
		onReachScollBottom() {
			this.getInviteLists();
		},
		onAdError(err) {
			console.error('广告加载失败：', err);
			// 错误信息通常包含errCode和errmessage
			let errorMessage = '广告加载失败';
			let errorCode = err.errCode || err.code;
			let errorDetail = err.errmessage || err.message || JSON.stringify(err);

			// 根据错误码提供具体的错误原因
			switch (errorCode) {
				case 1004:
					errorMessage = '广告单元ID无效，请检查配置';
					break;
				case 1005:
					errorMessage = '广告单元ID未审核或已被禁用';
					break;
				case 1006:
					errorMessage = '广告单元ID余额不足';
					break;
				case 1007:
					errorMessage = '广告暂时无法展示，请稍后重试';
					break;
				default:
					errorMessage = `广告加载失败(${errorCode})`;
			}

			// 显示错误信息给用户
			uni.showModal({
				title: '广告加载提示',
				content: errorMessage + '\n' + errorDetail,
				showCancel: false,
				confirmText: '我知道了'
			});

			// 记录到data中，方便调试
			this.adsetError = `错误码: ${errorCode}\n错误详情: ${errorDetail}`;
		},
		// 获取邀请的成绩
		myInvitationSummary() {
			var that = this;
			app.post('ApiMy/myInvitationSummary', {}, (res) => {
				if (res.status == 200) {
					that.invitation_person_count = res.data.invitation_person_count
					that.invitation_total_rights = res.data.invitation_total_rights
				} else {
					uni.showToast({
						title: res.message,
						icon: 'none'
					});
				}
			}, (err) => {
				console.error('获取任务失败', err);
			});
		},
		// 邀请记录列表
		getInviteLists(reset = false) {
			if (this.inviteLoading) return;
			if (reset) {
				this.invitePageNum = 1;
				this.inviteHasMore = true;
			}
			if (!this.inviteHasMore) return;
			this.inviteLoading = true;
			var that = this;
			app.post('ApiMy/myInvitationLog', {
				pageNum: this.invitePageNum,
				pageSize: this.invitePageSize,
			}, (res) => {
				console.log(res, 'res')
				if (res.status == 200) {
					const list = res.data && res.data.data ? res.data.data : [];
					if (reset) {
						that.inviteList = list;
					} else {
						that.inviteList = that.inviteList.concat(list);
					}
					if (list.length < that.invitePageSize) {
						that.inviteHasMore = false;
					} else {
						that.invitePageNum += 1;
					}
				} else {
					uni.showToast({
						title: res.message,
						icon: 'none'
					});
				}
				that.inviteLoading = false;
				uni.stopPullDownRefresh();
			}, (err) => {
				console.error('获取任务失败', err);
				that.inviteLoading = false;
				uni.stopPullDownRefresh();
			});
		},
		// 去邀请
		goInvite() {
			uni.navigateTo({
				url: '/activity/commission/poster'
			})
		},
		getBubbleLists() {
			var that = this;
			app.post('/ApiMy/myWaitingInvitationList', {}, (res) => {
				console.log(res, 'res')
				if (res.status == 200) {
					that.bubbleList = that.generateBubblePositions(res.data);

				} else {
					uni.showToast({
						title: res.message,
						icon: 'none'
					});
				}
			}, (err) => {
				console.error('获取任务失败', err);
			});

		},
		// 广告
		showAd() {
			this.$refs.adRewardedVideo.show();
		},
		onadclose(e) {
			const detail = e.detail
			// 用户点击了【关闭广告】按钮
			if (detail && detail.isEnded) {
				// 正常播放结束
				console.log("onClose " + detail.isEnded);
				//签到是否需要拍照
				var signImg = this.signImg;
				//签到是否需要拍视频
				var signvio = this.signvio;
				//签到是否需要支付
				var signpay = this.signset.ispay;
				// 当不需要拍照 视频 支付那么直接签到 signin
				if (!signImg && !signvio && !signpay) {
					this.signin();
				} else if (!signImg && !signvio && signpay) {
					this.showpay = true;
				} else if (signImg && !signvio) {
					this.uploadImg();
				} else if (!signImg && signvio) {
					this.uploadvid();
				}
			} else {
				// 播放中途退出
				console.log("onClose " + detail.isEnded);
				uni.showToast({
					icon: 'error',
					title: '未观看完整广告签到失败！'
				})
			}
			// 播放完毕 手动加载下一条广告
			this.$refs.adRewardedVideo.load();
		},
		onaderror(e) {
			// 广告加载失败
			this.adsetError = JSON.stringify(e.detail);
			// 广告加载失败
			uni.showModal({
				title: '错误',
				content: this.adsetError,
				showCancel: false,
				confirmText: '已知晓'
			});
		},
		// 处理已签到日期，更新weekList的signed状态
		updateWeekSignStatus(signedDateList) {
			const formatDate = (date) => {
				const y = date.getFullYear();
				const m = String(date.getMonth() + 1).padStart(2, '0');
				const d = String(date.getDate()).padStart(2, '0');
				return `${y}-${m}-${d}`;
			};
			// 1. 获取当前日期和当前周的周一到周日
			const today = new Date();
			const todayStr = formatDate(today); // 格式化为 YYYY-MM-DD

			// 获取当前周的周一（中国习惯：周一为一周的第一天）
			const monday = new Date(today);
			const dayOfWeek = today.getDay(); // 0=周日, 1=周一, ..., 6=周六
			const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // 如果是周日，需要减6天到周一
			monday.setDate(today.getDate() + diffToMonday);

			// 生成当前周的周一到周日
			const weekList = [];
			const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

			for (let i = 0; i < 7; i++) {
				const currentDay = new Date(monday);
				currentDay.setDate(monday.getDate() + i);
				const dateStr = currentDay.toISOString().split('T')[0];

				// 判断是否是周日（使用不同的图标）
				const isSunday = i === 6;

				weekList.push({
					text: weekDays[i],
					defaultIcon: isSunday ? "/upload/tiao_my/signIn/icon5.png" :
						"/upload/tiao_my/signIn/icon6.png",
					signedIcon: "/upload/tiao_my/signIn/icon4.png",
					signed: false,
					date: dateStr // 保存日期用于匹配签到状态
				});
			}

			// 2. 遍历已签到日期列表，更新签到状态
			signedDateList.forEach(item => {
				const dateStr = item.date; // 获取日期字符串（如"2025-10-29"）
				// 只处理当前日期及之前的签到记录，避免未来日期显示为已签到
				if (dateStr <= todayStr) {
					// 查找对应的周列表项
					const weekItem = weekList.find(day => day.date === dateStr);
					if (weekItem) {
						weekItem.signed = true;
					}
				}
			});

			// 3. 将更新后的weekList赋值给数据项，页面自动渲染
			this.weekList = weekList;
			console.log('获取日期字符串', weekList);
		},
		goBack() {
			uni.navigateBack()
		},
		detailRules() {
			uni.navigateTo({
				url: '/my/money/inviteRules'
			})
		},
		// 去签到
		signinNew() {
			// this.signin()
			if (this.checkinInfo.has_today_check_in == true) {
				// 已签到
				uni.showToast({
					title: '今日已签到！',
					icon: 'none'
				})
				return false
			}
			// 1. 防止重复点击
			if (this.isSigning) return;
			this.isSigning = true;
			// #ifdef APP-PLUS
			// 1.判断是否开启 签到观看广告
			if (this.signset.adset_st == 1) {
				this.showAd().then(() => {
					this.isSigning = false; // 广告结束释放锁
				}).catch(() => {
					this.isSigning = false;
				});
				return;
			}
			// #endif
			//签到是否需要拍照
			var signImg = this.signImg;
			//签到是否需要拍视频
			var signvio = this.signvio;
			//签到是否需要支付
			var signpay = this.signset.ispay;
			// 当不需要拍照 视频 支付那么直接签到 signin
			if (!signImg && !signvio && !signpay) {
				this.signin().finally(() => {
					this.isSigning = false; // 签到完成释放锁
				});
			} else if (!signImg && !signvio && signpay) {
				this.showpay = true;
				this.isSigning = false; // 立即释放
			} else if (signImg && !signvio) {
				this.uploadImg().finally(() => {
					this.isSigning = false;
				});
			} else if (!signImg && signvio) {
				console.log(1111111)
				this.uploadvid().finally(() => {
					this.isSigning = false;
				});
			}
		},
		signin() {

			let platform = uni.getSystemInfoSync().platform;
			// 返回Promise，方便外部管理加载状态和锁释放
			return new Promise((resolve, reject) => {
				console.log('================================', videoAd);
				// 1. 微信端广告校验（如果配置了广告且未观看）
				if (videoAd) {
					// 显示激励视频广告
					videoAd.show()
						.then(() => {
							console.log('广告开始播放');
							this.getdata()
							// 广告关闭后会触发onClose回调，在回调中执行实际签到
						})
						.catch((err) => {
							console.error('广告显示失败', err);
							// 广告加载失败时，尝试重新加载一次
							videoAd.load()
								.then(() => videoAd.show())
								.catch((loadErr) => {
									console.error('广告重新加载失败，跳过广告', loadErr);
									// 广告完全无法加载时，直接执行签到
									this.confirmsign().then(resolve).catch(reject);
								});
						});
				} else {
					// 2. 无需广告，直接执行签到
					this.confirmsign().then(resolve).catch(reject);
				}
			});
		},

		// 实际调用后端接口的签到方法
		confirmsign() {
			return new Promise((resolve, reject) => {
				// 1. 参数整理
				const params = {
					'sign_img': this.imgurl, // 签到图片（如有）
					'sign_video': this.video_url, // 签到视频（如有）
					'time': this.signtime, // 补签日期（正常签到可不传）
					'forget': this.forget // 是否补签（0-正常，1-补签）
				};

				// 2. 接口地址区分（正常签到/补签）
				const url = this.forget === 1 ? 'ApiSign/signForget' : '/api/member/checkIn';

				// 3. 显示加载状态
				uni.showLoading({
					title: '签到中...',
					mask: true
				});

				// 4. 调用后端接口
				app.post(url, params,
					(data) => { // 成功回调
						uni.hideLoading();
						if (data.code === 200) {
							// 签到成功处理
							this.scoreadd = data.data.points_earned; // 记录获得的积分/奖励
							this.showSignModal = true; // 显示签到成功弹窗
							this.getdata(); // 重新拉取页面数据刷新状态
							resolve(data); // 通知外部签到完成
						} else {
							// 接口返回失败（如已签到、参数错误等）
							uni.showToast({
								title: data.message,
								icon: 'none'
							});
							reject(new Error(data.message));
						}
					},
					(err) => { // 失败回调（网络错误等）
						uni.hideLoading();
						console.error('签到接口调用失败', err);
						uni.showToast({
							title: '网络错误，请重试',
							icon: 'none'
						});
						reject(err);
					}
				);
			});
		},
		getPaiming: function () {
			var that = this;
			if (!this.nodata && !this.nomore) {
				this.pagenum = this.pagenum + 1;
				this.loading = true;
				app.post('ApiSign/getPaiming', {
					pagenum: this.pagenum
				}, function (res) {
					that.loading = false;
					var datalist = res.datalist;
					if (that.pagenum == 1) {
						that.list = datalist;
						if (datalist.length == 0) {
							that.nodata = true;
						}
					} else {
						if (datalist.length == 0) {
							that.nomore = true;
						} else {
							var list = that.list;
							var newdata = list.concat(datalist);
							that.list = newdata;
						}
					}
				});
			}

		},
		signpay: function (e) {
			var that = this;
			that.showpay = true
		},
		uploadImg: function () {
			var that = this;


			uni.showActionSheet({
				itemList: ['拍照'],
				success: function (res) {
					if (!res.cancel) {
						if (res.tapIndex == 0) {
							that.photograph();
						}
					}
				},
				fail: function (res) {
					console.log(res.errmessage);
				}
			});
		},
		uploadvid: function () {
			var that = this;
			uni.showActionSheet({
				itemList: ['视频'],
				success: function (res) {
					if (!res.cancel) {
						if (res.tapIndex == 0) {
							that.videograph();
						}
					}
				},
				fail: function (res) {
					console.log(res.errmessage);
				}
			});
		},
		photograph: function () {
			var that = this;
			uni.chooseImage({
				count: 1,
				sourceType: ['camera'], //拍照
				success: function (res) {
					var urls = res.tempFilePaths;

					if (urls) {
						var tempFilePath = urls[0];
						app.showLoading('上传中');
						uni.uploadFile({
							url: app.globalData.baseurl + 'ApiImageupload/uploadImg/aid/' + app
								.globalData.aid + '/platform/' + app.globalData.platform +
								'/session_id/' + app.globalData.session_id,
							filePath: tempFilePath,
							name: 'file',
							success: function (res) {
								if (typeof res.data == 'string') {
									var data = JSON.parse(res.data);
								} else {
									var data = res.data;
								}
								var imgurl = data.url;
								that.imgurl = imgurl;
								app.showLoading(false);
								if (data.status == 1) {
									var signpay = that.signset.ispay;
									if (signpay && that.forget != 1) {
										that.showpay = true;
									} else {
										that.signin();
									}
								} else {
									app.alert(data.message);
								}
							},
							fail: function (res) {
								app.showLoading(false);
								app.alert(res.errmessage);
							}
						});
					}
				},
				fail: function (error) {
					console.log(error);
				}
			});
		},
		videograph: function () {
			var that = this;
			uni.chooseVideo({
				count: 1,
				sourceType: ['camera'], //拍照
				success: function (res) {
					var urls = res.tempFilePath;
					if (urls) {
						var tempFilePath = urls;
						app.showLoading('上传中');
						uni.uploadFile({
							url: app.globalData.baseurl + 'ApiImageupload/uploadImg/aid/' + app
								.globalData.aid + '/platform/' + app.globalData.platform +
								'/session_id/' + app.globalData.session_id,
							filePath: tempFilePath,
							name: 'file',
							success: function (res) {
								if (typeof res.data == 'string') {
									var data = JSON.parse(res.data);
								} else {
									var data = res.data;
								}
								that.video_url = data.url;
								app.showLoading(false);
								if (data.status == 1) {
									var signpay = that.signset.ispay;
									if (signpay && that.forget != 1) {
										that.showpay = true;
									} else {
										that.signin();
									}
								} else {
									app.alert(data.message);
								}
							},
							fail: function (res) {
								app.showLoading(false);
								app.alert(res.errmessage);
							}
						});
					}
				},
				fail: function (error) {
					console.log(error);
				}
			});
		},
		toClose() {
			this.showSignModal = false
		},
		handleTaskStatusChange(task) {
			const url = `${task.task_to_url}`; // 拼接参数
			uni.navigateTo({
				url
			});
		},
		editorBindPickerChange: function (e) {
			var that = this;
			var val = e.detail.value;
			that.signtime = val;
			that.forget = 1;
			that.signin();
		},
		getdata: function () {
			var that = this;
			that.loading = true;
			app.get('/api/member/checkinStatus', {}, function (res) {
				console.log(res);

				that.loading = false;

				that.selectedDate = that.updateWeekSignStatus(res.data.week_check_ins);
				that.checkinInfo = res.data
				console.log('videoAd================================', that.advertInfo[1].advert_id);
				if (!videoAd) {
					videoAd = wx.createRewardedVideoAd({
						adUnitId: that.advertInfo[1].advert_id
					});
					console.log('videoAd================================', videoAd);
					videoAd.onLoad(() => { })
					videoAd.onError((err) => { })
					videoAd.onClose(res2 => {
						if (res2 && res2.isEnded) {
							that.confirmsign();
						} else {

						}
					});
				}
				// that.hassign = res.hassign;
				// that.signset = res.signset;
				// that.userinfo = res.userinfo;

				// that.list = res.list;
				// that.display = res.signset.display;
				// that.style = res.signset.style;
				// that.signImg = res.signImg;
				// that.signvio = res.signvio;
				// that.is_forget = res.is_forget;
				// 		that.endDate = res.endDate;
				//   #ifdef H5  
				that.signvio = false;
				//   #endif  
				// if (res.signset.ispay == 1) {
				// 	that.pmlist = res.pmlist
				// 	that.bonusprice = res.bonusprice
				// 	that.cynum = res.cynum
				// }
				// that.loaded();
				// let platform = uni.getSystemInfoSync().platform;

			});
		},

		signpay: function (e) {
			var that = this;
			that.showpay = true
		},
		cancel: function (e) {
			var that = this
			that.showpay = false
		},
		topay: function (e) {
			var that = this
			app.showLoading('提交中');
			var imgurl = that.imgurl;
			var video_url = that.video_url;

			var time = that.signtime;
			var forget = that.forget;
			app.post('ApiSign/createorder', {
				'sign_img': imgurl,
				'sign_video': video_url,
				"time": time,
				'forget': forget
			}, function (res) {
				if (res.status == 0) {
					app.error(res.message);
					return;
				}
				app.showLoading(false);
				if (res.payorderid)
					app.goto('/pagesExt/pay/pay?id=' + res.payorderid, 'redirectTo');
			});
		},
		// 根据任务列表动态生成气泡位置
		generateBubblePositions(taskList) {
			if (!taskList || taskList.length === 0) {
				return [];
			}

			// 预定义一些位置，确保气泡分布均匀且不重叠
			const positions = [{
				top: '27%',
				right: '',
				bottom: '',
				left: '14%'
			},
			{
				top: '27%',
				right: '14%',
				bottom: '',
				left: ''
			},
			{
				top: '74%',
				right: '9%',
				bottom: '',
				left: ''
			},
			{
				top: '74%',
				right: '',
				bottom: '',
				left: '9%'
			},

			];

			const bubbleList = [];

			// 根据任务数量生成气泡，最多不超过位置数组长度
			const maxBubbles = Math.min(taskList.length, positions.length);

			for (let i = 0; i < maxBubbles; i++) {
				const task = taskList[i];
				const position = positions[i % positions.length];

				bubbleList.push({
					show: i < this.maxVisibleBubbles,
					id: task.id,
					points: task.invitation_rights,
					top: position.top,
					right: position.right,
					bottom: position.bottom,
					left: position.left,
					isFlying: false,
					flyDX: 0,
					flyDY: 0
				});
			}

			// 初始化隐藏队列：记录后续待展示的气泡索引
			this.bubbleQueue = [];
			for (let i = this.maxVisibleBubbles; i < bubbleList.length; i++) {
				this.bubbleQueue.push(i);
			}

			return bubbleList;
		},
		// 点击气泡收取积分
		collectPoints(index, points) {
			// 计算当前气泡与中间图片中心的位移，设置飞行动画偏移
			const query = uni.createSelectorQuery().in(this);
			query.select('#bubble-' + index).boundingClientRect();
			query.select('.center_img').boundingClientRect();
			query.exec((res) => {
				if (!res || !res[0] || !res[1]) {
					// 兜底：找不到位置时使用原有向上动画
					this.bubbleList[index].isFlying = true;
				} else {
					const bubbleRect = res[0];
					const centerRect = res[1];
					const bubbleCenterX = bubbleRect.left + bubbleRect.width / 2;
					const bubbleCenterY = bubbleRect.top + bubbleRect.height / 2;
					const centerX = centerRect.left + centerRect.width / 2;
					const centerY = centerRect.top + centerRect.height / 2;
					const dx = centerX - bubbleCenterX;
					const dy = centerY - bubbleCenterY;
					this.bubbleList[index].flyDX = dx;
					this.bubbleList[index].flyDY = dy;
					this.bubbleList[index].isFlying = true;
				}

				// 记录当前位置用于补位
				const oldPos = {
					top: this.bubbleList[index].top,
					right: this.bubbleList[index].right,
					bottom: this.bubbleList[index].bottom,
					left: this.bubbleList[index].left
				};

				// 动画结束后隐藏并补一个到相同位置
				setTimeout(() => {
					this.bubbleList[index].show = false;
					this.bubbleList[index].isFlying = false;
					this.bubbleList[index].flyDX = 0;
					this.bubbleList[index].flyDY = 0;

					// 仅补一个气泡到相同位置
					const nextIdx = this.bubbleQueue.shift();
					if (typeof nextIdx === 'number' && this.bubbleList[nextIdx]) {
						this.bubbleList[nextIdx].top = oldPos.top;
						this.bubbleList[nextIdx].right = oldPos.right;
						this.bubbleList[nextIdx].bottom = oldPos.bottom;
						this.bubbleList[nextIdx].left = oldPos.left;
						this.bubbleList[nextIdx].flyDX = 0;
						this.bubbleList[nextIdx].flyDY = 0;
						this.bubbleList[nextIdx].isFlying = false;
						this.$set ? this.$set(this.bubbleList[nextIdx], 'show', true) : (this
							.bubbleList[nextIdx].show = true);
					}

					const that = this
					app.post('/ApiMy/grantTaskRevenue', {
						id: points.id
					}, (res) => {
						if (res.status == 200) {
							that.getBubbleLists()
							uni.showToast({
								title: res.message,
								icon: 'none'
							});
						} else {
							uni.showToast({
								title: res.message,
								icon: 'none'
							})
							return
						}
						uni.hideLoading()
					}, function (err) {
						console.error('获取配置失败', err)
					})
				}, 800);
			});
		}
	}
}
</script>

<style scoped lang="less">
.flex {
	display: flex;
	align-items: center;
}

.relative {
	position: relative;
}

.lock-scroll {
	overflow: hidden;
	height: 100vh;
	/* 固定高度防止页面跳动 */
	position: fixed;
	/* 固定定位彻底锁定滚动 */
	width: 100%;
}

.container {
	width: 100%;
	position: relative;

	.info_header {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		padding-top: 44px;

		.top_img {
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			z-index: 0;
		}

		.header_title {
			position: relative;
			width: 100%;
			z-index: 1;
			font-size: 36rpx;
			padding: 20rpx;
			font-weight: 400;

			image {
				width: 40rpx;
				height: 40rpx;
			}

			text {
				margin: auto;
			}

			.color1 {
				color: #FC1C4C;
			}
		}
	}


	.qd_head {
		width: 100%;
		position: relative;

		.qdbg {
			width: 100%;
			height: 940rpx;
		}

		.myscore {
			position: absolute;
			top: 60rpx;
			width: 100%;
			display: flex;
			color: #fff;
			flex-direction: column;
			align-items: center;
			z-index: 2;

			.f1 {
				font-size: 56rpx;
				font-weight: bold;
			}

			.f2 {
				font-size: 32rpx
			}
		}

		.signlog {
			position: absolute;
			top: 50rpx;
			right: 20rpx;
			font-size: 28rpx;
			z-index: 2;
			color: #fff;
		}

		.pmtext {
			position: absolute;
			top: 100rpx;
			right: 20rpx;
			color: #fff;
			font-size: 28rpx;
			z-index: 2;
		}

		.canyutext {
			position: absolute;
			top: 150rpx;
			right: 20rpx;
			color: #fff;
			font-size: 28rpx;
			z-index: 2;
		}

		.bonus_text {
			position: absolute;
			top: 500rpx;
			width: 100%;
			display: flex;
			color: #fff;
			flex-direction: column;
			align-items: center;
			z-index: 2;
			font-size: 40rpx;

			.title1 {
				font-size: 30rpx;
			}

			.t2 {
				font-size: 56rpx;
				font-weight: bold
			}
		}

		.signbtn {
			position: absolute;
			top: 740rpx;
			width: 100%;
			display: flex;
			flex-direction: column;
			align-items: center;
			z-index: 2;

			.btn {
				width: 440rpx;
				height: 80rpx;
				border-radius: 40rpx;
				font-size: 32rpx;
				font-weight: bold;
				color: #fff;
			}

			.btn2 {
				width: 440rpx;
				height: 80rpx;
				background: #FCB0B0;
				border-radius: 40rpx;
				font-size: 32rpx;
				font-weight: bold;
				color: #fff;
			}

			.signtip {
				color: #999999;
				margin-top: 16rpx;
			}
		}

	}

	.qd_head2 {
		padding-bottom: 20rpx;
		background-position: center;
		background-repeat: no-repeat;
		background-size: cover;

		.calendar {
			width: 96%;
			margin: 0 2%;
		}

		.signbtn {
			/* position:initial;*/
			top: 136rpx;

			.signtip {
				color: #fff;
			}
		}
	}

	.qd_guize {
		width: 100%;
		margin: 0;
		padding-bottom: 20rpx
	}

	.qd_guize .gztitle {
		width: 100%;
		text-align: center;
		font-size: 32rpx;
		color: #656565;
		font-weight: bold;
		height: 100rpx;
		line-height: 100rpx
	}

	.guize_txt {
		flex-direction: column;
		align-items: flex-start !important;
		box-sizing: border-box;
		line-height: 42rpx;
		margin: 0 40rpx;
		color: rgba(102, 102, 102, 1);
	}

	.paiming {
		width: 94%;
		margin: 0 3%;
		background: #fff;
		border-radius: 10px;
		padding: 20rpx 20rpx;
	}

	.paiming .item {
		line-height: 80rpx;
		border-bottom: 1px dashed #eee;
	}

	.paiming .item:last-child {
		border: 0
	}

	.paiming .item .f1 {
		flex: 1;
		display: flex;
		flex-direction: column
	}

	.paiming .item .f1 .t1 {
		color: #000000;
		font-size: 30rpx;
		word-break: break-all;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.paiming .item .f1 .t2 {
		color: #666666
	}

	.paiming .item .f1 .t3 {
		color: #666666
	}

	.paiming .item .f2 {
		flex: 1;
		text-align: right;
		font-size: 30rpx;
	}

	.paiming .item .f2 .t1 {
		color: #03bc01
	}

	.paiming .item .f2 .t2 {
		color: #000000
	}


	.modal {
		position: fixed;
		width: 100%;
		height: 100%;
		top: 0;
		background: rgba(0, 0, 0, 0.5);
		z-index: 200;
	}

	.modal .signbox {
		position: absolute;
		background-color: #fff;
		top: 20%;
		left: 10%;
		width: 80%
	}

	.modal .title {
		height: 80rpx;
		line-height: 80rpx;
		text-align: center;
		font-weight: bold;
		border-bottom: 1rpx solid #f5f5f5;
		font-size: 32rpx;
	}

	.modal .f1 {
		height: 100rpx;
		line-height: 100rpx;
		margin-left: 40rpx;
		font-size: 28rpx;
		margin-bottom: 40rpx;
	}

	.modal .f1 .t1 {
		color: #F21A2E
	}

	.modal .f1 .t2 {
		color: #F21A2E;
		font-size: 36rpx;
	}

	.modal .btn {
		display: flex;
		margin: 0rpx 20rpx 30rpx;
	}

	.modal .btn .btn-cancel {
		background-color: #F2F2F2;
		width: 40%;
		border-radius: 10rpx;
		height: 60rpx;
		font-size: 26rpx;
	}

	.modal .btn .confirm {
		width: 40%;
		border-radius: 10rpx;
		color: #fff;
		height: 60rpx;
		font-size: 26rpx;
	}

	.itembox {
		display: flex;
		justify-content: center;
		height: 100rpx;
		line-height: 100rpx;
	}

	.itembox .item .t3 {
		color: #F21A2E;
	}

	.itembox .item .t2 {
		margin-right: 20rpx;
		font-size: 36rpx;
		color: #F21A2E;
		font-weight: bold;
	}

	.form-uploadbtn {
		position: relative;
		height: 180rpx;
		width: 180rpx;
		margin-right: 16rpx;
		margin-bottom: 10rpx;
	}

	.style3 {
		.invite-head {
			color: #212121;
			font-size: 32rpx;
			font-weight: bold;
			flex-direction: row;
			gap: 20rpx;
			display: flex;

			.line {
				width: 80rpx;
				height: 4rpx;
				border-radius: 72rpx;
				opacity: 1;
			}

			.line1 {
				background: linear-gradient(90deg, #ff171f00 0%, #ff171f 100%);

			}

			.line2 {
				background: linear-gradient(90deg, #ff171f 0%, #ff171f00 100%);

			}

			.line-text {
				color: #9c5b1f;
				font-size: 24rpx;
				justify-content: flex-end;
			}
		}

		.invite-head1 {
			position: relative;
			justify-content: center;
			align-items: center;
			gap: 40rpx;

			.line-head-l {
				width: auto;
				justify-content: space-between;
				gap: 20rpx;
			}

			.line-text {
				position: absolute;
				right: 0;
				display: flex;
				align-items: center;
				gap: 4px;
				font-weight: 500;

			}
		}

		.invite-head2 {
			justify-content: center;
		}

		.invite-record {
			width: 100%;
			background: #ffffff;
			border-radius: 16rpx;
			padding: 30rpx 20rpx;
			margin-top: 20rpx;
			text-align: center;

			.invite-list {
				width: 100%;
				margin: 20rpx 0;
				background: #fff;
				border-radius: 5px;
				align-items: center;

				.item {
					padding: 20rpx 0;
					line-height: 1.8;
					flex-direction: row;
					justify-content: flex-start;
					border-bottom: 2rpx solid #F7F7F7;

					&:last-child {
						border-bottom: none;
					}
				}

				.f2 {
					display: flex;
					justify-content: flex-end;

					.t1 {
						color: #E61C2C;
						font-size: 28rpx;
						font-weight: 500;
						margin: 0 10rpx;
					}


				}

				.f1 {
					flex: 1;
					font-size: 36rpx;
					display: flex;
					justify-content: flex-start;
					align-items: center;

					.fl-top {
						display: flex;
						flex-direction: column;
						margin-left: 20rpx;
						text-align: left;
					}

					image {
						width: 88rpx;
						height: 88rpx;
						border-radius: 50%;
					}

					.t1 {
						color: #212121;
						font-size: 28rpx;

					}

					.t2 {
						color: #999999;
						font-size: 28rpx;
					}

				}
			}

			.list-footer {
				color: #999999;
				font-size: 24rpx;
				text-align: center;
				padding: 20rpx 0;
			}
		}

		.wxad-box {
			width: 100%;
			height: 232rpx;
			border-radius: 20rpx;
			opacity: 1;
			margin: 30rpx 20rpx 20rpx;

			/* 基础圆角样式，可根据需求调整数值 */
			.ad-rewarded {
				/* 4px 为轻微圆角，10px 圆角更明显，50% 则为圆形（需组件宽高一致） */
				border-radius: 8px;
				/* 可选：部分广告组件可能有默认边框，可同步设置边框样式 */
				border: none;
				/* 清除默认边框（如有） */
				overflow: hidden;
				/* 若广告内容超出组件，防止内容溢出破坏圆角 */
				/* 4px 为轻微圆角，10px 圆角更明显，50% 则为圆形（需组件宽高一致） */
				border-radius: 8px;
				/* 可选：部分广告组件可能有默认边框，可同步设置边框样式 */
				border: none;
				/* 清除默认边框（如有） */
				overflow: hidden;
				/* 若广告内容超出组件，防止内容溢出破坏圆角 */
			}
		}

		.task_box {
			width: 100%;
			background-color: #fff;
			border-radius: 16rpx;
			min-height: 300rpx;

			image {
				width: 100%;
				height: 120rpx;
			}

			.not_available {
				width: 100%;
				justify-content: center;
				padding-bottom: 20rpx;
				color: #999;
			}

			.task_list {
				padding: 20rpx;
				margin-top: -7%;

				.list_item:nth-last-child(1) {
					margin-bottom: 0 !important;
				}

				.list_item {
					justify-content: space-between;
					margin-bottom: 50rpx;

					.item_left {
						width: 74rpx;
						height: 74rpx;
						margin-right: 18rpx;
					}

					.item_cen {
						flex-direction: column;
						align-items: flex-start !important;

						text:nth-child(1) {
							color: #212121;
							font-size: 30rpx;
							margin-bottom: 12rpx;
						}

						text:nth-child(2) {
							color: #ff434d;
							font-size: 28rpx;
						}
					}

					.item_right {
						font-size: 26rpx;

						text {
							width: 118rpx;
							height: 46rpx;
							border-radius: 160rpx;
							justify-content: center;
						}

						.already {
							background: linear-gradient(270deg, #ff225e 0%, #ff905b 99%);
							color: #ffffff;
						}

						.notyet {
							background: #ebebeb;
							color: #999999;
						}
					}

				}
			}

		}

		.invite-box {
			width: 100%;
			background: #ffffff;
			border-radius: 16rpx;
			padding: 30rpx 20rpx;
			text-align: center;

			.invite-num {
				margin: 10rpx 0;
				// align-items: center;
				justify-content: center;
				color: #666666;

				.num-left {
					width: 50%;
					display: flex;
					flex-direction: column;
					align-items: center;
					font-size: 24rpx;
				}

				.num-right {
					width: 50%;
					display: flex;
					align-items: center;
					flex-direction: column;
				}

				.red {
					color: #FC2B3C;
					font-size: 36rpx;
					font-weight: 500;
					font-family: "DINPro";
					margin-right: 16rpx;
				}

				.num-line {
					width: 2rpx;
					height: 108rpx;
					opacity: 1;
					background: #eeeeee;
				}
			}

			.invite-btn {
				height: 88rpx;
				line-height: 88rpx;
				font-size: 30rpx;
				margin: 30rpx 0;
				border-radius: 142rpx;
				opacity: 1;
				color: #ffff;
				text-align: center;
				background: linear-gradient(90deg, #ff424c 0%, #ff2b39 100%);
			}

			.invite-btext {
				color: #666666;
				font-size: 24rpx;
			}

		}

		// 连续签到
		.signInBox {
			padding: 30rpx;
			padding-top: 0;
			position: relative;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch;
			/* iOS弹性滚动 */

			.days {
				flex-direction: row;
				justify-content: space-between;

				.dayInfo {

					.img {
						width: 112rpx;
						height: 142rpx;
					}
				}

				.info1 {
					position: relative;

					.info1-text {
						position: absolute;
						top: 60%;
						left: 50%;
						color: #9C5B1F;
						transform: translate(-50%, -50%);
						/* 精准居中 */
					}

					text {
						font-size: 48rpx;
						font-weight: 700;
					}

					.minText {
						color: #9c5b1f;
						font-size: 24rpx;
					}
				}

				.info2 {
					position: relative;
					flex-direction: row;
					border-radius: 16rpx;
					border: 1.6rpx solid #ffffff;
					background: #ffffff66;
					box-shadow: 0 2rpx 4rpx 0 #85252540, inset 0 0 40rpx 0 #ffffff;
					gap: 24rpx;
					padding: 15rpx 30rpx;

					image {
						width: 52rpx;
						height: 52rpx;
					}

					.box1 {
						flex-direction: column;

						text {
							margin-top: 10rpx;
							color: #9c5b1f;
							font-size: 20rpx;
						}
					}
				}
			}
		}

		// 任务
		.taskBox {
			position: relative;
			flex-direction: column;

			.taskPoup {
				width: 100%;

				.center_img {
					width: 384rpx;
					height: 384rpx;
					margin: auto;


				}

				.bubble-container {
					position: absolute;
					display: flex;
					align-items: center;
					justify-content: center;
					z-index: 3;
				}

				.bubble_img {
					height: auto;
				}

				.bubbleText {
					position: absolute;
					/* 相对于 bubble-container 定位 */
					color: #703737;
					font-size: 28rpx;
					/* 假设文字是白色，与气泡图片适配 */
					font-weight: 500;
					text-shadow: 0 1px 1px rgba(0, 0, 0, 0.3);
					/* 加阴影让文字更清晰 */
				}

				/* 点击效果：图片缩小+透明 */
				.bubble-container:active .bubble_img {
					transform: scale(0.8);
					opacity: 0;
					transition: all 0.3s;
				}
			}

			.signBtn {
				position: relative;
				justify-content: center;
				flex-direction: column;
				margin: auto;

				image {
					width: 396rpx;
					height: 148rpx;
				}

				.btn1 {
					color: #9c5b1f;
					font-size: 24rpx;
				}

				.btn {
					position: absolute;
					top: 60%;
					left: 50%;
					color: #fff;
					width: 100%;
					text-align: center;
					font-size: 36rpx;
					font-weight: bold;
					padding: 0 60rpx;
					/* 扩大点击范围 */
					pointer-events: auto;
					/* 确保可点击 */
					user-select: none;
					/* 禁止选中文本 */
					touch-action: manipulation;
					/* 优化移动端点击 */
					transform: translate(-50%, -50%);
					/* 精准居中 */
				}
			}
		}

		.signlog {
			position: absolute;
			top: 194rpx;
			right: -30rpx;
			height: 144rpx;
			// width: 52rpx;
			line-height: 48rpx;
			writing-mode: vertical-rl;
			letter-spacing: 8rpx;
			text-align: end;
			color: #9C5B1F;
			border-radius: 20rpx 0 0 20rpx;
			border: 1px solid #ffffff;
			background: #fffbdc;
			font-size: 24rpx;
			z-index: 2;

		}

		.signlog2 {
			position: absolute;
			top: 20rpx;
			right: -30rpx;
			height: 144rpx;
			// width: 52rpx;
			line-height: 48rpx;
			letter-spacing: 8rpx;
			text-align: end;
			writing-mode: vertical-rl;
			color: #9C5B1F;
			border-radius: 20rpx 0 0 20rpx;
			border: 1px solid #ffffff;
			background: #fffbdc;
			font-size: 24rpx;
			z-index: 2;
		}

		.mask {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: 22;
			background-color: rgba(0, 0, 0, 0.5);
		}

		// 立即签到
		.signModal {
			/* 固定定位：让弹窗在屏幕居中，不随滚动移动 */
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: 9999;
			/* 确保弹窗在最上层 */
			display: flex;
			justify-content: center;
			align-items: center;
			padding: 30rpx;

			// opacity: 0;
			/* 遮罩层：全屏半透明，点击关闭 */
			.signModal__mask {
				position: absolute;
				top: 0;
				left: 0;
				right: 0;
				bottom: 0;
				background: rgba(0, 0, 0, 0.5);
			}

			// /* 弹窗容器：相对定位，控制整体大小 */
			.signModal__container {
				width: 85%;
				position: absolute;
				/* 作为子元素绝对定位的参照 */
				top: 50%;
				left: 50%;
				transform: translate(-50%, -50%);
				animation: popIn 0.3s ease-out;

				/* 稍晚于遮罩开始动画，层次更清晰 */
				.signModal__content {
					position: absolute;
					top: 50%;
					left: 50%;
					transform: translate(-50%, -50%);
					/* 精准居中 */
					width: 90%;
					/* 内容宽度，避免超出背景图 */
					text-align: center;

					/* 标题样式：补充字体大小和颜色 */
					.signModal__title {
						font-size: 44rpx;
						font-weight: bold;
						color: #212121;
						margin-bottom: 20rpx;
					}

					/* 积分样式：突出积分数字 */
					.signModal__points {
						font-size: 48rpx;
						color: #ED0514;
						margin-bottom: 40rpx;
					}

					.signModal__points text:first-child {
						font-weight: bold;
						margin-right: 10rpx;
					}

					.signModal_minText {
						color: #ed0514;
						font-size: 28rpx;
					}

					.signModal__btn {
						height: 96rpx;
						line-height: 96rpx;
						border-radius: 160rpx;
						background: linear-gradient(270deg, #ff225e 0%, #ff905b 99%);
						color: #fff;
						font-size: 32rpx;
						font-weight: 500;
						margin: 0 auto;
						width: 70%;
					}
				}
			}

		}

		.rulesModal {

			/* 弹出层容器：居中显示，相对定位 */
			.popup-box {
				position: fixed;
				top: 40%;
				left: 50%;
				transform: translate(-50%, -50%);
				width: 80%;
				/* 宽度占屏幕80% */
				background: linear-gradient(180deg, #ffe6e6 0%, #ffffff 48%, #ffffff 100%);
				border-radius: 16px;
				padding: 30rpx;

				z-index: 100000;
				/* 高于遮罩层 */
				/* 关键：为关闭按钮预留顶部外部空间 */
				margin-top: 40rpx;
				/* 让弹出层主体下移，避免被关闭按钮遮挡 */
			}

			/* 关闭按钮：定位到弹出层顶部外部 */
			.close-btn {
				position: absolute;
				bottom: -42%;
				/* 向上超出弹出层40rpx */
				left: 50%;
				transform: translateX(-50%);
				width: 80rpx;
				height: 80rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
				/* 按钮阴影 */
			}

			.close-btn image {
				width: 100%;
				height: 100%;
			}

			/* 弹出层内容样式 */
			.popup-content {
				display: flex;
				flex-direction: column;
				align-items: center;
				text-align: center;
			}

			.icon-title {
				font-size: 32rpx;
				font-weight: bold;
				margin-bottom: 20rpx;
			}

			.text {
				font-size: 28rpx;
				color: #666666;
				line-height: 1.8;
			}

		}

	}

}

/* 1. 初始悬浮动画（类似蚂蚁森林气泡晃动） */
.bubble-float {
	animation: float 3s ease-in-out infinite;
}

@keyframes float {
	0% {
		transform: translateY(0) rotate(0deg);
	}

	50% {
		transform: translateY(-8px) rotate(3deg);
	}

	/* 向上飘8px+轻微旋转 */
	100% {
		transform: translateY(0) rotate(0deg);
	}
}

/* 2. 点击后飘升消失动画（类似蚂蚁森林收取能量） */
.bubble-fly {
	animation: flyUp 0.8s ease-out forwards;
}

@keyframes flyUp {
	0% {
		transform: scale(1);
		opacity: 1;
	}

	50% {
		transform: scale(1.1) translateY(-20px);
		opacity: 0.8;
	}

	/* 先放大+上飘 */
	100% {
		transform: scale(0.8) translateY(-50px);
		opacity: 0;
	}

	/* 再缩小+上飘消失 */
}

/* 积分数值：跟随图片动画 */
.bubbleText {
	position: absolute;
	font-size: 12px;
	color: #9c5b1f;
	/* 匹配你的设计色 */
	font-weight: bold;
	transition: all 0.3s;
}

/* 文字同步飘升消失 */
.bubble-text-fly {
	animation: textFly 0.8s ease-out forwards;
}

.empty-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 30rpx 0;
	/* 上下留白 */
}

.empty-text {
	color: #999;
	font-size: 28rpx;
	margin-bottom: 10rpx;
}

.empty-desc {
	color: #ccc;
	font-size: 24rpx;
}

@keyframes textFly {
	0% {
		opacity: 1;
	}

	100% {
		transform: translateY(-50px);
		opacity: 0;
	}
}

@keyframes popIn {
	0% {
		transform: translate(-50%, -50%) scale(0.8);
		opacity: 0;
	}

	100% {
		transform: translate(-50%, -50%) scale(1);
		opacity: 1;
	}
}
</style>