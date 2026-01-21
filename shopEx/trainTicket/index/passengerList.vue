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
				<view class="info_line1 flex">
					<view class="line_left flex">
						<image :src="imgUrl + '/upload/train_ticket/tab_act_1.png'" mode=""></image>
						<text>{{userInfo.mobile}}</text>
					</view>
					<view class="line_right" @click="accountSwitch">切换账号></view>
				</view>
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
						<image v-if="item.check == true" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode="" class="img_right" @click="onChoosepeople(item,index)"></image>
						<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode="" class="img_right" @click="onChoosepeople(item,index)"></image>
					</view>
				</view>
			</view>
			
			
			
		</view>
		<!-- 提示框 -->
		<view class="prompt_box flex" v-if="tostShow == true">
			<view class="center_box flex">
				<view class="flex">温馨提示</view>
				<view class="flex">未核验通过的乘车人无法购票，请核对身份信息，或持有效身份证件原件到车站售票窗口办理身份信息核验。通过核验后，即可正常购票</view>
				<view class="flex">
					<text class="flex color2" @click="onTostclick(0)">取消</text>
					<text class="flex color3" @click="onTostclick(1)">确定</text>
				</view>
			</view>
		</view>
		<view class="the_btn flex">
			<view class="flex" @click="onConfirm">
				<text class="flex">确认</text>
				<text class="flex">（{{checkList.length}}/{{passengerList.length}}）</text>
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
				seatAct: 0,
				passengerList:[],
				chooseAct:'',
				tostShow:false,
				checkList:[],
				userInfo:''
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
			uni.createSelectorQuery().select('.the_btn').boundingClientRect(data => {
				this.bottomGeight = data.height
				console.log(data)
			}).exec()

		},
		onShow() {
			this.getPassengerlist()
			this.getPersinfo()
		},
		methods: {
			// 点击确认按钮
			onConfirm(){
				if(this.checkList.length <= 0){
					uni.showToast({
						title:'请选择乘客！',
						icon:'none'
					})
					return false
				}
				uni.$emit('childToParent', this.checkList); // 触发自定义事件"childToParent"
				uni.navigateBack()
			},
			// 刷新乘客
			onRefresh(){
				uni.showLoading({
					title:'请稍后...'
				})
				this.getPassengerlist()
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
			},
			// 选择乘客
			onChoosepeople(item,index){
				// this.chooseAct = index
				let that = this
				if(item.identity_verify_status != 1){
					this.tostShow = true
				}else{
					this.passengerList[index].check = !this.passengerList[index].check
					let theList = []
					if(this.passengerList[index].check == true){
						theList.push(this.passengerList[index])
					}
					theList.forEach((item)=>{
						if(item.check == true){
							that.checkList.push(item)
							console.log('点击乘客',item);
						}
					})
					if(this.passengerList[index].check == false){
						for(let i = 0;i<that.checkList.length;i++){
							if(that.checkList[i].check == false){
								that.checkList.splice(i,1)
							}
						}
					}
					console.log('选择乘客列表',that.checkList);
				}
			},
			
			onTostclick(){
				this.tostShow = !this.tostShow
			},
			// 获取乘客列表 /ApiTrainTicket/getFrequentPassengers
			getPassengerlist(){
				const that = this
				app.get('/api/train/getFrequentPassengers', {}, (res) => {
					if (res.code == 200) {
						uni.hideLoading()
						res.data.forEach((item)=>{
							let key = 'check'
							let value = false
							item[key] = value
							
						})
						this.passengerList = res.data
						console.log('获取数据',this.passengerList);
				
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
			padding: 0 20rpx;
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
					margin-bottom: 10rpx;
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
							width: 40rpx;
							height: 40rpx;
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