<template>
	<view class="comp_sugge">
		<view class="txt_view flex">
			<text class="color1">问题和意见</text>
			<text class="color2">*</text>
		</view>
		<view class="same_box text_area">
			<textarea name="" id="" cols="30" rows="10" v-model="content" placeholder="请填写你的建议，感谢你的支持~"
				placeholder-style="color: #999999;"></textarea>
		</view>
		<view class="txt_view flex">
			<text class="color1">联系方式</text>
		</view>
		<view class="same_box text_area">
			<input type="number" v-model="mobile" placeholder="请输入您的联系方式" placeholder-style="color: #999999;" />
		</view>

		<view class="login_btn flex" @click="onSumbuit">提交</view>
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
				content: '',
				mobile: '',
			}
		},
		methods: {
			onSumbuit() {
				if (this.content == '') {
					uni.showToast({
						title: '请输入内容！',
						icon: 'none'
					})
					return false
				}
				let regPho = /^1[3-9]\d{9}$/
				if(this.mobile != ''){
					if(regPho.test(this.mobile) == false){
						uni.showToast({
							title:'手机号码格式不正确！',
							icon:'none'
						})
						return false
					}
				}
				uni.showLoading({
					title: '请稍后...'
				})
				// /ApiTrainTicket/saveComplaintsSuggestions
				const that = this
				app.post('/api/train/saveComplaintsSuggestions', {
					content:'',
					mobile:'',
				}, (res) => {
					if (res.code == 200) {
						uni.hideLoading()
						uni.showToast({
							title: '提交成功！',
							icon: 'none'
						})
						setTimeout(() => {
							uni.navigateBack()
						}, 1000)

					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						})
						return
					}
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
		}
	}
</script>
<style>
	page {
		background-color: #fff !important;
	}
</style>
<style lang="scss" scoped>
	.flex {
		display: flex;
		align-items: center;
	}

	.color1 {
		color: #212121;
	}

	.color2 {
		color: #FB243D;
	}

	.color3 {
		color: #FF8812;
	}

	.comp_sugge {
		padding: 30rpx;

		.same_box {
			z-index: 1;
			width: 100%;
			border-radius: 16rpx;
			opacity: 1;
			background: #f7f7f7;
			padding: 20rpx;
		}

		.txt_view {
			margin-bottom: 20rpx;
			font-size: 30rpx;
		}

		.text_area {
			margin-bottom: 40rpx;
		}

		.login_btn {
			width: 100%;
			height: 90rpx;
			border-radius: 188rpx;
			opacity: 1;
			background: linear-gradient(90deg, #028ff9 0%, #016ef7 100%);
			margin-bottom: 20rpx;
			color: #ffffff;
			font-size: 30rpx;
			font-weight: bold;
			justify-content: center;
		}
	}
</style>