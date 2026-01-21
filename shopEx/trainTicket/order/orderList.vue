<template>
	<view class="train_ticket">
		<view class="switch_tab flex">
			<view class="tab_item flex" v-for="(item,index) in switchList" :key="index" :class="act == index?'act_tab':''" @click="onSwitchtab(index)">{{item}}</view>
		</view>
		<!-- 订单列表 -->
		 <scroll-view  :style="'margin-top:'+headHeigth+'px;height:calc(100vh - '+(headHeigth+bottomHeight)+'px);'" scroll-y="true" class="scroll-Y" @scrolltolower="onReachScollBottom">
		        
				<view class="order_list">
					<view class="list_null flex" v-if="!orderList[0].order_no">
						<image :src="imgUrl + '/upload/train_ticket/img_null.png'" mode="widthFix"></image>
						<text>暂无数据</text>
					</view>
					
					
					<view class="order_list_item" v-else v-for="(item,index) in orderList" :key="index" @click="goDetail(item)">
						<view class="item_line1 flex">
							<view class="line1_left flex">
								<image :src="imgUrl + '/upload/train_ticket/order/icon_6.png'" mode=""></image>
								<text class="flex text_1">{{item.train_code}}</text>
								<text class="flex">{{item.from_station}} —— {{item.to_station}}</text>
							</view>
							<view class="line1_right">
								<!-- <image :src="imgUrl + '/upload/train_ticket/order/icon_7.png'" mode=""></image> -->
							</view>
						</view>
						<view class="order_info">
							<view class="flex info_box info_line1">
								<text>订单号：{{item.order_no}}</text>
								<text class="color1" v-if="order_status == 5">已取消</text>
								<text class="color2" v-else>{{item.order_status_name}}</text>
							</view>
							
							<view class="flex info_box info_line2">
								<text class="flex">{{item.from_date_time}}</text>
								<!-- <text class="flex">06:17</text> -->
							</view>
							<view class="flex info_box" v-if="item.passenger_names">
								<text class="flex">总张数：{{item.passenger_names.length}}张</text>
								<text class="flex" v-for="(ite,idx) in item.passenger_names" :key="idx">{{ite}}</text>
								<!-- <text class="flex">李四</text> -->
							</view>
							<!--  -->
							<view class="item_btn flex" v-if="item.order_status == 2">
								<text class="flex btn_txt_1" @click.stop="onDelete(item)">取消订单</text>
								<text class="flex btn_txt_2" @click.stop="goDetail(item)">去支付</text>
							</view>
							
						</view>
					</view>
					
					
					
					
					<!-- <view class="flex load_txt">{{ loadStatus == 'loading' ? '加载中... ' : 
				 loadStatus == 'noMore' ? '没有更多数据' : '' }}</view> -->
					
				</view>	  
					  
					  
					  
					  
		 </scroll-view>

		
		
		
		<!-- 底部导航 -->
		<view class="bottom_nav flex">
			<view class="flex" @click="goPage('首页')">
				<image :src="imgUrl + '/upload/train_ticket/tab_1.png'" mode=""></image>
				<text>首页</text>
			</view>
			<view class="flex">
				<image :src="imgUrl + '/upload/train_ticket/tab_act_2.png'" mode=""></image>
				<text style="color: #016FF7;">订单</text>
			</view>
			<view class="flex" @click="goPage('我的')">
				<image :src="imgUrl + '/upload/train_ticket/tab_3.png'" mode=""></image>
				<text>我的</text>
			</view>
		</view>
	</view>
</template>

