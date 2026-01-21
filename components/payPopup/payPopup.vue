<template>
	<view>
		<view class="popup-mask" v-if="show">
			<view class="popup-container">
				<view class="popup-title">{{ title }}</view>

				<view class="pay-type-list">
					<view class="pay-type-item" v-for="(item, index) in payTypes" :key="index" @click="selectPayType(index)">
						<image class="pay-icon" :src="(preUrl || '') + (item.icon || '')" mode="widthFix"></image>
						<view class="pay-name">
							{{ item.name }}
							<view v-if="showBalance && item.showBalance">
								<text>可用余额</text>
								<text class="available">{{ balance }}</text>
							</view>
						</view>
						<radio class="pay-radio" :checked="internalSelectedIndex === index" color="#ff4d4f"></radio>
					</view>
				</view>

				<view class="popup-buttons">
					<button class="cancel-btn" @click="handleCancel">{{ cancelText }}</button>
					<button class="confirm-btn" @click="handleConfirm">{{ confirmText }}</button>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
import { baseURL } from '@/common/comUrl.js'
  export default {
	props: {
		// 控制显示（支持 :show.sync）
		show: {
			type: Boolean,
			default: false
		},
		// 支付方式数组：[{ name, icon, showBalance }]
		payTypes: {
			type: Array,
			default() {
				return [
					{ name: '微信支付', icon: 'static/pay/wechat.png', pay_type: 1 },
					{ name: '绿色消费券支付', icon: 'static/pay/balance.png', showBalance: true, pay_type: 2 }
				]
			}
		},
		balance: {
			type: [Number, String],
			default: ''
		},
        money:{
            type: [Number, String],
            default: 0
		},
		title: {
			type: String,
			default: '选择支付方式'
		},
		confirmText: {
			type: String,
			default: '确认支付'
		},
		cancelText: {
			type: String,
			default: '取消'
		},
		// 是否显示余额字段（和 payType.showBalance 共同决定）
		showBalance: {
			type: Boolean,
			default: true
		},
		// 初始选中索引
		valueIndex: {
			type: Number,
			default: 0
		},
	},
	data() {
		return {
            preUrl:baseURL,
			internalSelectedIndex: this.valueIndex || 0
		}
	},
	watch: {
		valueIndex(v) {
			this.internalSelectedIndex = v || 0
		},
		show(v) {
			// 打开时确保选中项存在
			if (v && (this.internalSelectedIndex == null || this.internalSelectedIndex < 0)) {
				this.internalSelectedIndex = 0
			}
		}
	},
	methods: {
		selectPayType(index) {
			this.internalSelectedIndex = index
		},
		handleCancel() {
			this.$emit('update:show', false)
			this.$emit('cancel')
		},
		handleConfirm() {
			const item = this.payTypes && this.payTypes[this.internalSelectedIndex]
            if(item.pay_type==2){
                if(Number(this.balance)<this.money){
                    uni.showToast({
                        title: '绿色消费券余额不足',
                        icon: 'none'
                    });
                    return;
                }
            }
			this.$emit('confirm', { index: this.internalSelectedIndex, item })
			this.$emit('update:show', false)
		}
	},
}
</script>

<style lang='scss' scoped>
/* 支付方式弹窗样式 */
	.popup-mask {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background-color: rgba(0, 0, 0, 0.5);
		z-index: 999;
		display: flex;
		align-items: flex-end;
	}

	.popup-container {
		width: 100%;
		background-color: #fff;
		border-top-left-radius: 16px;
		border-top-right-radius: 16px;
		padding: 20px;
		box-sizing: border-box;
	}

	.popup-title {
		font-size: 18px;
		font-weight: 600;
		color: #333;
		text-align: center;
		margin-bottom: 20px;
	}

	.pay-type-list {
		margin-bottom: 30px;

		.available {
			margin-left: 10px;
			color: #E61C2C;
			font-weight: 500;
		}
	}

	.pay-type-item {
		display: flex;
		align-items: center;
		padding: 15px 0;
		border-bottom: 1px solid #f5f5f5;

		&:last-child {
			border-bottom: none;
		}
	}

	.pay-icon {
		width: 40px;
		height: 40px;
		margin-right: 15px;
	}

	.pay-name {
		flex: 1;
		font-size: 16px;
		color: #333;
	}

	.pay-radio {
		width: 24px;
		height: 24px;
	}

	.popup-buttons {
		display: flex;
		gap: 15px;
	}

	.cancel-btn,
	.confirm-btn {
		flex: 1;
		height: 48px;
		line-height: 48px;
		font-size: 16px;
		border-radius: 8px;
		border: none;
	}

	.cancel-btn {
		background-color: #f5f5f5;
		color: #333;
	}

	.confirm-btn {
		background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
		color: #fff;
	}

</style>