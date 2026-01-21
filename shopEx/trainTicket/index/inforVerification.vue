<template>
	<view class="info_page">
		<view class="text_1 flex">
			<text class="color_1 flex">* </text>
			<text class="flex">请按以下程序进行手机双向核验:</text>
		</view>
		<view class="text_1">
			第一步:请您用手机<text class="color_1">{{phone}}</text>发送短信999至<text class="color_1">12306</text>，以便确认您的手机可以联络。
		</view>
		<view class="text_1">
			第二步: <text class="color_1">12306</text> 接到您的短信后将给您的手机回复六位数字短信，请您在十分钟内将六位数字短信填写在下方空白框中，并点击完成注册按钮。现在先请您发送999短信，并稍候我们的回复。
		</view>
		<view class="input_text flex">
			<text>验证码：</text>
			<input type="number" v-model="message_code" maxlength="6" placeholder="输入收到的验证码"
				placeholder-style="color:#999999;">
		</view>
		<view class="login_btn flex" @click="onSumbuit">下一步</view>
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
				formDate: '',
				message_code: '',
				phone:uni.getStorageSync('user_info').phone
			}
		},
		onLoad(option) {
			this.formDate = JSON.parse(option.formDate)
		},
		methods: {
			onSumbuit() {
				if (this.message_code == '') {
					uni.showToast({
						title: '请填写验证码！',
						icon: 'none'
					})
					return false
				}
				uni.showLoading({
					title:'请稍后...'
				})
				this.formDate.message_code = this.message_code
				const that = this
				app.post('/api/train/registerTrainAccount',this.formDate , (res) => {
					uni.hideLoading()
					if (res.code == 200) {
						uni.showToast({
							title: '注册成功！',
							icon: 'none'
						})
						setTimeout(()=>{
							uni.navigateBack(2)
						},1000)
					}else {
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

	.info_page {
		padding: 30rpx;

		.color_1 {
			color: #E61C2C;
		}

		.text_1 {
			font-size: 28rpx;
			margin-bottom: 20rpx;
			// text:nth-child(1){}
		}

		.input_text {
			padding: 0 20rpx;
			width: 100%;
			height: 98rpx;
			border-radius: 12rpx;
			opacity: 1;
			background: #f7f7f7;
			margin-bottom: 20rpx;

			input {
				width: 80%;
			}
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