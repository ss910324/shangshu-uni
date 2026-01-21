<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img">
			</image>
			<view class="header_title flex">
				<view class="flex" style="justify-content: center;width: 60rpx;height: 60rpx;">
					<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				</view>
				<text class="flex">我的</text>
			</view>
		</view>
		<view class="ticket_info"
			:style="'margin-top:'+(headHeigth+44)+'px;height:calc(100vh - '+(headHeigth+44)+'px);'">
			
			<!-- 用户信息框 -->
			<!--  -->
			<view class="user_infor_box flex">
				<view class="head_img image flex">
					<image :src="userInfo.headimg" mode=""></image>
				</view>
				<view class="user_name">{{userInfo.nickname}}</view>
			</view>
			<view class="account_cont same_box">
				<view class="flex cont_line_1">
					<view class="flex">
						<image :src="imgUrl + '/upload/train_ticket/mine/icon_1.png'" mode=""></image>
						<text class="flex">{{userInfo.mobile}}</text>
					</view>
					<view class="" @click="accountSwitch">切换账号></view>
				</view>
				<view class="flex cont_line_2">
					<view class="flex" @click="goPage('重置密码')">
						<image :src="imgUrl + '/upload/train_ticket/mine/icon_2.png'" mode=""></image>
						<text>重置密码</text>	
					</view>
					<view class="flex" @click="goPage('车次查询')">
						<image :src="imgUrl + '/upload/train_ticket/mine/icon_3.png'" mode=""></image>
						<text>车次查询</text>	
					</view>
					<view class="flex" @click="goPage('乘客列表')">
						<image :src="imgUrl + '/upload/train_ticket/mine/icon_4.png'" mode=""></image>
						<text>乘客列表</text>	
					</view>
				</view>
				<!--  -->
				
			</view>
			<view class="same_box action_bar">
				<view class="flex bar_item" @click="goPage('火车票订单')">
					<view class="flex bar_item_left">
						<image :src="imgUrl + '/upload/train_ticket/mine/icon_5.png'" mode=""></image>
						<text>火车票订单</text>
					</view>
					<image :src="imgUrl + '/upload/train_ticket/icon_20.png'" mode="" class="bar_item_right"></image>
				</view>
				<view class="flex bar_item" @click="goPage('退改规则')">
					<view class="flex bar_item_left">
						<image :src="imgUrl + '/upload/train_ticket/icon_t_1.png'" mode=""></image>
						<text>退改规则</text>
					</view>
					<image :src="imgUrl + '/upload/train_ticket/icon_20.png'" mode="" class="bar_item_right"></image>
				</view>
				<view class="flex bar_item" @click="goPage('投诉与建议')">
					<view class="flex bar_item_left">
						<image :src="imgUrl + '/upload/train_ticket/mine/icon_6.png'" mode=""></image>
						<text>投诉与建议</text>
					</view>
					<image :src="imgUrl + '/upload/train_ticket/icon_20.png'" mode="" class="bar_item_right"></image>
				</view>
				<!-- <view class="flex bar_item">
					<view class="flex bar_item_left">
						<image :src="imgUrl + '/upload/train_ticket/mine/icon_7.png'" mode=""></image>
						<text>在线客服</text>
					</view>
					<image :src="imgUrl + '/upload/train_ticket/icon_20.png'" mode="" class="bar_item_right"></image>
				</view> -->
				<view class="flex bar_item" @tap="toPhone()">
					<view class="flex bar_item_left">
						<image :src="imgUrl + '/upload/train_ticket/mine/icon_8.png'" mode=""></image>
						<text>在线客服</text>
					</view>
					<image :src="imgUrl + '/upload/train_ticket/icon_20.png'" mode="" class="bar_item_right"></image>
				</view>
				<!-- <view class="flex bar_item">
					<view class="flex bar_item_left">
						<image :src="imgUrl + '/upload/train_ticket/mine/icon_9.png'" mode=""></image>
						<text>退出登录</text>
					</view>
					<image :src="imgUrl + '/upload/train_ticket/icon_20.png'" mode="" class="bar_item_right"></image>
				</view> -->
			</view>
			
			
			
			
		</view>
		
		
		
		
		
		<!-- 提示框 -->
		<view class="prompt_box flex" v-if="tostShow == true">
			<view class="center_box flex">
				<view class="flex">电话客服</view>
				<view class="flex">客服：17698445515</view>
				<view class="flex">
					<text class="flex color2" @click="onTostclick(0)">取消</text>
					<text class="flex color3" @click="toPhone('17698445515')">拨打</text>
				</view>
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
				userInfo:'',
				tostShow:false,
				serviceUrl:'https://work.weixin.qq.com/kfid/kfc9d8371ebe8f112f8',
				corpId:''
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
			// uni.createSelectorQuery().select('.page_btn').boundingClientRect(data => {
			// 	this.bottomGeight = data.height
			// 	console.log(data)
			// }).exec()

		},
		onShow() {
			this.getPersinfo()
		},
		methods: {
			// 联系客服
			toPhone(){
				
				
				// #ifdef MP-WEIXIN
			    wx.openCustomerServiceChat({
			      extInfo: {
			        url: app.globalData.initdata.kfurl // 客服链接（需替换）
			      },
			      corpId: app.globalData.initdata.corpid, // 此处企业ID必须固定不变
			      success(res) {
			        console.log('客服调用成功', res);
			      },
			      fail(err) {
			        console.error('客服调用失败', err); // 企业ID不一致会触发此错误
			      }
			    });
			    // #endif
			},
			// 点击切换账号
			accountSwitch(){
				uni.navigateTo({
					url: '/shopEx/trainTicket/index/toLogin'
				})
			},
			// 获取个人信息/?s=/ApiTrainTicket/getCustomerInfo&aid=1
			getPersinfo(){
				const that = this
				app.get('/api/train/getCustomerInfo', {}, (res)=> {
					console.log(res);
					this.userInfo = res.data
				}, function(err) {
					console.error('获取配置失败', err)
				})
				// app.get('ApiIndex/linked', {}, function(data) {
				// 	console.log('获取数据++++++++++++++++++++',);
				// 	console.log('获取数据++++++++++++++++++++',);
				// 	this.corpId = data._initdata.corpid
				// });
			},
			goPage(name){
					console.log('000000000');
				if(name == '重置密码'){
					uni.navigateTo({
						url: '/shopEx/trainTicket/mine/resetPassword'
					})
				}else if(name == '车次查询'){
					uni.navigateTo({
						url: '/shopEx/trainTicket/index/index'
					})
				}else if(name == '乘客列表'){
					if(this.userInfo.is_login == 1){
						uni.navigateTo({
							url: '/shopEx/trainTicket/mine/passengerList'
						})
					}else{
						uni.navigateTo({
							url: '/shopEx/trainTicket/index/toLogin'
						})
					}
					
				}else if(name == '投诉与建议'){
					uni.navigateTo({
						url: '/shopEx/trainTicket/mine/compSugge'
					})
				}else if(name =='火车票订单'){
					uni.navigateTo({
						url: '/shopEx/trainTicket/order/orderList'
					})
					// this.tostShow = true
				}else if(name == '电话客服'){
					console.log('000000000');
					this.tostShow = true
				}else if(name == '退改规则'){
					let redirectUrl = 'https://mobile.12306.cn/otsmobile/h5/otsbussiness/info/orderWarmTips.html'
					uni.navigateTo({
						url: '/Meituan/index/webView?redirectUrl='+encodeURIComponent(JSON.stringify(redirectUrl))
					})
				}
			},
			// 点击改签
			onChangeticket(){
				uni.navigateTo({
					url: '/shopEx/trainTicket/order/Changeselectrain'
				})
			},
			onTostclick(index){
				if(index == 1){
					
				}else{
					this.tostShow = false
				}
			},
			onAddpress() {
				uni.navigateTo({
					url: '/shopEx/trainTicket/index/addpassengers'
				})
			},
			onBack() {
				uni.navigateBack()
			},
		}
	}
