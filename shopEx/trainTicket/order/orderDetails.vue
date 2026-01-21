<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img">
			</image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				<text class="flex">订单详情</text>
			</view>
		</view>
		<view class="ticket_info"
			:style="'margin-top:'+(headHeigth+44)+'px;height:calc(100vh - '+(headHeigth+44+bottomGeight)+'px);'">
			<!-- 火车票订单状态(占位中=1,占位成功=2,占位失败=3,已取消=5,出票中=7,出票成功=8,出票失败=9) -->
			<!-- 订单状态-占座中 -->
			<view class="order_status flex" v-if="orderDetail.order_status == 1">
				<view class="flex status_left">
					<image :src="imgUrl + '/upload/train_ticket/order/icon_1.png'" mode="" class="img_left"></image>
					<view class="status_cen flex">
						<view class="flex" style="align-items: flex-end !important;">
							<text class="flex">排队占座中 {{percentage}} %</text>
							<text class="dot flex"></text>
							<text class="dot flex"></text>
							<text class="dot flex"></text>
						</view>
						<text class="flex">正在马不停蹄为您占座中，请稍后片刻或下拉刷新。</text>
					</view>
				</view>
				<image :src="imgUrl + '/upload/train_ticket/order/icon_2.png'" mode="" class="img_right"></image>
			</view>
			<!-- 订单状态-占位成功-->
			<view class="order_status flex" v-else-if="orderDetail.order_status == 2">
				<view class="flex status_left">
					<image :src="imgUrl + '/upload/train_ticket/order/icon_3.png'" mode="" class="img_left"></image>
					<view class="status_cen flex">
						<text class="flex">占位成功</text>
						<text class="flex">请尽快支付订单</text>
					</view>
				</view>
				<view class="status_right">
					<text>支付剩余</text>
					<text>{{countdown}}</text>
				</view>
			</view>
			<!-- 订单状态-占位失败 -->
			<view class="order_status flex" v-else-if="orderDetail.order_status == 3">
				<view class="flex status_left">
					<image :src="imgUrl + '/upload/train_ticket/order/icon_1.png'" mode="" class="img_left"></image>
					<view class="status_cen flex">
						<text class="flex">占位失败</text>
						<text class="flex">请返回重新选票</text>
					</view>
				</view>
				<image :src="imgUrl + '/upload/train_ticket/order/icon_2.png'" mode="" class="img_right"></image>
			</view>
			<!-- 订单状态-已取消 -->
			<view class="order_status flex" v-else-if="orderDetail.order_status == 5">
				<view class="flex status_left">
					<image :src="imgUrl + '/upload/train_ticket/order/icon_8.png'" mode="" class="img_left"></image>
					<view class="status_cen flex">
						<text class="flex">已取消</text>
						<text class="flex">主动取消订单，交易已关闭</text>
					</view>
				</view>
			</view>
			<!-- 订单状态-待支付 -->
			<view class="order_status flex" v-else-if="orderDetail.order_status == 0">
				<view class="flex status_left">
					<image :src="imgUrl + '/upload/train_ticket/order/icon_9.png'" mode="" class="img_left"></image>
					<view class="status_cen flex">
						<text class="flex">待支付 ￥1230</text>
						<text class="flex">请尽快支付订单</text>
					</view>
				</view>
				<view class="status_right">
					<text>支付剩余</text>
					<text>09分59秒</text>
				</view>
			</view>
			<!-- 订单状态-已出票 -->
			<view class="order_status flex" v-else-if="orderDetail.order_status == 8">
				<view class="flex status_left">
					<image :src="imgUrl + '/upload/train_ticket/order/icon_9.png'" mode="" class="img_left"></image>
					<view class="status_cen flex">
						<text class="flex">已出票</text>
						<text class="flex">出票成功</text>
					</view>
				</view>
			</view>
			<!-- 订单状态-已退票 -->
			<view class="order_status flex" v-else-if="orderDetail.order_status == -1">
				<view class="flex status_left">
					<image :src="imgUrl + '/upload/train_ticket/order/icon_9.png'" mode="" class="img_left"></image>
					<view class="status_cen flex">
						<text class="flex">已退票</text>
						<text class="flex">退票成功</text>
					</view>
				</view>
			</view>
			
			<view class="ticket_list">
				<view class="list_item">
					<view class="item_line1 flex">
						<view class="flex line_view">
							<text class="text_time">{{orderDetail.from_date_time_min}}</text>
							<view class="flex">
								<image :src="imgUrl + '/upload/train_ticket/icon_2.png'" mode=""></image>
								<text class="text_name">{{orderDetail.from_station}}</text>
							</view>
						</view>
						<view class="flex line_view line_time">
							<text>{{orderDetail.run_time}}</text>
							<image :src="imgUrl + '/upload/train_ticket/icon_f.png'" mode=""></image>
							<text>{{orderDetail.train_code}}</text>
						</view>
						<view class="flex line_view">
							<text class="text_time">{{orderDetail.to_date_time_min}}</text>
							<view class="flex">
								<image :src="imgUrl + '/upload/train_ticket/icon_3.png'" mode=""></image>
								<text class="text_name">{{orderDetail.to_station}}</text>
							</view>
						</view>
					</view>
					<view class="item_line2 flex">发车时间：{{orderDetail.from_date_time}}</view>
					<!-- 乘客列表 -->
					<view class="pass_list">
						<view class="pass_list_item" v-for="(item,index) in orderDetail.train_tickets" :key="index">
							<view class="item_1 flex">
								<view class="item_1_left flex">
									<text class="flex">{{item.name}}</text>
									<text class="flex">{{item.ticket_type_name}}</text>
								</view>
								<view class="item_1_right">{{item.card_type_name}} {{item.card_no}}</view>
							</view>
							<view class="item_2 flex">
								<text class="flex">{{item.seat_type_name}}</text>
								<text class="flex">{{item.seat_no?item.seat_no:''}}</text>
								<!-- <text class="flex">18C座</text> -->
							</view>
						</view>
					</view>
					<view class="item_bottom_status flex" style="display: none;">
						<view class="bottom_left">占位中</view>
						<view class="bottom_right flex">
							<text class="flex">改签</text>
							<text class="flex">退票</text>
						</view>
					</view>
					<view class="item_bottom_status flex" >
						<view class="bottom_left" v-if="orderDetail.order_status == 3">{{orderDetail.un_finished_reason}}</view>
						<view class="bottom_left" v-else>{{orderDetail.order_status_name}}</view>
						<!-- <view class="bottom_right flex issued_tickets">
							<text class="flex" @click="onChangeticket">改签</text>
							<text class="flex">退票</text>
						</view> -->
					</view>
				</view>
			</view>
			<view class="same_box cancel_order flex" @click="onDelete()" v-if="orderDetail.order_status == 2">
				取消订单
			</view>
			<!-- 费用详情 -->
			<!-- <view class="same_box cost_details">
				<view class="cost_title">费用详情</view>
				<view class="cost_line1 flex">
					<view>
						<text class="color1">退票费</text>
						<text class="color2">(退票费率0%)</text>
					</view>
					<view class="color3">￥6</view>
				</view>
				<view class="cost_line2 flex">
					<view>待支付</view>
					<view class="color3">￥2646</view>
				</view>
			</view> -->
			
			<!-- 选择支付方式 -->
			<!-- <view class="pay_ment same_box" v-if="orderDetail.order_status == 2">
				<view class="cost_title">选择支付方式</view>
				<view class="pay_ment_view flex">
					<view class="flex ment_left">
						<image :src="imgUrl + '/upload/train_ticket/order/icon_W.png'" mode=""></image>
						<text>微信支付</text>
					</view>
					<view class="ment_right">
						<image v-if="payTypes == 0" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""></image>
						<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode="" @click="onChoosepay(0)"></image>
					</view>
				</view>
				<view class="pay_ment_view flex">
					<view class="flex ment_left">
						<image :src="imgUrl + '/upload/train_ticket/order/icon_Q.png'" mode=""></image>
						<view class="flex left_cent">
							<text class="color1">健康金支付</text>
							<view class="flex balance">
								<text class="color2">可用余额：</text>
								<text class="color3">{{orderDetail.customer_money}}</text>
							</view>
						</view>
					</view>
					<view class="ment_right">
						<image v-if="payTypes == 1" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""></image>
						<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode="" @click="onChoosepay(1)"></image>
					</view>
				</view>
			</view> -->
		</view>
		<!-- 支付按钮  -->
		<view class="the_btn flex page_btn" v-if="orderDetail.order_status == 2">
			<view class="flex">
				<view class="flex_left">
					<text class="color1">合计：</text>
					<text class="color3">￥</text>
					<text class="color3">{{orderDetail.pay_order_amount}}</text>
				</view>
				<view class="flex btn_box">
					<view class="flex btn_box_view" @click="onPaydetails">
						<text class="color2">明细</text>
						<image :src="imgUrl + '/upload/train_ticket/order/icon_5.png'"></image>
					</view>
					<text class="flex pay_btn" @click="onPay">立即支付</text>
				</view>
			</view>
		</view>
		<!-- 订单状态待支付 支付按钮 -->
		<view class="the_btn2 flex page_btn" style="display: none;">
			<view class="flex">
				<text class="flex">取消改签</text>
				<text class="flex" @click="onPaynow">立即支付</text>
			</view>
		</view>
		
		
		
		
		<!-- 明细 -->
		<uni-popup ref="popup" type="bottom" border-radius="10px 10px 0 0">
			<view class="popup_box">
				<view class="box_title flex">
					<text></text>
					<text>费用明细</text>
					<image :src="imgUrl + '/upload/train_ticket/order/icon_close.png'" @click="onClose"></image>
				</view>
				<view class="popup_cont flex">
					<text class="font_1 font_color_1">本单总额</text>
					<text class="font_color_2 font_1">￥{{orderDetail.pay_order_amount}}</text>
				</view>
				<view class="popup_cont flex">
					<text class="font_2 font_color_1">火车票金额</text>
					<text class="font_2 font_color_1">￥{{orderDetail.order_amount}}</text>
				</view>
				<view class="popup_cont flex">
					<view>
						<view class="flex">
							<text class="font_2 font_color_1">福利宝</text>
							<text class="font_3 font_color_3" style="padding-left: 6rpx;">最高补贴{{orderDetail.order_amount}}健康金(积分）</text>
							<uni-icons type="help" size="18" @click="goInfo" color="#999999"
								style="margin-top: 8rpx;"></uni-icons>
						</view>
						<view class="tip2">
							将为您默认开启福利宝，此单尊享福利补贴。
						</view>
					</view>
					<text class="font_color_1 font_2">￥{{orderDetail.handling_fee_amount}}</text>
				</view>
				
			</view>
		</uni-popup>
		<!-- 余额支付二次确认弹框 -->
		<uni-popup ref="customModal" type="center">
			<view class="custom-modal">
				<view class="modal-content">
					<text>订单总金额为：</text>
					<text class="price">¥{{orderDetail.pay_order_amount}}</text>
				</view>
				<view class="modal-btns">
					<button class="cancel-btn" @click="closeModal">取消</button>
					<button class="confirm-btn" @click="confirmPay">确认支付</button>
				</view>
			</view>
		</uni-popup>
		<!-- 提示框 -->
		<view class="prompt_box flex" v-if="tostShow == true">
			<view class="center_box flex">
				<view class="flex">温馨提示</view>
				<view class="flex">一天内3次申请车票成功后取消订单(包含无座车票或不符合选铺需求车票时取消5次计为取消1次)，当日将不能在12306继续购票。</view>
				<view class="flex">
					<text class="flex color2" @click="onTostclick(0)">取消</text>
					<text class="flex color3" @click="onTostclick(1)">确定</text>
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
				payTypes:0,
				tostShow:false,
				orderNo:'',
				orderDetail:'',
				timeupSecond:null,
				minutes:0,
				seconds:0,
				countdown: '10分00秒', // 初始倒计时显示
				timer: null, // 定时器
				setTimer:null,
				percentage:0,//百分比数字
				targetNumber: 99,  // 目标数值
				duration: 6000,     // 动画持续时间(毫秒)
				animationFrame: null

			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
			uni.createSelectorQuery().select('.page_btn').boundingClientRect(data => {
				this.bottomGeight = data.height
				console.log(data)
			}).exec()

		},
		onLoad(option) {
			console.log('获取上一页的数据=============',option);
			if(option.order_no){
				this.order_no = option.order_no
			}else if(option.orderDetail){
			console.log('获取上一页的数据=============',JSON.parse(option.orderDetail));
				this.order_no = JSON.parse(option.orderDetail).order_no
				this.orderDetail = JSON.parse(option.orderDetail)
			}
			this.getOrderdetail()
			
		},
		onUnload() {
			// 页面卸载时清除定时器
			clearInterval(this.timer);
			clearInterval(this.setTimer)
		},
		onShow() {
			if(this.orderDetail.order_status == 1){
				this.setTimer = setInterval(()=>{
					this.getOrderdetail()
				},5000)
			}else{
				this.getOrderdetail()
				clearInterval(this.setTimer)
			}
			setTimeout(()=>{
				this.startCountdown()
			},1000)
		},
		 // 监听下拉刷新动作（UniApp 原生生命周期）
		onPullDownRefresh() {
			uni.showLoading({
				title:'请稍后...'
			})
			console.log("用户触发了下拉刷新");
			// 执行数据刷新逻辑（重置页码 + 重新请求数据）
			this.getOrderdetail();
		},
		mounted() {
			this.startAnimation();
		},
		methods: {
			
			goInfo() {
				uni.navigateTo({
					url: "/shopEx/instructions/index"
				})
			},
			// ======================= 排队占座百分比 start =======================
			startAnimation() {
				const startValue = this.percentage;
				const startTime = Date.now();

				const updateNumber = () => {
					const elapsed = Date.now() - startTime;
					const progress = Math.min(elapsed / this.duration, 1);

					// 使用缓动函数使动画更自然
					this.percentage = parseInt(startValue + (this.targetNumber - startValue) * this.easeOutQuad(progress));

					if (progress < 1) {
						this.animationFrame = this.requestAnimationFrame(updateNumber);
					} else {
						this.percentage = this.targetNumber; // 确保最终值精确
					}
				};

				this.animationFrame = this.requestAnimationFrame(updateNumber);
			},

			// 缓动函数（二次方缓出）
			easeOutQuad(t) {
				return t * (2 - t);
			},
			requestAnimationFrame(callback) {
				return setTimeout(callback, 6000 / 60); // 每秒60帧
			},
			// ======================= 排队占座百分比 end =======================
			
			
			
			startCountdown() {
			      // 计算剩余时间（10分钟）
				let that = this
			    var endTime;
				// (new Date(this.orderDetail.createtime).getTime() + 10 * 60) * 1000
			    console.log('获取后端返回数据=======',this.orderDetail);
				var endtimer = null
			    if(this.orderDetail.createtime == undefined || this.orderDetail.createtime == null || this.orderDetail.createtime == NaN){
			      	that.setTimer = setInterval(()=>{
			      		that.getOrderdetail()
			      	},5000)
					endtimer = setInterval(()=>{
						let linendTime = this.orderDetail.createtime_str;
						console.log('为nan获取后端返回数据=======',linendTime);
						if(linendTime != undefined && linendTime != null && linendTime != NaN){
							endTime = linendTime
							clearInterval(endtimer)
							return
						}
						console.log('this.orderDetail.createtime',this.orderDetail.createtime_str);
						console.log('当获取数据为nan时==========',endTime);
					},1000)
			    }else{
					endTime = this.orderDetail.createtime_str;
					console.log('elseendTime',this.orderDetail);
				}
			    console.log('endTime',endTime);
			    this.timer = setInterval(() => {
			        const now = new Date().getTime();
			        const distance = endTime - now;
					console.log('计时器里面==========',endTime);
					console.log('now',new Date().getTime());
			        console.log('distance',distance);
			        if (distance <= 0) {
						clearInterval(this.timer);
						this.countdown = '00分00秒';
						this.getOrderdetail(); // 订单过期处理
						return;
			        }
			        // 计算分钟和秒数
			        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
			        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
			        
			        // 格式化显示
			        this.countdown = `${minutes.toString().padStart(2, '0')}分${seconds.toString().padStart(2, '0')}秒`;
			      }, 1000);
			    },
			// 取消订单
			onDelete(){
				this.tostShow = true
			},
			// ===============余额支付二次确认===============
			// 关闭弹窗
			closeModal() {
				this.$refs.customModal.close();
			},
			confirmPay() {
				
				uni.showLoading({
					title:'请稍后...'
				})
				app.post('/api/train/confirmOutTicket', {
					pay_type:2,
					order_no:this.order_no
					
				}, (res) => {
					this.tostShow = false
					uni.hideLoading()
					if (res.code == 200) {
						uni.showToast({
							title:'支付成功！',
							icon:'success'
						})
						setTimeout(()=>{
							this.$refs.customModal.close();
							uni.reLaunch({
								url:'/shopEx/trainTicket/order/orderList'
							})
						},1000)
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
			// ===============余额支付二次确认===============
			// 点击支付
			onPay(){
					uni.navigateTo({
						url: `/shopEx/components/cashier/cashier?order_no=${encodeURIComponent(this.orderDetail.order_no)}` +
							`&org_table=${encodeURIComponent('train_order')}` +
							`&goods_price=${encodeURIComponent(this.orderDetail.pay_order_amount || 0)}`  
							+`&coupon_amount=${encodeURIComponent(this.orderDetail.coupon_amount || 0)}`+
							`&coupon_id=${encodeURIComponent(this.orderDetail.member_coupon_id||0 )}`
					});
				
				// if(this.payTypes == 0){
				// 	// 微信支付 /?s=/ApiTrainTicket/payOrder
				// 	app.post('/api/train/confirmOutTicket', {
				// 		pay_type:1,
				// 		order_no:this.order_no
				// 	}, (res) => {
				// 		if (res.code == 200) {
				// 			uni.requestPayment({
				// 				provider: 'wxpay',
				// 				timeStamp:res.data.timeStamp,
				// 				nonceStr: res.data.nonceStr,
				// 				package: res.data.package,
				// 				signType: "RSA",
				// 				paySign: res.data.paySign,
				// 				success: function(res) {
				// 					uni.showToast({
				// 						title: '支付成功',
				// 						icon: 'success'
				// 					});
				// 					setTimeout(()=>{
				// 						this.$refs.customModal.close();
				// 						uni.reLaunch({
				// 							url:'/shopEx/trainTicket/order/orderList'
				// 						})
				// 					},1000)
				// 				},
				// 				fail: function(res) {
				// 					 //支付失败的操作
				// 					let message = '支付失败';
				// 					if (res.errmessage == 'requestPayment:fail cancel') {
				// 						message = '用户取消支付';
				// 					}
				// 				}
				// 			});
				// 		} else {
				// 			uni.showToast({
				// 				title: res.message,
				// 				icon: 'none'
				// 			})
				// 			return
				// 		}
				// 	}, function(err) {
				// 		console.error('获取配置失败', err)
				// 	})
					
				// }else if(this.payTypes == 1){
				// 	// 余额 /?s=/ApiTrainTicket/payOrder
				// 	this.$refs.customModal.open();
					
					
				// }
			},
			getOrderdetail(){
				console.log('获取的订单号========',this.order_no);
				
				let that = this
				// //api/train/getOrderDetail
				app.get('/api/train/getOrderDetail', {
					order_no:this.order_no
				}, (res) => {
					if (res.code == 200) {
						that.orderDetail = res.data
						// if(that.orderDetail.order_status == 1){
						// 	that.setTimer = setInterval(()=>{
						// 		that.getOrderdetail()
						// 	},5000)
						// }
						if(that.orderDetail.order_status != 1){
							clearInterval(that.setTimer)
						}
						if(that.orderDetail.order_status != 2 && that.orderDetail.order_status != 1){
							clearInterval(that.timer);
						}
						//else if(that.orderDetail.order_status == 2){
						// 	that.startCountdown()
						// }else{
						// 	clearInterval(that.setTimer)
						// }
						setTimeout(()=>{
							uni.hideLoading()
						},2000)
						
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
			// //api/train/getOrderDetail
			// 点击立即支付
			onPaynow(){
				// 第一步 
			},
			// 点击改签
			onChangeticket(){
				uni.navigateTo({
					url: '/shopEx/trainTicket/order/Changeselectrain'
				})
			},
			onTostclick(index){
				console.log(this.orderDetail);
				if(index == 1){
					// //api/train/cancelOrder
					const that = this
					app.post('/api/train/cancelOrder',{
						order_no:this.orderDetail.order_no
					}, (res)=> {
						if(res.code == 200){
							uni.showToast({
								title:'取消成功！',
								icon:'none'
							})
							setTimeout(()=>{
								this.tostShow = false
								this.getOrderdetail()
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
				}else{
					this.tostShow = false
				}
				
			},
			onClose(){
				this.$refs.popup.close()
			},
			// 点击明细
			onPaydetails(){
				this.$refs.popup.open()
			},
			// 选择支付类型
			onChoosepay(index){
				this.payTypes = index
			},
			onAddpress() {
				uni.navigateTo({
					url: '/shopEx/trainTicket/index/addpassengers'
				})
			},
			onSeat(index) {
				this.seatAct = index
			},
			onBack() {
				console.log('000000000');
				uni.navigateBack()
			},
		},
		beforeDestroy() {
			if (this.animationFrame) {
				cancelAnimationFrame(this.animationFrame);
			}
		}
	}
</script>

<style lang="scss" scoped>
	.dot {
	  width: 10rpx;
	  height: 10rpx;
	  background-color: #FFF; /* 点颜色，可自定义 */
	  border-radius: 50%;
	  margin: 0 5rpx;
	  opacity: 0.3; /* 初始透明度 */
	  margin-bottom: 24rpx;
	}
	
	/* 定义跳动动画 */
	@keyframes dot-jump {
	  0%, 100% { opacity: 0.3; transform: scale(1); }
	  50% { opacity: 1; transform: scale(1.2); } /* 放大增强跳动感 */
	}
	
	/* 为每个点应用动画，并设置延迟 */
	.dot:nth-child(1) {
	  animation: dot-jump 1.2s infinite;
	}
	.dot:nth-child(2) {
	  animation: dot-jump 1.2s infinite 0.4s; /* 延迟0.4秒 */
	}
	.dot:nth-child(3) {
	  animation: dot-jump 1.2s infinite 0.8s; /* 延迟0.8秒 */
	}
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
		.the_btn{
			position: fixed;
			z-index: 2;
			bottom: 0;
			left: 0;
			width: 100%;
			min-height: 120rpx;
			opacity: 1;
			background: #fbfdff;
			backdrop-filter: blur(0);
			padding: 0 30rpx;
			padding-bottom: constant(safe-area-inset-bottom);  /* 兼容 iOS < 11.2 */
				   
			padding-bottom: env(safe-area-inset-bottom);  /* 兼容 iOS >= 11.2 */
			view{
				justify-content: space-between;
				color: #ffffff;
				font-size: 30rpx;
				border-radius: 382rpx;
				opacity: 1;
				padding: 16rpx 0;
				width: 100%;
				.flex_left{
					width: 40%;
					font-size: 28rpx;
					text:nth-child(3){
						font-size: 52rpx;
					}
				}
				.btn_box{
					width: 60%;
					.btn_box_view{
						width: 20%;
					}
					image{
						width: 20rpx;
						height: 20rpx;
					}
				}
				
				.pay_btn{
					width: 75%;
					height: 90rpx;
					border-radius: 104rpx;
					opacity: 1;
					justify-content: center;
					background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
				}
			}
		}
		.ins_tructions{
			padding: 22rpx 0;
			color: #999999;
			font-size: 24rpx;
			image{
				width: 28rpx;
				height: 28rpx;
				margin-right: 10rpx;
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
			padding: 0 30rpx;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
			position: relative;
			z-index: 1;
			padding-bottom: constant(safe-area-inset-bottom);  /* 兼容 iOS < 11.2 */
				   
			padding-bottom: env(safe-area-inset-bottom);  /* 兼容 iOS >= 11.2 */
			
			.order_status{
				justify-content: space-between;
				.status_left{
					.img_left{
						width: 84rpx;
						height: 84rpx;
						margin-right: 16rpx;
					}
					.status_cen{
						flex-direction: column;
						align-items: flex-start !important;
						text:nth-child(1){
							color: #ffffff;
							font-size: 36rpx;
							font-weight: bold;
							margin-bottom: 24rpx;
						}
						text:nth-child(2){
							color: #ffffff;
							font-size: 24rpx;
						}
					}
				}
				
				.img_right{
					width: 60rpx;
					height: 60rpx;
				}
				.status_right{
					color: #fff;
					text:nth-child(1){ font-size: 24rpx;}
					text:nth-child(2){ font-size: 32rpx;}
				}
			}
			.cancel_order{
				color: #999999 !important;
				font-size: 30rpx;
				padding-bottom: 30rpx !important;
				justify-content: center;
			}
			.ticket_list{
				margin-top: 30rpx;
				
				.list_item{
					width: 100%;
					min-height: 190rpx;
					border-radius: 16rpx;
					opacity: 1;
					background: #ffffff;
					margin-bottom: 20rpx;
					padding: 30rpx 20rpx;
					.item_line1{
						justify-content: space-between;
						margin-bottom: 35rpx;
						.line_time{
							text{
								 color: #212121 !important;
								 font-size: 22rpx !important;
							}
							image{
								width: 120.01rpx;
								height: 4rpx;
								opacity: 1;
								margin: 8rpx 0;
							}
						}
						image{
							width: 26rpx;
							height: 26rpx;
							margin-right: 4rpx;
						}
						.text_time{
							color: #212121;
							font-size: 36rpx;
							font-weight: bold;
							margin-bottom: 8rpx;
						}
						.text_name{
							color: #212121;
							font-size: 24rpx;
							font-weight: 5010;
						}
						.line_view{
							flex-direction: column;
							justify-content: center;
						}
					}
					.item_line2{
						color: #212121;
						font-size: 24rpx;
						padding: 0 0 36rpx 0;
						border-bottom: 2rpx solid #F7F7F7;
					}
				}
				
				.pass_list{
					.pass_list_item{
						margin-top: 38rpx;
						.item_1{
							justify-content: space-between;
							.item_1_left{
								text:nth-child(1){
									color: #212121;
									font-size: 28rpx;
									font-weight: bold;
									margin-right: 12rpx;
								}
								text:nth-child(2){
									justify-content: center;
									width: 82rpx;
									height: 32rpx;
									border-radius: 4rpx;
									opacity: 1;
									border: 1.4rpx solid #eeeeee;
									color: #999999;
									font-size: 22rpx;
								}
							}
							.item_1_right{
								color: #212121;
								font-size: 26rpx;
							}
						}
						
						.item_2{
							color: #ff8812;
							font-size: 26rpx;
							padding-top: 24rpx;
							text{
								margin-right: 20rpx;
							}
						}
					}
				}
				.item_bottom_status{
					justify-content: space-between;
					margin-top: 26rpx;
					.bottom_left{
						color: #016ff7;
						font-size: 26rpx;
					}
					.bottom_right{
						text{
							width: 80rpx;
							height: 44rpx;
							border-radius: 4rpx;
							opacity: 1;
							background: #eeeeee;
							color: #999999;
							font-size: 26rpx;
							justify-content: center;
							margin-left: 20rpx;
						}
					}
					.issued_tickets{
						text:nth-child(1){
							background: #ebf4ff !important;
							color: #016ff7 !important;
						}
						text:nth-child(2){
							background: #fff4e8 !important;
							color: #ff8812 !important;
						}
					}
				}
			}
			
			.cost_details{
				.cost_title{
					color: #212121;
					font-size: 30rpx;
					font-weight: bold;
				}
				.color1{color: #333333;}
				.color2{color: #999999;}
				.color3{color: #FF8812;}
				view{
					// padding: 30rpx 0;
					justify-content: space-between;
					font-size: 30rpx;
				}
				.cost_line1{
					border-bottom: 2rpx solid #F7F7F7;
					padding: 30rpx 0;
				}
				.cost_line2{
					padding: 30rpx 0;
				}
			}
			
			.pay_ment{
				.pay_ment_view:nth-last-child(1){
					border-bottom: 0 !important;
				}
				.pay_ment_view{
					padding: 30rpx 0;
					justify-content: space-between;
					font-size: 30rpx;
					border-bottom: 2rpx solid #F7F7F7;
					.color1{color: #333333;}
					.color2{color: #999999;}
					.color3{color: #FF8812;}
					.ment_left{
						
						image{
							width: 44rpx;
							height: 44rpx;
							margin-right: 18rpx;
						}
						.left_cent{
							flex-direction: column;
							align-items: flex-start !important;
							.balance{
								font-size: 24rpx;
								padding-top: 18rpx;
							}
						}
					}
					
					.ment_right{
						image{
							width: 36rpx;
							height: 36rpx;
						}
						opacity: 1;
					}
				}
			}
			
			
		}
		.custom-modal {
			background: #fff;
			border-radius: 16rpx;
			padding: 40rpx;
		
			.modal-content {
				text-align: center;
				padding: 20rpx 100rpx;
				font-size: 32rpx;
		
				.price {
					color: #ff4d4f;
					/* 红色 */
					font-weight: bold;
					font-size: 36rpx;
					margin-left: 10rpx;
				}
			}
		
			.modal-btns {
				display: flex;
				margin-top: 20rpx;
		
				.cancel-btn,
				.confirm-btn {
					flex: 1;
					width: 48%;
					height: 80rpx;
					line-height: 80rpx;
					border-radius: 40rpx;
					margin: 0 10rpx;
				}
		
				.cancel-btn {
					background: #f5f5f5;
					color: #333;
				}
		
				.confirm-btn {
					background: #E62C3B;
					color: #fff;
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

		.popup_box{
			width: 100%;
			border-radius: 24rpx 24rpx 0 0;
			opacity: 1;
			background: #ffffff;
			padding: 32rpx 30rpx;
			position: fixed;
			bottom: 0;
			padding-bottom: constant(safe-area-inset-bottom);  /* 兼容 iOS < 11.2 */
				   
			padding-bottom: env(safe-area-inset-bottom);  /* 兼容 iOS >= 11.2 */
			.popup_cont{
				// -webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
				// overflow-y: scroll;
				// max-height: 50vh;
				margin-bottom: 36rpx;
				justify-content: space-between;
				.tip2 {
					color: #e61c2c;
					font-size: 24rpx;
					font-weight: 500;
					padding-top: 10rpx;
				}
				
			}
			.font_1{
				font-size: 30rpx;
				font-weight: bold;
			}
			.font_2{
				font-size: 28rpx;
				font-weight: 500;
			}
			.font_3{
				font-size: 24rpx;
			}
			.font_color_1{
				color: #212121;
			}
			.font_color_2{
				color: #FF8812;
			}
			.font_color_3{
				color: #999999;
			}
			.box_title{
				justify-content: space-between;
				
				font-size: 28rpx;
				color: #212121;
				margin-bottom: 42rpx;
				text:nth-child(2){
					font-size: 30rpx !important;
					font-weight: bold;
				}
				image{
					width: 40rpx;
					height: 40rpx;
				}
			}
			
			
		}
		.the_btn2{
			position: fixed;
			z-index: 2;
			bottom: 0;
			left: 0;
			width: 100%;
			min-height: 120rpx;
			opacity: 1;
			background: #fbfdff;
			backdrop-filter: blur(0);
			padding: 0 30rpx;
			padding-bottom: constant(safe-area-inset-bottom);  /* 兼容 iOS < 11.2 */
				   
			padding-bottom: env(safe-area-inset-bottom);  /* 兼容 iOS >= 11.2 */
			view{
				justify-content: space-between;
				color: #ffffff;
				font-size: 30rpx;
				border-radius: 382rpx;
				opacity: 1;
				padding: 16rpx 0;
				width: 100%;
				text{
					width: 48%;
					height: 90rpx;
					border-radius: 104rpx;
					opacity: 1;
					justify-content: center;
				}
				text:nth-child(1){
					background: #ebebeb;
					color: #666666 !important;
				}
				text:nth-child(2){
					
					background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
				}
			}
		}
	}
</style>