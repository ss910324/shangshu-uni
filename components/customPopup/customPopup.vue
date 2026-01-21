<template>
	<uni-popup :type="type" :maskClick="false" :z-index="99999" ref="popupRef">
		<view>

			<view class="custom-popup" :class="{ 'no-header': !showHeader, 'no-footer': !showFooter }"
				:style='"background:url(" + baseImage + "/images/index/img_up.png)"'>
				<!-- 内容 -->

				<view v-if="popupInfo && popupInfo.stop_comment" class="popup-content">
					<rich-text :nodes="popupInfo.stop_comment"></rich-text>
				</view>
				<slot v-else></slot>
			</view>
			<view class="close_icon flex" @click="handleClose" v-if="popupInfo.is_show == 1">
				<uni-icons type="clear" size="50" class="close_icon" color="#fff"></uni-icons>
			</view>

		</view>

	</uni-popup>
</template>

<script>
import {
	baseImage
} from '@/common/imgBaseUrl.js'
const app = getApp()
export default {
	name: 'customPopup',
	data() {
		return {
			baseImage: baseImage
		}
	},
	props: {
		// 是否显示弹窗
		show: {
			type: Boolean,
			default: false
		},
		// 弹框类型：top, center, bottom, left, right
		type: {
			type: String,
			default: 'center'
		},
		// 标题
		title: {
			type: String,
			default: ''
		},
		// 弹窗完整信息
		popupInfo: {
			type: Object,
			default: () => ({})
		},
		// 内容
		stop_comment: {
			type: String,
			default: ''
		},
		// 是否显示头部
		showHeader: {
			type: Boolean,
			default: true
		},
		// 是否显示底部
		showFooter: {
			type: Boolean,
			default: true
		},
		// 是否显示取消按钮
		showCancel: {
			type: Boolean,
			default: false
		},
		// 是否显示确认按钮
		showConfirm: {
			type: Boolean,
			default: true
		},
		// 取消按钮文本
		cancelText: {
			type: String,
			default: '取消'
		},
		// 确认按钮文本
		confirmText: {
			type: String,
			default: '确认'
		},
		// 是否显示关闭按钮
		showClose: {
			type: Boolean,
			default: false
		},
		// 点击遮罩是否关闭
		maskClick: {
			type: Boolean,
			default: false
		}
	},
	watch: {
		// 监听show属性变化
		show(newVal) {
			if (newVal) {
				this.open()
				// 确保在弹窗显示后，再次检查server_type
				this.$nextTick(() => {
					if (this.popupInfo && (this.popupInfo.server_type === 1 || this.popupInfo.server_type === '1')) {
						// uni.hideTabBar()
					}
				})
			} else {
				this.close()
			}
		},
		// 监听popupInfo变化
		popupInfo: {
			handler(newVal) {
				// 如果弹窗正在显示，根据新的server_type重新处理
				if (this.show && newVal && (newVal.server_type === 1 || newVal.server_type === '1')) {
					// uni.hideTabBar()
				}
			},
			deep: true
		}
	},
	mounted() {
		// 组件初始化时检查show属性，如果为true则打开弹窗
		if (this.show) {
			this.open()
		}
	},
	methods: {
		// 打开弹窗
		open() {
			console.log('PopupInfo:', this.popupInfo)
			console.log('Server_type:', this.popupInfo.server_type)
			console.log('Server_type type:', typeof this.popupInfo.server_type)

			// 先显示导航栏，确保状态可以被正确更新
			// uni.showTabBar()

			// 根据server_type决定是否隐藏底部导航栏
			// 使用强制类型转换，确保无论返回什么类型都能正确处理
			if (this.popupInfo && Number(this.popupInfo.server_type) === 1) {
				console.log('Hiding tab bar...')
				// uni.hideTabBar()
			} else {
				console.log('Not hiding tab bar...')
			}
			this.$refs.popupRef.open()
		},

		// 关闭弹窗
		close() {
			this.$refs.popupRef.close()
			// 显示底部导航栏
			// uni.showTabBar()
		},

		// 点击关闭按钮
		handleClose() {
			this.close()
			this.$emit('close')
		},

		// 点击取消按钮
		handleCancel() {
			this.close()
			this.$emit('cancel')
		},

		// 点击确认按钮
		handleConfirm() {
			this.close()
			this.$emit('confirm')
		}
	}
}
</script>