<script>
	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	import { showConfirm } from '@/utils/common.js'
	export default {
		data() {
			return {
				imgUrl: baseURL,
				actRadio:false,
				switchList:['全部','占位中','待支付','已出票','已取消'],
				act:0,
				
				headHeigth:'',
				bottomHeight:'',
				theHeight:'',
				limit:10,
				page:1,
				total:0,
				orderList:[],
				loadStatus: 'more', // loading | noMore‌
				last_page:0
			}
		},

		onReady() {
			let systemInfo = uni.getWindowInfo();
			let statusBarHeight = systemInfo.statusBarHeight;
			console.log('状态栏的高度是：' + statusBarHeight + 'px');
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.switch_tab').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
			uni.createSelectorQuery().select('.bottom_nav').boundingClientRect(data => {
				this.bottomHeight = data.height
			}).exec()
			// this.theHeight = parseInt(this.headHeigth) + parseInt(this.bottomHeight)
			// console.log('000000000',this.theHeight)
		},
		onShow() {
			this.orderList = []
			this.limit = 10
			this.act = 0
			this.page = 1
			this.$nextTick(()=>{
				this.getOrderList()
			})
			
		},
		methods: {
			onReachScollBottom(){
				this.page++
				// if (this.loadStatus !== 'more') return
				if(this.page > this.last_page){
					this.loadStatus  = 'noMore'
				}else{
					
					this.getOrderList()
				}
				
			},
			// 取消订单
			onDelete(item){
				// //api/train/cancelOrder
				const that = this
				app.post('/api/train/cancelOrder',{
					order_no:item.order_no
				}, (res)=> {
					if(res.code == 200){
						uni.showToast({
							title:'取消成功！',
							icon:'none'
						})
						this.orderList = []
						this.limit = 10
						this.page = 1
						this.getOrderList()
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
			// 查询订单列表 /?s=/ApiTrainTicket/orderList&aid=1&platform=wx&session_id=d5cf2ae30d857e3db2f64be7c8003ee0&pid=0&needinit=1&scene=1001&limit=10&page=1&order_status=1
			getOrderList(){
				uni.showLoading({
					title:'加载中...'
				})
				// if(this.page == this.last_page){
				// 	return
				// }
				this.loadStatus = 'loading'
				console.log(this.page);
				// order_status 全部=空、2=占位中、0待支付、8已出票、-1已退票
				let order_status 
				if(this.act == 0){
					order_status = ''
				}else if(this.act == 1){
					order_status = 2
				}else if(this.act == 2){
					order_status = 0
				}else if(this.act == 3){
					order_status = 8
				}else if(this.act == 4){
					order_status = -1
				}
				const that = this
				app.get('/api/train/orderList',{
					limit:this.limit,
					page:this.page,
					order_status:order_status
				}, (res)=> {
					console.log('获取订单列表',res.code);
					if(res.code == 200){
						this.total = res.data.meta.total
						// meta:
						// current_page: 1
						// last_page: 1
						// per_page: 10
						// total: 0
						this.last_page = res.data.meta.last_page
						console.log('获取订单列表',res.data.list);
						this.orderList = [...this.orderList, ...res.data.list]
						console.log('获取订单列表',this.orderList);
					}else if(res.code == 4001){
						
						uni.hideLoading()
						showConfirm('登录状态已过期，请重新登录?').then(res => {
						  if (res.confirm) {
						    uni.navigateTo({ url: '/shopEx/trainTicket/index/toLogin' })
						  }
						})
						return
					}else{
						uni.showToast({
							title:res.message,
							icon:'none'
						})
						return
					}
					uni.hideLoading()
				}, function(err) {
					uni.hideLoading()
					console.error('获取配置失败', err)
				})
			},
			// 点击订单详情
			goDetail(item){
				uni.navigateTo({
					url: '/shopEx/trainTicket/order/orderDetails?orderDetail=' + JSON.stringify(item)
				})
			},
			// 导航栏切换
			onSwitchtab(index){
				
				this.orderList = []
				this.act = index
				this.limit = 10
				this.page = 1
				this.getOrderList()
			},
			goPage(name){
				if(name == '首页'){
					uni.navigateTo({
						url: '/shopEx/trainTicket/index/index'
					})
				}else if(name == '我的'){
					uni.navigateTo({
						url: '/shopEx/trainTicket/mine/mine'
					})
				}
			},
			onRadio(){
				this.actRadio = !this.actRadio
			},
			maskClick(e){
				console.log('maskClick事件:', e);
			},
			onQuery(){
				uni.navigateTo({
					url:'/shopEx/trainTicket/index/searchtrainTickets'
				})
			},
		}
	}
</script>



<style>
	page{
		height: auto;
	}
	</style>
<style lang="scss" scoped>
	view{
		box-sizing: border-box;
	}
	.flex{
		display: flex;
		align-items: center;
	}
	.color1{color: #FF8812 !important;}
	.color2{color: #999999 !important;}
	.train_ticket{
		.top_img{
			width: 100%;
			height: 360rpx;
		}
		
	}
	.load_txt{
		color: #999999;
		width:100%;
		justify-content: center;
		font-size: 28rpx;
	}
	.switch_tab{
		width: 100%;
		position: fixed;top: 0;
		justify-content: space-between;
		background-color: #fff;
		.tab_item{
			width: 20%;
			height: 84rpx;
			justify-content: center;
			position: relative;
			color: #212121;
			font-size: 30rpx;
		}
		.act_tab{
			 font-weight: bold;
		}
		.act_tab:after {
			content: '';
			position: absolute;
			right: 0;
			left: 0;
			bottom: 0;
			margin: 0 auto;
			width: 36rpx;
			height: 6rpx;
			border-radius: 128rpx;
			opacity: 1;
			background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);

		}
	}
	
	.order_list{
		padding: 20rpx 30rpx;
		overflow: hidden;
		overflow-y: scroll;
		-webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
		.list_null{
			flex-direction: column;
			justify-content: center;
			image{
				width: 100%;
			}
			text{
				color: #b7bec7;
				font-size: 30rpx;
			}
		}
		.order_list_item{
			width: 100%;
			margin-bottom: 20rpx;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			.item_line1{
				justify-content: space-between;
				width: 100;
				height: 76rpx;
				border-radius: 16rpx 16rpx 0 0;
				opacity: 1;
				background: linear-gradient(90deg, #deedff 0%, #f9fcff 98%);
				padding: 0 20rpx;
				.line1_left{
					color: #212121;
					font-size: 28rpx;
					image{
						width: 36rpx;
						height: 36rpx;
					}
					.text_1{
						padding: 0 20rpx;
					}
				}
				.line1_right{
					image{
						width: 36rpx;
						height: 36rpx;
					}
				}
			}
			.item_btn{
				width: 100%;
				justify-content: flex-end;
				text{
					width: 20%;
					height: 58rpx;
					border-radius: 122rpx;
					opacity: 1;
					justify-content: center;
					font-size: 26rpx;
				}
				.btn_txt_1{
					color: #999999;
					background: #f7f7f7;
					margin-right: 20rpx;
				}
				.btn_txt_2{
					color: #fff;
					background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
				}
			}
			
			.order_info{
				justify-content: space-between;
				padding: 30rpx 20rpx;
				.info_box{
					color: #212121;
					font-size: 26rpx;
					text{
						margin-right: 20rpx;
					}
				}
				.info_line2{
					padding: 30rpx 0;
				}
				.info_line1{
					width: 100%;
					justify-content: space-between;
				}
			}
			
		}
	}
	
	
	
	
	.bottom_nav{
		width: 100%;
		min-height: 100rpx;
		opacity: 1;
		background: #ffffff;
		padding: 10rpx 64rpx;
		justify-content: space-between;
		position: fixed;
		bottom:0;
		left: 0;
		padding-bottom: constant(safe-area-inset-bottom);  /* 兼容 iOS < 11.2 */
			   
		padding-bottom: env(safe-area-inset-bottom);  /* 兼容 iOS >= 11.2 */
		view{
			flex-direction: column;
			justify-content: center;
		}
		image{
			width: 48rpx;
			height: 48rpx;
			opacity: 1;
			margin-bottom: 5rpx;
		}
		text{
			color: #999999;
			font-size: 24rpx;
			font-weight: 500;
		}
	}
	
	
</style>
