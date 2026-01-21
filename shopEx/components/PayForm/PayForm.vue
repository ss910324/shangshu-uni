<template>
	<view class="pay-form-content">
		<view class="title">选择支付方式:</view>
		<view class="item flex aItem-center">
			<image :src="pre_url+'/static/img/withdraw-weixin.png'" mode=""></image>
			<view class="demo flex-1">微信支付</view>
			<uni-icons :type="pay_type === 1 ? 'checkbox-filled' : 'circle'" size="24" :color="pay_type === 1 ? '#FF4C4C' : '#999999'" @click="onSelectPayType(1)"></uni-icons>
		</view>
		<view class="item flex aItem-center">
			<image :src="pre_url+'/static/img/pay-money.png'" mode=""></image>
			<view class="demo flex-1">
				<view class="name">健康金支付</view>
				<view class="det">
					可用余额：
					<text class="price">¥{{ balance }}</text>
				</view>
			</view>
			<uni-icons :type="pay_type === 2 ? 'checkbox-filled' : 'circle'" size="24" :color="pay_type === 2 ? '#FF4C4C' : '#999999'" @click="onSelectPayType(2)"></uni-icons>
		</view>
	</view>
</template>

<script>
	const app = getApp()
	export default {
		name:"PayForm",
		props: {
			pay_type: {
				type: Number,
				default: 1
			},
			balance: {
				type: Number,
				default: 0
			}
		},
		data() {
			return {
				pre_url:app.globalData.pre_url
			}
		},
		methods: {
			onSelectPayType(type) {
				this.$emit('onSelectPayType', type)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.flex-1{
		flex: 1;
	}
	.pay-form-content{
		padding: 10px;
		margin-top: 10px;
		border-radius: 15px;
		background-color: #FFFFFF;
		.title{
			padding-bottom: 10px;
			border-bottom: 1px solid rgba(0, 0, 0, 0.1);
		}
		.item {
			padding: 10px 0;
			image{
				display: block;
				width: 30px;
				height: 30px;
			}
			.demo{
				padding-left: 10px;
				.name{
					font-size: 14px;
					font-weight: bold;
				}
				.det{
					font-size: 13px;
					.price{
						color: #FF4C4C;
					}
				}
			}
		}
	}
</style>