<style lang="scss" scoped>
.close_icon {
	// position: absolute !important;
	// top: 20rpx !important;
	// right: 20rpx !important;
	font-size: 50rpx !important;
	justify-content: center;
	align-items: center;
	margin-top: 20rpx;
}

/* 确保遮罩层覆盖整个屏幕，包括底部导航栏 */
:deep(.uni-popup__mask) {
	position: fixed !important;
	top: 0 !important;
	left: 0 !important;
	right: 0 !important;
	bottom: 0 !important;
	z-index: 99998 !important;
	/* 确保遮罩层覆盖底部导航栏 */
	padding-bottom: 0 !important;
	margin-bottom: 0 !important;
}

/* 确保弹窗内容层级高于遮罩层 */
:deep(.uni-popup__content) {
	z-index: 99999 !important;
}

.custom-popup {
	width: 80%;
	max-width: 500px;
	width: 600rpx;
	min-height: 520rpx;
	max-height: 80vh;
	background-color: #fff;
	border-radius: 12px;
	overflow: hidden;
	background-size: cover !important;
	background-position: center center !important;
	background-repeat: no-repeat !important;
	position: relative;
	display: flex;
	flex-direction: column;
	position: relative;

	&.no-header {
		border-top-left-radius: 0;
		border-top-right-radius: 0;
	}

	&.no-footer {
		border-bottom-left-radius: 0;
		border-bottom-right-radius: 0;
	}

	// 底部弹出样式
	.uni-popup--bottom & {
		width: 100%;
		max-width: none;
		border-top-left-radius: 12px;
		border-top-right-radius: 12px;
	}

	// 顶部弹出样式
	.uni-popup--top & {
		width: 100%;
		max-width: none;
		border-bottom-left-radius: 12px;
		border-bottom-right-radius: 12px;
	}

	// 左侧弹出样式
	.uni-popup--left & {
		width: 60%;
		max-width: 300px;
		height: 100%;
		border-radius: 0;
		border-top-right-radius: 12px;
		border-bottom-right-radius: 12px;
	}

	// 右侧弹出样式
	.uni-popup--right & {
		width: 60%;
		max-width: 300px;
		height: 100%;
		border-radius: 0;
		border-top-left-radius: 12px;
		border-bottom-left-radius: 12px;
	}
}

.popup-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 16px 20px;
	border-bottom: 1px solid #eee;

	.popup-title {
		font-size: 18px;
		font-weight: 600;
		color: #333;
	}

	.popup-close {
		padding: 4px;
		cursor: pointer;

		&:hover {
			background-color: #f5f5f5;
			border-radius: 50%;
		}
	}
}

.popup-content {
	padding: 24rpx 50rpx 0;
	font-size: 16px;
	color: #666;
	line-height: 1.6;
	position: relative;
	flex: 1;
	overflow-y: auto;
	font-size: 26rpx;
	word-wrap: break-word;
	position: absolute;
	top: 35%;
}

.popup-footer {
	display: flex;
	border-top: 1px solid #eee;

	.btn {
		flex: 1;
		padding: 16px 0;
		text-align: center;
		font-size: 16px;
		cursor: pointer;

		&:first-child {
			border-right: 1px solid #eee;
		}
	}

	.cancel-btn {
		color: #666;
		background-color: #fff;
	}

	.confirm-btn {
		color: #fff;
		background-color: #ff4d4f;
	}
}
</style>