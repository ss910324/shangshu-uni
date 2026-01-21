<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img"></image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				<text class="flex">重置密码</text>
			</view>
		</view>
		<view class="login_form" :style="'margin-top:'+(headHeigth+44)+'px;'">
			<view class="form_box">
				
				<view class="form_view flex">
					<text class="flex">原密码</text>
					<input type="text" v-model="old_train_password" placeholder="请输入原密码"  placeholder-style="color:#999999;" />
				</view>
				<view class="form_view flex">
					<text class="flex">新密码</text>
					<input type="text" v-model="new_train_password"  placeholder="请输入新密码" placeholder-style="color:#999999;" />
				</view>
				<view class="form_view flex" style="border:0rpx !important;">
					<text class="flex">确认密码</text>
					<input type="text" v-model="confirm_train_password"  placeholder="请再次输入密码" placeholder-style="color:#999999;" />
				</view>
				<view class="form_view flex" style="border:0rpx !important;">
					<text class="flex">短信验证码</text>
					<input type="text" v-model="verification_code"  placeholder="输入短信验证码"  placeholder-style="color:#999999;" />
					<view class="vs_code flex" @click="getVscode" :disabled="counting">{{ counting ? `${count}秒` : '获取验证码' }}</view>
				</view>
			</view>
			
			<view class="totail_txt">
				密码需至少6位字母、数字或符号且只能包含字母，数字，下划线中的两种或两种以上
			</view>
			<view class="login_btn flex" @click="onSumbuit">提交</view>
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
				count: 60, // 倒计时时长，单位为秒
				counting: false, // 是否正在倒计时
				imgUrl: baseURL,
				headHeigth:'',
				old_train_password:'',
				new_train_password:'',
				confirm_train_password:'',
				verification_code:'',
				
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
		},
		methods: {
			// 获取验证码
			getVscode(){
				let regPass = /^(?!^[a-zA-Z]+$)(?!^\d+$)(?!^_+$)[a-zA-Z0-9_]{6,}$/
				
				if(this.old_train_password == ''){
					uni.showToast({
						title:'请输入原密码！',
						icon:'none'
					})
					return false
				}
				if(this.new_train_password == ''){
					uni.showToast({
						title:'请输入新密码！',
						icon:'none'
					})
					return false
				}
				if(this.confirm_train_password == ''){
					uni.showToast({
						title:'请再次输入密码！',
						icon:'none'
					})
					return false
				}
				if(regPass.test(this.new_train_password) == false){
					uni.showToast({
						title:'密码格式不正确！',
						icon:'none'
					})
					return false
				}
				if(this.new_train_password != this.confirm_train_password){
					uni.showToast({
						title:'两次密码输入不一致！',
						icon:'none'
					})
					return false
				}
				
				this.counting = true;
				const timer = setInterval(() => {
					this.count--;
					if (this.count <= 0) {
						clearInterval(timer);
						this.counting = false;
						this.count = 60; // 重置倒计时时长
					}
				}, 1000);
				uni.showLoading({
					title:'请稍后...'
				})
				this.getCaptcha()
				
				
			},
			getCaptcha(){
				// //ApiTrainTicket/getVerificationCodeForResetPassword
				const that = this
				app.post('/api/train/getVerificationCodeForResetPassword', {
					old_train_password:this.old_train_password,
					new_train_password:this.new_train_password,
					confirm_train_password:this.confirm_train_password,
				}, (res)=> {
					if(res.code == 200){
						uni.hideLoading()
						console.log(res);
						
					}else if(res.code == 401){
						uni.navigateTo({
							url: '/shopEx/trainTicket/index/toLogin'
						})
					}else{
						uni.showToast({
							title:res.message,
							icon:'none'
						})
						return
					}
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			onBack(){
				console.log('00000000');
				uni.navigateBack()
			},
			goPage(index){
				if(index == 0){
					uni.navigateTo({
						url:'/shopEx/trainTicket/index/retpassword'
					})
				}
			},
			onSumbuit(){
				if(this.verification_code == ''){
					uni.showToast({
						title:'请输入验证码！',
						icon:'none'
					})
					return false
				}
				uni.showLoading({
					title:'请稍后...'
				})
				// /ApiTrainTicket/submitVerificationCodeForResetPassword
				const that = this
				app.post('/api/train/submitVerificationCodeForResetPassword', {
					old_train_password:this.old_train_password,
					new_train_password:this.new_train_password,
					confirm_train_password:this.confirm_train_password,
					verification_code:this.verification_code
				}, (res)=> {
					if(res.code == 200){
						uni.hideLoading()
						uni.showToast({
							title:'修改成功！',
							icon:'none'
						})
						setTimeout(()=>{
							uni.navigateBack()
						},1000)
						
					}else{
						uni.showToast({
							title:res.message,
							icon:'none'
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

<style lang="scss" scoped>
	.flex{
		display: flex;
		align-items: center;
	}
	.to_login{
		.info_header{
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			color: #fff;
			.header_title{
				position: relative;
				z-index: 1;
				font-size: 36rpx;
				padding: 24rpx 20rpx;
				image{
					width: 40rpx;
					height: 40rpx;
				}
				text{
					margin: auto;
				}
			}
			.top_img{
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				z-index: 0;
			}
		}
		.login_form{
			padding: 0 30rpx;
			position: relative;
			z-index: 1;
			.form_box{
				width: 100%;
				// height: 756rpx;
				border-radius: 16rpx;
				opacity: 1;
				background: #ffffff;
				padding: 42rpx 20rpx 0;
				margin-bottom: 30rpx;
				.form_title{
					 color: #212121;
					 font-size: 32rpx;
					 font-weight: bold;
				}
				.form_view{
					padding: 40rpx 0;
					border-bottom: 2rpx solid #F7F7F7;
					position: relative;
					image{
						width: 16rpx;
						height: 26rpx;
						position: absolute;
						right: 0;
					}
					text{
						color: #212121;
						font-size: 30rpx;
						font-weight: 500;
						width: 25%;
						margin-right: 60rpx;
					}
					input{
						width: 58%;
						font-size: 30rpx;
					}
					.vs_code{
						width: 152rpx;
						height: 52rpx;
						border-radius: 8rpx;
						opacity: 1;
						background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
						justify-content: center;
						color: #ffffff;
						font-size: 24rpx;
						position: absolute;
						right: 0;
						z-index: 3;
					}
				}
			}
			.totail_txt{
				color: #e61c2c;
				font-size: 22rpx;
				margin-bottom: 30rpx;
			}
			.login_btn{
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
			.agree_btn{
				width: 100%;
				height: 90rpx;
				border-radius: 188rpx;
				opacity: 1;
				border: 2rpx solid #016ef7;
				color: #016FF7;
				font-size: 30rpx;
				font-weight: bold;
				justify-content: center;
			}
			.agree_ment{
				justify-content: space-between;
				margin-bottom: 42rpx;
				.box_left{
					image{
						width: 28rpx;
						height: 28rpx;
						margin-right: 8rpx;
					}
					text{
						color: #999999;
						font-size: 26rpx;
					}
					.are{color: #016FF7 !important;}
				}
				.box_right{
					color: #016ff7;
					font-size: 26rpx;
				}
			}
			
		}
		
	}

</style>