</script>

<style lang="scss" scoped>
	.flex {
		display: flex;
		align-items: center;
	}
	.color1{color: #333333;}
	.color2{color: #999999;}
	.color3{color: #FF8812;}
	.to_login {
		.info_header {
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			color: #fff;

			.header_title {
				position: relative;
				z-index: 1;
				font-size: 36rpx;
				padding: 24rpx 20rpx;

				image {
					width: 40rpx;
					height: 40rpx;
				}

				text {
					margin: auto;
				}
			}

			.top_img {
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				z-index: 0;
			}
		}
		.same_box{
			position: relative;
			z-index: 1;
			width: 100%;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			padding: 30rpx;
			margin-bottom: 20rpx;
		}
		.ticket_info{
			padding: 0 30rpx;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
			position: relative;
			z-index: 1;
			
			.user_infor_box{
				margin-top: 30rpx;
				margin-bottom: 30rpx;
				.head_img{
					width: 92rpx;
					height: 92rpx;
					border-radius: 50%;
					border: 4rpx solid #ffffff;
					margin-right: 20rpx;
					justify-content: center;
					
					image{
						width: 88rpx;
						border-radius: 50%;
						height: 88rpx;
					}
				}
				.user_name{
					// font-weight: bold;
					font-size: 36rpx;
					color: #ffffff;
				}
			}
			.account_cont{
				.cont_line_1{
					justify-content: space-between;
					border-bottom: 2rpx solid #F7F7F7;
					padding-bottom: 30rpx;
					view:nth-child(1){font-size: 36rpx; color: #212121;}
					view:nth-child(2){font-size: 26rpx; color: #016ff7;}
					image{
						width: 72rpx;
						height: 72rpx;
						margin-right: 16rpx;
					}
				}
				.cont_line_2{
					justify-content: space-between;
					padding-top: 30rpx;
					view{
						flex-direction: column;
						justify-content: center;
						image{
							width: 48rpx;
							height: 48rpx;
							margin-bottom: 20rpx;
						}
						font-size: 26rpx;
						color: #212121;
					}
				}
			}
			.action_bar{
				.bar_item:nth-last-child(1){border-bottom: 0rpx !important;padding-bottom: 0 !important;}
				.bar_item:nth-child(1){padding-top: 0 !important;}
				.bar_item{
					justify-content: space-between;
					border-bottom: 2rpx solid #F7F7F7;
					padding: 30rpx 0;
					.bar_item_left{
						image{
							width: 48rpx;
							height: 48rpx;
							margin-right: 20rpx;
						}
						font-size: 26rpx;
						color: #212121;
					}
					.bar_item_right{
						width: 16rpx;
						height: 26rpx;
					}
				}
			}
			
			
			
		}
		.prompt_box{
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			z-index: 2;
			background-color: rgba(0, 0, 0, 0.5);
			justify-content: center;
			padding: 0 68rpx;
			.center_box{
				width: 100%;
				opacity: 1;
				background: rgb(255, 255, 255);
				flex-direction: column;
				border-radius: 16rpx;
				view:nth-child(1){
					width: 100%;
					color: #212121;
					font-size: 32rpx;
					font-weight: bold;
					padding: 32rpx 0 22rpx 0;
					justify-content: center;
				}
				view:nth-child(2){
					width: 100%;
					color: #666666;
					font-size: 28rpx;
					padding: 0 44rpx;
					margin-bottom: 30rpx;
					justify-content: center;
				}
				view:nth-child(3){
					width: 100%;
					border-top: 2rpx solid #F2F2F2;
					text:nth-child(1){
						border-right: 2rpx solid #F2F2F2;
					}
					text{
						width: 50%;
						height: 100rpx;
						justify-content: center;
					}
				}
			}
		}

	}
</style>