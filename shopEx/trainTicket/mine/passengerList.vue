<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img">
			</image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				<text class="flex">乘客列表</text>
			</view>
		</view>
		<view class="ticket_info"
			:style="'margin-top:'+(headHeigth+44)+'px;height:calc(100vh - '+(headHeigth+44+bottomGeight)+'px);'">
			<!-- 账号信息 -->
			<view class="account_infor same_box">
				<view class="cont_text">
					根据有关部门要求，乘客必须补齐证件信息、联系方式并完成核验。
				</view>
			</view>
			<!-- 乘客列表 -->
			<view class="same_box pass_list">
				<view class="list_btn flex">
					<view class="btn_left flex" @click="onAddpress('addNew')">
						<image :src="imgUrl + '/upload/train_ticket/icon_15.png'" mode=""></image>
						<text>添加乘客</text>
					</view>
					<view class="btn_right flex" @click="onRefresh">
						<image :src="imgUrl + '/upload/train_ticket/icon_p2.png'" mode=""></image>
						<text>刷新乘客</text>
					</view>
				</view>
				<view class="list_view">
					<view class="list_item flex" v-for="(item,index) in passengerList" :key="index">
						<view class="flex">
							<image :src="imgUrl + '/upload/train_ticket/icon_p1.png'" mode="" class="img_left"  @click="onAddpress('theEdit',item)"></image>
							<view class="item_cen">
								<view class="flex">
									<text class="flex">{{item.name}}</text>
									<text class="flex text_box" v-if="item.is_user_self == true">本人</text>
									<text class="flex text_box" v-if="item.identity_verify_status == 0">未通过</text>
									<text class="flex text_box" v-else-if="item.identity_verify_status == 2">未知</text>
									<text class="flex text_box" v-else-if="item.identity_verify_status == 3">待核验</text>
									<text class="flex text_box" v-else-if="item.identity_verify_status == 4">请报验</text>
									<text class="flex text_box" v-else-if="item.identity_verify_status == 5">预通过</text>
									<!-- 身份核验状态（ 0未通过 1已通过 2未知 3 待核验 4 请报验 5 预通过） -->
									<text class="flex text_box">{{item.passenger_type_name}}</text>
								</view>
								<view class="cen_bottom">
									<text>{{item.card_type_name}}</text>
									<text>{{item.card_no}}</text>
								</view>
							</view>
						</view>
						<view class="img_right flex" @click="onDelete(item)">
							<image :src="imgUrl + '/upload/train_ticket/order/icon_7.png'" mode=""></image>
						</view>
					</view>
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
				headHeigth: 0,
				bottomGeight: 0,
				seatAct: 0,
				passengerList:[]

			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
			// uni.createSelectorQuery().select('.the_btn').boundingClientRect(data => {
			// 	this.bottomGeight = data.height
			// 	console.log(data)
			// }).exec()

		},
		onShow(){
			this.getPassengerlist()
		},
		methods: {
			// 删除 //?s=/ApiTrainTicket/deleteFrequentPassenger
			onDelete(item){
				uni.showLoading({
					title:'请稍后...'
				})
				const that = this
				app.post('/api/train/deleteFrequentPassenger',{
					name:item.name,
					card_type:item.card_type,
					card_no:item.card_no,
				}, (res)=> {
					if(res.code == 200){
						uni.hideLoading()
						uni.showToast({
							title:'操作成功！',
							icon:'none'
						})
						setTimeout(()=>{
							this.getPassengerlist()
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
			// 刷新乘客
			onRefresh(){
				this.getPassengerlist()
			},
			// 获取乘客列表 /ApiTrainTicket/getFrequentPassengers
			getPassengerlist(){
				uni.showLoading({
					title:'加载中...'
				})
				const that = this
				app.get('/api/train/getFrequentPassengers', {}, (res) => {
					if (res.code == 200) {
						this.passengerList = res.data
						console.log('获取数据',res.data);
				
					}else if(res.code == 401){
						uni.navigateTo({
							url: '/shopEx/trainTicket/index/toLogin'
						})
					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						})
						return
					}
					uni.hideLoading()
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			onAddpress(name,item) {
				let id
				if(name == 'addNew'){
					// 新增
					uni.navigateTo({
						url: '/shopEx/trainTicket/index/addpassengers?id=' + 0
					})
				}else if(name == 'theEdit'){
					// 编辑
					uni.navigateTo({
						url: '/shopEx/trainTicket/index/addpassengers?id=' + 1 + '&item=' + JSON.stringify(item)
					})
				}
				
			},
			onSeat(index) {
				this.seatAct = index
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
		.the_btn{
			position: fixed;
			z-index: 2;
			bottom: 0;
			left: 0;
			width: 100%;
			height: 120rpx;
			opacity: 1;
			background: #fbfdff;
			backdrop-filter: blur(0);
			view{
				flex-direction: column;
				justify-content: center;
				color: #ffffff;
				font-size: 30rpx;
				width: 100%;
				height: 90rpx;
				justify-content: center;
				border-radius: 382rpx;
				opacity: 1;
				padding: 16rpx 30rpx;
				background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
				text:nth-child(1){ font-size: 30rpx;}
				text:nth-child(2){ font-size: 24rpx;}
			}
		}
		
		.same_box{
			position: relative;
			z-index: 1;
			width: 100%;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			padding: 30rpx 20rpx 0;
			margin-bottom: 20rpx;
		}
		.ticket_info{
			padding: 30rpx 30rpx;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
			.account_infor{
				.cont_text{
					color: #999999;
					font-size: 24rpx;
					font-weight: 500;
					padding-bottom: 30rpx;
				}
				.info_line1{
					justify-content: space-between;
					margin-bottom:20rpx;
					.line_left{
						
						color: #212121;
						font-size: 30rpx;
						font-weight: bold;
						image{
							width: 36rpx;
							height: 36rpx;
							margin-right: 16rpx;
						}
					}
					.line_right{
						 color: #016ff7;
						 font-size: 24rpx;
					}
				}
			}
			.pass_list{
				.list_btn{
					justify-content: space-between;
					view{
						width: 45%;
						height: 72rpx;
						border-radius: 100rpx;
						opacity: 1;
						background: #edf2ff;
						justify-content: center;
						 color: #016ff7;
						 font-size: 30rpx;
						image{
							width: 32rpx;
							height: 32rpx;
							margin-right: 10rpx;
						}
					}
				}
				.list_view{
					.list_item:nth-last-child(1){
						border-bottom: 0rpx !important;
					}
					.list_item{
						justify-content: space-between;
						padding: 30rpx 0;
						border-bottom: 2rpx solid #F7F7F7;
						.img_left{
							width: 36rpx;
							height: 36rpx;
							margin-right: 30rpx;
						}
						.img_right{
							width: 50rpx;
							height: 50rpx;
							justify-content: center;
							image{
								width: 30rpx;
								height: 30rpx;
							}
						}
						.item_cen{
							.cen_bottom{
								text{
									color: #999999 !important;
									font-weight: 500 !important;
									margin-right: 20rpx;
								}
								font-size: 26rpx;
								margin-top: 20rpx;
							}
							text:nth-child(1){
								color: #212121;
								font-size: 28rpx;
								font-weight: bold;
							}
							.text_box{
								height: 32rpx;
								border-radius: 4rpx;
								opacity: 1;
								border: 1.4rpx solid #eeeeee;
								padding: 4rpx 8rpx;
								justify-content: center;
								 color: #999999;
								 font-size: 22rpx;
								 margin-left: 12rpx;
							}
						}
					}
				}
				
				
				
			}
			
		}
		

	}
</style>