<template>
	<view class="to_login">
		<view class="ticket_info">
			<!-- 乘客列表 -->
			<view class="same_box pass_list">
				<view class="list_btn flex">
					<view class="btn_left flex" @click="onAddpress('addNew')">
						<image :src="imgUrl + '/upload/train_ticket/icon_15.png'" mode=""></image>
						<text>添加乘客</text>
					</view>
				</view>
				<view class="list_view">
					<!-- 滑动容器：核心控制删除按钮显隐 -->
					<view class="list_item_wrap" v-for="(item,index) in passengerList" :key="index"
						@touchstart="handleTouchStart(index)" @touchmove="handleTouchMove(index,$event)"
						@touchend="handleTouchEnd(index)" @touchcancel="handleTouchCancel(index)"
						:style="{transform: `translateX(${deleteStatus[index].x}px)`}">
						<!-- 列表项主体：初始状态完全覆盖删除按钮 -->
						<view class="list_item flex">
							<image :src="imgUrl + '/upload/train_ticket/icon_p1.png'" mode="" class="img_left"
								@click="onAddpress('theEdit', item, index)"></image>
							<view class="item_cen">
								<view class="flex">
									<text class="flex">{{item.name}}</text>
									<!-- 									<text class="flex text_box">{{item.passenger_type_name}}</text -->
								</view>
								<view class="cen_bottom">
									<text>{{item.card_type|formatCardType }}</text>
									<text>{{item.card_no}}</text>
								</view>
							</view>
							<!-- 选择图标：放在主体内，避免滑动错位 -->
							<image v-if="item.check == true" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'"
								mode="" class="img_right" @click="onChoosepeople(item,index)"></image>
							<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode="" class="img_right"
								@click="onChoosepeople(item,index)"></image>
						</view>

						<!-- 删除按钮：初始隐藏，滑动时随主体移动显露出 -->
						<!-- 	<view class="delete_btn" @click="handleDelete(item, index)">
							<text class="delete_text">删除</text>
						</view> -->
					</view>
				</view>
			</view>
		</view>

		<!-- 提示框 -->
		<view class="prompt_mask" v-if="tostShow" @click="onTostclick(0)"></view>
		<view class="prompt_box flex" v-if="tostShow">
			<view class="center_box flex">
				<view class="prompt_title flex">温馨提示</view>
				<view class="prompt_content flex">
					未核验通过的乘车人无法购票，请核对身份信息，或持有效身份证件原件到车站售票窗口办理身份信息核验。通过核验后，即可正常购票
				</view>
				<view class="prompt_btns flex">
					<text class="flex color2" @click="onTostclick(0)">取消</text>
					<text class="flex color3" @click="onTostclick(1)">确定</text>
				</view>
			</view>
		</view>

		<view class="the_btn flex">
			<view class="flex" @click="onConfirm">
				<text class="flex">确认</text>
				<text class="flex">（{{checkList.length}}/{{passengerList.length}}）</text>
			</view>
		</view>
	</view>
</template>

