<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img"></image>
			<view class="header_title flex">
				<view class="flex" style="justify-content: center;width: 60rpx;height: 60rpx;" @click="onBack">
					<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode=""></image>
				</view>
				<text class="flex">登录12306</text>
			</view>
		</view>
		<view class="login_form" :style="'margin-top:'+(headHeigth+44)+'px;'">
			<view class="form_box">
				<view class="form_title">请登录12306账号</view>
				<view class="form_view flex">
					<text class="flex">账号</text>
					<input type="text" v-model="train_account" placeholder="用户名/手机/邮箱" placeholder-style="color:#999999;" />
					<!--  -->
				</view>
				<view class="form_view flex">
					<text class="flex">密码</text>
					<input :password="pwdFlag" v-model="train_password" placeholder="请输入12306密码"  placeholder-style="color:#999999;" />
					<!-- <text class="pos_box">密码需至少6位字母、数字或符号且只能包含字母，数字，下划线中的两种或两种以上!</text> -->
					<view class="flex" style="justify-content: center;width: 60rpx;height: 60rpx;position: absolute;right: 0;" @click="onControl">
						<image v-if="pwdFlag == false" :src="imgUrl + '/upload/train_ticket/icon_c.png'" mode=""></image>
						<image v-if="pwdFlag == true" :src="imgUrl + '/upload/train_ticket/icon_o.png'" mode=""></image>
					</view>
					
				</view>
				<view class="form_view flex" style="border:0rpx !important;">
					<text class="flex">证件号</text>
					<input type="text" v-model="last_digits" placeholder="登录账号绑定的证件号后4位" maxlength="4"  placeholder-style="color:#999999;" />
				</view>
				
				<view class="totail_txt">
					密码需至少6位字母、数字或符号且只能包含字母，数字，下划线中的两种或两种以上
				</view>
				
				<view class="agree_ment flex">
					<view class="box_left flex">
						<view class="flex" style="justify-content: center;width: 60rpx;height: 60rpx;" @click="onAgree">
							<image v-if="is_choose == false" :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode=""></image>
							<image v-else :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""></image>
						</view>
						
						<text class="flex">登录</text>
						<text class="are flex" @click="goPage(3)">《火车票12306会员授权协议》</text>
					</view>
					<view class="box_right" @click="goPage(0)">找回密码</view>
				</view>
				<view class="login_btn flex" @click="goPage(1)">登录12306</view>
				<view class="agree_btn flex" @click="goPage(2)">没有账号？急速注册</view>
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
				headHeigth:'',
				pwdFlag: true,
				train_account:'',
				train_password:'',
				last_digits:'',
				is_choose:false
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
			onAgree(){
				this.is_choose = !this.is_choose
			},
			// 返回
			onBack(){
				uni.navigateBack()
			},
			// 点击登录
			onLogin(){
				// train_account
				// train_password
				// last_digits
				console.log('进入');
				if(this.train_account == ''){
					uni.showToast({
						title:'请输入账号！',
						icon:'none'
					})
					return false
				}
				if(this.train_password == ''){
					uni.showToast({
						title:'请输入密码！',
						icon:'none'
					})
					return false
				}
				let reg = /^(?!^[a-zA-Z]+$)(?!^\d+$)(?!^_+$)[a-zA-Z0-9_]{6,}$/
				if(reg.test(this.train_password) == false){
					uni.showToast({
						title:'密码格式不正确！',
						icon:'none'
					})
					return false
				}
				if(this.is_choose == false){
					uni.showToast({
						title:'请仔细阅读授权协议并勾选！',
						icon:'none'
					})
					return false
				}
				uni.showLoading({
					title:'请稍后...'
				})
				const that = this
				app.get('/api/train/validateTrainAccount', {
					train_account:this.train_account,
					train_password:this.train_password,
					last_digits:this.last_digits,
				}, (res)=> {
					if(res.code == 200){
						uni.hideLoading()
						if(res.data.isPass == true){
							uni.showToast({
								title:'登陆成功！',
								icon:'none'
							})
							setTimeout(()=>{
								uni.navigateBack()
							},1000)
							return
						}else{
							uni.showToast({
								title:res.data.errormessage,
								icon:'none'
							})
							return
						}
						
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
			// 控制密码显隐
			onControl(){
				console.log(this.pwdFlag);
				this.pwdFlag = !this.pwdFlag
			},
			goPage(index){
				if(index == 0){
					uni.navigateTo({
						url:'/shopEx/trainTicket/index/retpassword'
					})
				}else if(index == 1){
					this.onLogin()
				}else if(index == 2){
					uni.navigateTo({
						url:'/shopEx/trainTicket/index/gotoregister'
					})
				}else if(index == 3){
					uni.navigateTo({
						url:'/shopEx/trainTicket/ProtocolAuthorization'
					})
				}
			}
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
				padding: 42rpx 20rpx;
				.form_title{
					 color: #212121;
					 font-size: 32rpx;
					 font-weight: bold;
				}
				.form_view{
					padding: 42rpx 0;
					border-bottom: 2rpx solid #F7F7F7;
					position: relative;
					.pos_box{
						position: absolute;
						bottom: 0;
						font-size: 22rpx;
						color: #999999;
					}
					image{
						width: 30rpx;
						height: 30rpx;
						
					}
					text{
						color: #212121;
						font-size: 30rpx;
						font-weight: 500;
						width: 15%;
						margin-right: 80rpx;
					}
					input{
						width: 58%;
						font-size: 30rpx;
					}
				}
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
			.totail_txt{
				 color: #e61c2c;
				 font-size: 22rpx;
				 margin-bottom: 30rpx;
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