<script>
	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	export default {
		data() {
			return {
				imgUrl: baseURL,
				headHeigth: '',
				bottomGeight: '',
				seatAct: 0,
				passengerList: [],
				deleteStatus: [], // 滑动状态：x=0（默认，删除隐藏），x负向（左滑，删除显示）
				chooseAct: '',
				tostShow: false,
				checkList: [],
				userInfo: ''
			}
		},
		onReady() {
			uni.createSelectorQuery().select('.the_btn').boundingClientRect(data => {
				this.bottomGeight = data.height
			}).exec()
		},
		onShow() {
			this.getPassengerlist()
		},
		filters: {
			// 证件类型转换：1→身份证，2→护照，3→军官证等，其他→未知证件
			formatCardType(type) {
				// 先处理类型异常（如 null/undefined/非数字）
				if (!type || isNaN(Number(type))) return "未知证件";

				// 数字编码映射表（可根据实际业务扩展更多类型）
				const cardTypeMap = {
					1: "身份证",
					2: "护照",
					3: "军官证"
				};

				// 存在映射则返回对应文字，否则返回“未知证件”
				return cardTypeMap[Number(type)] || "未知证件";
			}
		},
		methods: {
			// 1. 初始化滑动状态：默认x=0（删除按钮完全隐藏）
			initDeleteStatus() {
				this.deleteStatus = this.passengerList.map(() => ({
					x: 0, // 滑动距离：0=初始状态，负值=左滑距离
					startTime: 0, // 长按开始时间戳
					isSliding: false // 标记是否处于滑动中，避免误触发
				}));
			},

			// 2. 手指按下：记录起始时间，重置滑动标记
			handleTouchStart(index) {
				const status = this.deleteStatus[index];
				status.startTime = Date.now();
				status.isSliding = false; // 初始未进入滑动状态
				// 按下时强制重置为0（确保每次交互从“删除隐藏”开始）
				if (status.x !== 0) {
					status.x = 0;
				}
			},

			// 3. 手指滑动：精准控制滑动范围，确保删除按钮仅在触发条件下显露出
			handleTouchMove(index, e) {
				const status = this.deleteStatus[index];
				// 仅处理单指滑动
				if (e.touches.length !== 1) return;

				// 计算滑动距离：startX=初始触摸点，moveX=当前触摸点
				const startX = e.touches[0].clientX;
				const moveX = e.changedTouches[0].clientX;
				const deltaX = moveX - startX; // 正值=右滑，负值=左滑

				// 关键：仅允许“左滑”（deltaX<0），右滑直接重置为0（删除隐藏）
				if (deltaX > 0) {
					status.x = 0;
					return;
				}

				// 标记进入滑动状态
				status.isSliding = true;

				// 滑动范围控制：
				const maxDeleteWidth = 240; // 删除按钮宽度（rpx），与样式一致
				const minX = -maxDeleteWidth; // 最大左滑距离（刚好显示完整删除按钮）
				const minSlideTrigger = -30; // 最小触发距离（左滑30rpx才开始显示删除按钮）

				// 逻辑分层：
				// 1. 左滑距离 < 30rpx：保持x=0（删除仍隐藏，避免轻微误滑）
				if (deltaX > minSlideTrigger) {
					status.x = 0;
				}
				// 2. 左滑距离在30rpx~240rpx之间：随滑动距离同步显露出删除按钮
				else if (deltaX <= minSlideTrigger && deltaX >= minX) {
					status.x = deltaX;
				}
				// 3. 左滑距离 >240rpx：固定在-240rpx（避免过度滑动，删除按钮完全显示）
				else {
					status.x = minX;
				}
			},

			// 4. 手指抬起：判断是否满足“长按+左滑”条件，决定是否保留删除按钮显示
			handleTouchEnd(index) {
				const status = this.deleteStatus[index];
				// 未进入滑动状态，直接重置
				if (!status.isSliding) {
					status.x = 0;
					return;
				}

				// 计算长按时长和最终滑动距离
				const pressTime = Date.now() - status.startTime;
				const minPressTime = 300; // 最小长按时间（300ms，避免点击误触发）
				const minEffectiveSlide = -120; // 有效滑动阈值（左滑120rpx才保留显示）
				const maxDeleteWidth = 240;

				// 条件判断：
				// 满足“长按≥300ms + 左滑≥120rpx” → 保留删除按钮显示（固定-240rpx）
				if (pressTime >= minPressTime && status.x <= minEffectiveSlide) {
					status.x = -maxDeleteWidth;
				}
				// 不满足条件 → 回弹至0（删除隐藏）
				else {
					status.x = 0;
				}

				// 重置滑动标记
				status.isSliding = false;
			},

			// 5. 滑动异常取消（如手指离开屏幕、来电打断）：强制重置为删除隐藏
			handleTouchCancel(index) {
				const status = this.deleteStatus[index];
				status.x = 0;
				status.isSliding = false;
			},

			// 6. 删除功能：点击后立即重置滑动状态（删除按钮隐藏）
			handleDelete(item, index) {
				const status = this.deleteStatus[index];
				// 点击删除时先重置为0（避免删除后仍显示滑动状态）
				status.x = 0;
				status.isSliding = false;

				uni.showModal({
					title: '确认删除',
					content: `确定要删除乘客「${item.name}」吗？`,
					confirmText: '删除',
					cancelText: '取消',
					confirmColor: '#e53935',
					success: (res) => {
						if (res.confirm) {
							uni.showLoading({
								title: '删除中...'
							});

							app.post('/api/flight/delPassenger', {
								id: item.id
							}, (res) => {
								uni.hideLoading();
								if (res.code == 200) {
									uni.showToast({
										title: '删除成功'
									});
									this.getPassengerlist();
									// 同步清理已选列表
									this.checkList = this.checkList.filter(p => p.id !== item.id);
								} else {
									uni.showToast({
										title: res.message || '删除失败',
										icon: 'none'
									});
								}
							}, (err) => {
								uni.hideLoading();
								uni.showToast({
									title: '网络错误，删除失败',
									icon: 'none'
								});
								console.error('删除乘客失败', err);
							});
						}
					}
				});
			},

			// 选择乘客（保持原逻辑）
			onChoosepeople(item, index) {
				// if (item.identity_verify_status != 1) {
				// 	this.tostShow = true;
				// 	return;
				// }

				this.passengerList[index].check = !this.passengerList[index].check;
				const isChecked = this.passengerList[index].check;

				if (isChecked) {
					const isExist = this.checkList.some(p => p.id === item.id);
					if (!isExist) {
						this.checkList.push({
							...item
						});
					}
				} else {
					this.checkList = this.checkList.filter(p => p.id !== item.id);
				}
			},

			// 提示框关闭（保持原逻辑）
			onTostclick(type) {
				this.tostShow = false;
				if (type === 1) {
					console.log('前往身份核验');
				}
			},

			// 获取乘客列表（保持原逻辑，同步初始化滑动状态）
			getPassengerlist() {
				uni.showLoading({
					title: '加载中...'
				});
				app.post('/api/flight/passengerList', {}, (res) => {
					uni.hideLoading();
					if (res.code == 200) {
						this.passengerList = res.data.map(item => ({
							...item,
							check: false
						}));
						// 每次获取列表后重新初始化，确保删除按钮默认隐藏
						this.initDeleteStatus();
						this.checkList = [];
					} else {
						uni.showToast({
							title: res.message || '加载乘客列表失败',
							icon: 'none'
						});
					}
				}, (err) => {
					uni.hideLoading();
					uni.showToast({
						title: '网络错误，加载失败',
						icon: 'none'
					});
					console.error('获取乘客列表失败', err);
				});
			},

			// 编辑/添加乘客（保持原逻辑）
			onAddpress(type, item, index) {
				let url = '/shopEx/internationalairticket/addpassengers/index';
				  // 构建参数对象
				  const params = {
				    type: type
				  };
				if (type === 'theEdit' && item) {
					params.id = item.id;
					// 将item对象序列化为JSON字符串并编码
					params.item = encodeURIComponent(JSON.stringify(item));
				}
				// 拼接参数到URL
				const queryString = Object.keys(params)
					.map(key => `${key}=${params[key]}`)
					.join('&');

				url += `?${queryString}`;
				uni.navigateTo({
					url
				});
			},

			// 确认选择（保持原逻辑）
			onConfirm() {
				if (this.checkList.length === 0) {
					uni.showToast({
						title: '请至少选择1名乘客',
						icon: 'none'
					});
					return;
				}
				console.log('选择乘客列表',this.checkList);
				
				// uni.$emit('childToParent', this.checkList);
				uni.setStorageSync('checkList',this.checkList)
				uni.navigateBack();
			}
		}
	}
</script>

<style lang="scss" scoped>
	.flex {
		display: flex;
		align-items: center;
	}

	.to_login {
		padding-bottom: 140rpx;

		.same_box {
			position: relative;
			z-index: 1;
			width: 100%;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			padding: 30rpx 20rpx 0;
			margin-bottom: 20rpx;
		}

		.ticket_info {
			padding: 30rpx 30rpx;
			overflow: hidden;
			overflow-y: auto;
			-webkit-overflow-scrolling: touch;
			height: calc(100vh - 240rpx);
		}

		.pass_list {
			.list_btn {
				view {
					width: 100%;
					height: 72rpx;
					border-radius: 16rpx;
					opacity: 1;
					background: #edf2ff;
					justify-content: center;
					color: #016ff7;
					font-size: 30rpx;
					margin-bottom: 30rpx;

					image {
						width: 32rpx;
						height: 32rpx;
						margin-right: 10rpx;
					}
				}
			}

			.list_view {

				// 滑动容器：溢出隐藏，确保删除按钮默认不外露
				.list_item_wrap {
					position: relative;
					width: 100%;
					height: auto;
					margin-bottom: 30rpx;
					overflow: hidden; // 关键：隐藏超出容器的删除按钮
					transition: transform 0.3s cubic-bezier(0.25, 0.1, 0.25, 1); // 平滑滑动动画
				}

				// 列表项主体：初始状态完全覆盖删除按钮，背景色与页面一致
				.list_item {
					justify-content: space-between;
					align-items: center;
					width: 100%;
					padding: 30rpx 20rpx;
					border: 1px solid #fff;
					background: #ffffff; // 与外层背景一致，视觉上无割裂感
					box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
					// 确保主体层级高于删除按钮，避免删除按钮穿透显示
					position: relative;
					z-index: 2;

					.img_left {
						width: 36rpx;
						height: 36rpx;
						margin-right: 30rpx;
						object-fit: contain;
					}

					.img_right {
						width: 40rpx;
						height: 40rpx;
						object-fit: contain;
						flex-shrink: 0;
					}

					.item_cen {
						flex: 1;
						margin-right: 20rpx;

						.cen_bottom {
							text {
								color: #999999 !important;
								font-weight: 500 !important;
								margin-right: 20rpx;
								font-size: 24rpx;
							}

							margin-top: 16rpx;
						}

						.flex {
							align-items: flex-start;
						}

						text:nth-child(1) {
							color: #212121;
							font-size: 28rpx;
							font-weight: bold;
						}

						.text_box {
							height: 32rpx;
							border-radius: 4rpx;
							opacity: 1;
							border: 1.4rpx solid #eeeeee;
							padding: 4rpx 8rpx;
							justify-content: center;
							color: #999999;
							font-size: 22rpx;
							margin-left: 12rpx;
							flex-shrink: 0;
						}
					}
				}

				// 删除按钮：初始被主体完全覆盖，仅在主体左滑时显露出
				.delete_btn {
					position: absolute;
					top: 0;
					right: 0;
					margin: 4rpx;
					width: 240rpx; // 宽度与滑动最大距离一致
					height: 100%;
					background-color: #e53935;
					display: flex;
					align-items: center;
					justify-content: center;
					z-index: 19; // 层级低于主体，确保初始被覆盖
					// 优化：增加过渡，避免显示时生硬
					transition: background-color 0.2s;

					&:active {
						background-color: #c62828; // 点击反馈，加深颜色
					}

					.delete_text {
						color: #fff;
						font-size: 30rpx;
						font-weight: 500;
					}
				}
			}
		}

		// 提示框样式（保持不变）
		.prompt_mask {
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			background: rgba(0, 0, 0, 0.5);
			z-index: 99;
		}

		.prompt_box {
			position: fixed;
			top: 50%;
			left: 50%;
			transform: translate(-50%, -50%);
			z-index: 100;
			width: 600rpx;
			background: #ffffff;
			border-radius: 20rpx;
			padding: 40rpx 30rpx;
			box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15);

			.center_box {
				flex-direction: column;
				align-items: center;
				width: 100%;
			}

			.prompt_title {
				font-size: 32rpx;
				color: #212121;
				font-weight: bold;
				margin-bottom: 24rpx;
			}

			.prompt_content {
				font-size: 26rpx;
				color: #666666;
				line-height: 1.6;
				text-align: center;
				margin-bottom: 40rpx;
			}

			.prompt_btns {
				width: 100%;
				justify-content: space-around;

				.color2 {
					color: #666666;
					font-size: 28rpx;
				}

				.color3 {
					color: #016ff7;
					font-size: 28rpx;
					font-weight: 500;
				}
			}
		}

		// 底部按钮样式（保持不变）
		.the_btn {
			position: fixed;
			z-index: 2;
			bottom: 0;
			left: 0;
			width: 100%;
			height: 120rpx;
			opacity: 1;
			background: #fbfdff;
			padding: 0 30rpx;
			box-sizing: border-box;
			box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.05);

			view {
				flex-direction: column;
				justify-content: center;
				align-items: center;
				color: #ffffff;
				font-size: 30rpx;
				width: 100%;
				height: 90rpx;
				border-radius: 45rpx;
				opacity: 1;
				background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
				transition: opacity 0.2s;

				&:active {
					opacity: 0.9;
				}

				text:nth-child(1) {
					font-size: 30rpx;
				}

				text:nth-child(2) {
					font-size: 24rpx;
					margin-top: 4rpx;
				}
			}
		}
	}
</style>