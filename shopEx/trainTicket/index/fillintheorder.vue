<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img"></image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				<text class="flex">填写订单</text>
			</view>
		</view>
		<view class="ticket_info" :style="'margin-top:'+(headHeigth+44)+'px;height:calc(100vh - '+(headHeigth+44+bottomGeight)+'px);'">
			<!-- 车票信息 -->
			<view class="info_item">
				<view class="item_title flex">{{from_date}} {{theWeek}} 出发</view>
				<view class="item_line1 flex">
					<view class="flex line_view">
						<text class="text_time">{{detailItem.from_time}}</text>
						<view class="flex">
							<image :src="imgUrl + '/upload/train_ticket/icon_2.png'" mode=""></image>
							<text class="text_name">{{detailItem.begin_station}}</text>
						</view>
					</view>
					<view class="flex line_view line_time" @click="goPage">
						<text>{{detailItem.run_time}}</text>
						<image :src="imgUrl + '/upload/train_ticket/icon_T.png'" mode=""></image>
						<text>{{detailItem.train_code}}</text>
					</view>
					<view class="flex line_view">
						<text class="text_time">{{detailItem.to_time}}</text>
						<view class="flex">
							<image :src="imgUrl + '/upload/train_ticket/icon_3.png'" mode=""></image>
							<text class="text_name">{{detailItem.end_station}}</text>
						</view>
					</view>
				</view>
				<view class="votes_info flex">
					<text class="flex">{{detailItem.train_code}}</text>
					<text class="flex">{{detailItem.seats[seat_index].seat_type_name}}</text>
					<text class="flex">￥{{detailItem.seats[seat_index].ticket_price}}</text>
				</view>
			</view>
			<!-- 乘客信息 -->
			<view class="info_item">
				<view class="info_title">乘客信息</view>
				<view class="pas_senger">
					<view class="pas_item flex" v-for="(item,index) in passengerList" :key="index">
						<image :src="imgUrl + '/upload/train_ticket/icon_14.png'" mode="" @click="onRemove(index)"></image>
						<view class="pas_item_right">
							<view class="right_line1 flex">
								<text class="flex">{{item.name}}</text>
								<text class="flex">{{item.passenger_type_name}}</text>
							</view>
							<view class="right_line2 flex">
								<text class="flex">{{item.card_type_name}}</text>
								<text class="flex">{{item.card_no}}</text>
							</view>
						</view>
					</view>
				</view>
				<view class="add_pas flex" @click="onAddpress">
					<image :src="imgUrl + '/upload/train_ticket/icon_15.png'" mode=""></image>
					<text>添加乘客</text>
				</view>
			</view>
			<!-- 联系人信息 Contact Information -->
			<view class="info_item">
				<view class="info_title">联系人信息</view>
				<view class="contact_form flex">
					<view class="form_left">
						<text>手机号码</text>
						<text>*</text>
					</view>
					<view class="form_right">
						<input type="number" v-model="formDate.contact_mobile" placeholder="请输入手机号码" placeholder-style="color: #999999;"/>
					</view>
				</view>
				<view class="contact_form flex">
					<view class="form_left">
						<text>联系人姓名</text>
						<text>*</text>
					</view>
					<view class="form_right">
						<input type="text" v-model="formDate.contact_name" placeholder="请输入联系人姓名" placeholder-style="color: #999999;"/>
					</view>
				</view>
			</view>
			<view class="" v-if="passengerList.length>0 && seatInfo.seat_type_name != '无座'">
				<!-- 在线选座 -->
				<view class="info_item" v-if="detailItem.trains_type == 1 || detailItem.trains_type == 2">
					<view class="shop_service flex">
						<text>在线选座</text>
						<text>{{chooseList.length}}/{{passengerList.length}}</text>
					</view>
					<!-- 商务座、特等座 ACF-->
					<view class="seat_box flex" v-if="seatInfo.seat_type == 1 || seatInfo.seat_type == 2">
						<view class=" flex" v-for="(row,ridx) in setListacf" :key="ridx">
							<text class="flex">窗</text>
							<image v-for="(litem,lindex) in row.left" :key="lindex" :src="imgUrl+(litem.check == false?litem.icon:litem.iconAct)" mode="" @click="onSeat(row,ridx,litem,lindex,'left')" v-if="seatA == false"></image>
							<text class="flex">过道</text>
							<image v-for="(ritem,rindex) in row.right" :key="rindex" :src="imgUrl+(ritem.check == false?ritem.icon:ritem.iconAct)" mode="" @click="onSeat(row,ridx,ritem,rindex,'right')" v-if="seatA == false"></image>
							<text class="flex">窗</text>
						</view>
					</view>
					
					<!-- 一等座 ACDF -->
					<view class="seat_box flex" v-else-if="seatInfo.seat_type == 3">
						<view class=" flex" v-for="(row,ridx) in setListacdf" :key="ridx">
							<text class="flex">窗</text>
							<image v-for="(litem,lindex) in row.left" :key="lindex" :src="imgUrl+(litem.check == false?litem.icon:litem.iconAct)" mode="" @click="onSeat(row,ridx,litem,lindex,'left')" v-if="seatA == false"></image>
							<text class="flex">过道</text>
							<image v-for="(ritem,rindex) in row.right" :key="rindex" :src="imgUrl+(ritem.check == false?ritem.icon:ritem.iconAct)" mode="" @click="onSeat(row,ridx,ritem,rindex,'right')" v-if="seatA == false"></image>
							<text class="flex">窗</text>
						</view>
					</view>
					<!-- 二等座 ABCDF -->
					<view class="seat_box flex" v-else-if="seatInfo.seat_type == 4">
						<view class=" flex" v-for="(row,ridx) in setListabcdf" :key="ridx">
							<text class="flex">窗</text>
							<image v-for="(litem,lindex) in row.left" :key="lindex" :src="imgUrl+(litem.check == false?litem.icon:litem.iconAct)" mode="" @click="onSeat(row,ridx,litem,lindex,'left')" v-if="seatA == false"></image>
							<text class="flex">过道</text>
							<image v-for="(ritem,rindex) in row.right" :key="rindex" :src="imgUrl+(ritem.check == false?ritem.icon:ritem.iconAct)" mode="" @click="onSeat(row,ridx,ritem,rindex,'right')" v-if="seatA == false"></image>
							<text class="flex">窗</text>
						</view>
					</view>
					
					<view class="shop_service_ins" style="margin-bottom: 0rpx !important;">
						若剩余铺位无法满足您的需求，系统将自动为您分配铺位。
					</view>
				</view>
				<!-- 选铺服务 -->
				<view class="info_item" v-else>
					<view class="shop_service flex">
						<text>选铺服务</text>
						<text>{{stallsnum}}/{{passengerList.length}}</text>
					</view>
					<view class="shop_service_ins">
						若剩余铺位无法满足您的需求，系统将自动为您分配铺位。
					</view>
					<!-- 动卧、一等卧、高级动卧 上+下 -->
					<view class="spread_box">
						<view class="choose_spr flex" v-for="(item,index) in seatInfo.other_seats">
							<text class="spr_left">{{item.sleeper_type_name}}</text>
							<view class="spr_right flex">
								<image :src="imgUrl + '/upload/train_ticket/icon_18.png'" mode="" @click="onReduce(item)"></image>
								<text class="flex" v-if="item.sleeper_type == 3">{{upperberth}}</text>
								<text class="flex" v-if="item.sleeper_type == 2">{{middleberth}}</text>
								<text class="flex" v-if="item.sleeper_type == 1">{{lowerberth}}</text>
								<image :src="imgUrl + '/upload/train_ticket/icon_19.png'" mode="" @click="onAdd(item)"></image>
							</view>
						</view>
						
						<!-- <view class="choose_spr flex">
							<text class="spr_left">下铺</text>
							<view class="spr_right flex">
								<image :src="imgUrl + '/upload/train_ticket/icon_18.png'" mode=""></image>
								<text class="flex">{{lowerberth}}</text>
								<image :src="imgUrl + '/upload/train_ticket/icon_19.png'" mode=""></image>
							</view>
						</view> -->
					</view>
					
				</view>
			</view>
			
			
			
			
			
			<!-- 优惠券 -->
			<view class="info_item flex coupon_box" style="display: none;">
				<view class="coupon_left">优惠券</view>
				<view class="coupon_right">
					<text>暂无可用优惠券</text>
					<image :src="imgUrl + '/upload/train_ticket/icon_20.png'" mode=""></image>
				</view>
			</view>
			<!-- 保险 -->
			<view class="info_item" style="display: none;">
				<view class="shop_service flex" style="width: 100%;">
					<text>火车意外险</text>
					<text class="col3" @click="onInsurance">投保说明</text>
				</view>
				<view class="insurance_list flex">
					<view class="list_item flex":class="isInscheck == 99?'active_I':''" @click="onAgree(99)">
						<text class="col1 flex">无保障</text>
						<text class="col2 flex">已放弃保障</text>
						<image v-if="isInscheck == 99" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""></image>
						<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode=""></image>
					</view>
					<view class="list_item flex" v-for="(item,index) in insuranceList" :key="index" :class="isInscheck == index?'active_I':''" @click="onAgree(index)">
						<text class="col1 flex">{{item.product_name}}</text>
						<text class="col2 flex">￥{{item.org_price}}/份</text>
						<image v-if="isInscheck == index" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""></image>
						<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode=""></image>
					</view>
				</view>
			</view>
		</view>
		
		<view class="the_btn flex" @click="onSumbit">
			<text class="flex">提交</text>
		</view>
		<view class="tost_box" v-if="showTost == true">
			{{showTostxt}}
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
				bottomGeight:'',
				seatAct:0,
				from_date:'',
				theWeek:'',
				detailItem:'',
				seat_index:'',
				passengerList:[],
				seatInfo:'',
				seatA:false,
				seatB:false,
				seatC:false,
				seatD:false,
				seatF:false,
				chooseList:[],
				// ACF
				setListacf:[
					{
						left:[
							{name:'A',check:false,icon:'/upload/train_ticket/seat_A.png',iconAct:'/upload/train_ticket/seat_act_A.png'},
							{name:'C',check:false,icon:'/upload/train_ticket/seat_C.png',iconAct:'/upload/train_ticket/seat_act_C.png'}],
						right:[{name:'F',check:false,icon:'/upload/train_ticket/seat_F.png',iconAct:'/upload/train_ticket/seat_act_F.png'}]
					}
				],
				// ACDF
				setListacdf:[
					{
						left:[
							{name:'A',check:false,icon:'/upload/train_ticket/seat_A.png',iconAct:'/upload/train_ticket/seat_act_A.png'},
							{name:'C',check:false,icon:'/upload/train_ticket/seat_C.png',iconAct:'/upload/train_ticket/seat_act_C.png'}],
						right:[
							{name:'D',check:false,icon:'/upload/train_ticket/seat_D.png',iconAct:'/upload/train_ticket/seat_act_D.png'},
							{name:'F',check:false,icon:'/upload/train_ticket/seat_F.png',iconAct:'/upload/train_ticket/seat_act_F.png'}]
					}
				],
				// ABCDF
				setListabcdf:[
					{
						left:[
							{name:'A',check:false,icon:'/upload/train_ticket/seat_A.png',iconAct:'/upload/train_ticket/seat_act_A.png'},
							{name:'B',check:false,icon:'/upload/train_ticket/seat_B.png',iconAct:'/upload/train_ticket/seat_act_B.png'},
							{name:'C',check:false,icon:'/upload/train_ticket/seat_C.png',iconAct:'/upload/train_ticket/seat_act_C.png'}],
						right:[
							{name:'D',check:false,icon:'/upload/train_ticket/seat_D.png',iconAct:'/upload/train_ticket/seat_act_D.png'},
							{name:'F',check:false,icon:'/upload/train_ticket/seat_F.png',iconAct:'/upload/train_ticket/seat_act_F.png'}]
					}
				],
				formDate:{
					contact_name:'',
					contact_mobile:'',
					train_code:'',
					from_station:'',
					to_station:'',
					from_date_time:'',
					to_date_time:'',
					is_choose_seats:'',
					choose_seats:'',
					choose_sleeper:'',
					is_accept_standing:'',
					passengers:[]
				},
				upperberth:0,
				middleberth:0,
				lowerberth:0,
				stallsnum:0,
				showTost:false,
				showTostxt:'',
				isInscheck:99,
				insuranceList:[],
				insurance_id:''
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
		
		onLoad(option) {
			if(option){
				this.detailItem = JSON.parse(option.detailItem)
				this.from_date = option.from_date
				this.theWeek = option.theWeek
				this.seat_index = option.seat_index
				this.seatInfo = JSON.parse(option.detailItem).seats[option.seat_index]
			}
			console.log(JSON.parse(option.detailItem));
			console.log('座位详细信息========',this.seatInfo);
		},
		
		onShow() {
			this.getPersinfo()
			
			this.stallsnum = this.upperberth + this.middleberth + this.lowerberth
			uni.$on('childToParent', (item) => {
			    console.log('接收到的数据:', item); // 处理数据，如更新父页面状态
				item.forEach((res)=>{
					this.passengerList.push(res)
				})
			    this.setListacf.push({
			    		left:[
			    			{name:'A',check:false,icon:'/upload/train_ticket/seat_A.png',iconAct:'/upload/train_ticket/seat_act_A.png'},
			    			{name:'C',check:false,icon:'/upload/train_ticket/seat_C.png',iconAct:'/upload/train_ticket/seat_act_C.png'}],
			    		right:[{name:'F',check:false,icon:'/upload/train_ticket/seat_F.png',iconAct:'/upload/train_ticket/seat_act_F.png'}]
			    	})
			    this.setListacdf.push({
			    		left:[
			    			{name:'A',check:false,icon:'/upload/train_ticket/seat_A.png',iconAct:'/upload/train_ticket/seat_act_A.png'},
			    			{name:'C',check:false,icon:'/upload/train_ticket/seat_C.png',iconAct:'/upload/train_ticket/seat_act_C.png'}],
			    		right:[
			    			{name:'D',check:false,icon:'/upload/train_ticket/seat_D.png',iconAct:'/upload/train_ticket/seat_act_D.png'},
			    			{name:'F',check:false,icon:'/upload/train_ticket/seat_F.png',iconAct:'/upload/train_ticket/seat_act_F.png'}]
			    	})
			    this.setListabcdf.push({
			    		left:[
			    			{name:'A',check:false,icon:'/upload/train_ticket/seat_A.png',iconAct:'/upload/train_ticket/seat_act_A.png'},
			    			{name:'B',check:false,icon:'/upload/train_ticket/seat_B.png',iconAct:'/upload/train_ticket/seat_act_B.png'},
			    			{name:'C',check:false,icon:'/upload/train_ticket/seat_C.png',iconAct:'/upload/train_ticket/seat_act_C.png'}],
			    		right:[
			    			{name:'D',check:false,icon:'/upload/train_ticket/seat_D.png',iconAct:'/upload/train_ticket/seat_act_D.png'},
			    			{name:'F',check:false,icon:'/upload/train_ticket/seat_F.png',iconAct:'/upload/train_ticket/seat_act_F.png'}]
			    	})
			});
			let that = this
			// let uniqueArr = that.passengerList.filter((item, index) => that.passengerList.indexOf(item) === index);
			// let uniqueArr = [...new Set(that.passengerList.map(item => JSON.stringify(item)))].map(item => JSON.parse(item));
			let uniqueArr = that.passengerList.reduce((accumulator, currentValue) => {
			  const existing = accumulator.find(item => item.mobile === currentValue.mobile && item.card_no === currentValue.card_no);
			  if (!existing) {
			    accumulator.push(currentValue);
			  }
			  return accumulator;
			}, []);
			that.passengerList = uniqueArr
			if(uniqueArr.length == 1){
				this.setListacf.splice(1);
				this.setListacdf.splice(1);
				this.setListabcdf.splice(1);
			}
			if(this.setListacf.length>2){
				this.setListacf.splice(2);
			}
			if(this.setListacdf.length>2){
				this.setListacdf.splice(2);
			}
			if(this.setListabcdf.length>2){
				this.setListabcdf.splice(2);
			}
			console.log('处理数据',uniqueArr);
			// this.getInsurance()
		},
		onUnload() {
		  uni.$off('childToParent'); // 页面卸载时移除事件监听，避免内存泄漏
		},
		methods: {
			// ============================== 保险start ==============================
			onAgree(index){
				this.isInscheck = index
				this.insurance_id = this.insuranceList[index].id
			},
			// 获取保险列表
			getInsurance(){
				// //api/insurance/getInsurance
				const that = this
				app.get('/api/insurance/getInsurance', {
					type:2
				}, (res)=> {
					if(res.code == 200){
						that.insuranceList = res.data
					}
					
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			onInsurance(){
				uni.navigateTo({
					url:'/shopEx/trainTicket/index/Insurance?insuranceList=' + JSON.stringify(this.insuranceList)
				})
			},
			// ============================== 保险end ==============================
			getPersinfo(){
				const that = this
				app.get('/api/train/getCustomerInfo', {}, (res)=> {
					
					console.log('00000000000',res.data);
					this.userInfo = res.data
					if(res.data.ride_name){
						this.formDate.contact_name = res.data.ride_name
					}
					if(res.data.ride_mobile){
						this.formDate.contact_mobile = res.data.ride_mobile
					}
					
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			goPage(){
				uni.navigateTo({
					url:'/shopEx/trainTicket/index/stopstation'
				})
			},
			// upperberth
			// middleberth
			// lowerberth
			// 选铺信息
			onAdd(item){
				if(item.sleeper_type == 3){
					// 上铺
					if(this.stallsnum == this.passengerList.length){
						return false
					}
					this.upperberth += 1
				}else if(item.sleeper_type == 1){
					// 下铺
					if(this.stallsnum == this.passengerList.length){
						return false
					}
					this.lowerberth += 1
				}else if(item.sleeper_type == 2){
					// 中铺
					if(this.stallsnum == this.passengerList.length){
						return false
					}
					this.middleberth += 1
				}
				
				this.stallsnum = this.upperberth + this.middleberth + this.lowerberth
			},
			onReduce(item){
				if(item.sleeper_type == 3){
					// 上铺
					if(this.upperberth == 0){
						return false
					}
					this.upperberth -= 1
				}else if(item.sleeper_type == 1){
					// 下铺
					if(this.lowerberth == 0){
						return false
					}
					this.lowerberth -= 1
				}else if(item.sleeper_type == 2){
					// 中铺
					if(this.middleberth == 0){
						return false
					}
					this.middleberth -= 1
				}
				this.stallsnum = this.upperberth + this.middleberth + this.lowerberth
			},
			// 点击提交按钮
			onSumbit(){
				// 提交占座
				// let regPho = /^1[3-9]\d{9}$/
				if(this.passengerList.length <= 0){
					uni.showToast({
						title:'请选择乘客！',
						icon:'none'
					})
					return false
				}
				
				let choose_seats = '' //选座信息
				if(this.formDate.contact_name == ''){
					uni.showToast({
						title:'请输入联系人姓名！',
						icon:'none'
					})
					return false
				}
				if(this.formDate.contact_mobile == ''){
					uni.showToast({
						title:'请输入手机号码！',
						icon:'none'
					})
					return false
				}
				// if(regPho.test(this.formDate.contact_mobile) == false){
				// 	uni.showToast({
				// 		title:'手机号码格式不正确！',
				// 		icon:'none'
				// 	})
				// 	return false
				// }
				if(this.chooseList.length != 0){
					this.formDate.is_choose_seats = true
					this.chooseList.forEach((item)=>{
						choose_seats += item.name || ''
					})
					this.formDate.choose_seats = choose_seats
				}else{
					this.formDate.is_choose_seats = false
				}
				this.formDate.train_code = this.detailItem.train_code
				this.formDate.from_station  = this.detailItem.from_station
				this.formDate.to_station = this.detailItem.to_station
				this.formDate.from_date_time = this.detailItem.from_date_time
				this.formDate.to_date_time = this.detailItem.to_date_time
				this.formDate.passengers = this.passengerList
				this.formDate.choose_sleeper = JSON.stringify(this.upperberth) + JSON.stringify(this.middleberth) + JSON.stringify(this.lowerberth)
				this.formDate.order_amount = (this.detailItem.seats[this.seat_index].ticket_price)*this.passengerList.length
				// this.formDate.insurance_id = this.insurance_id
				let that = this
				this.passengerList.forEach((item)=>{
					item.ticket_type = item.passenger_type
					item.seat_type = that.seatInfo.seat_type
					item.country_code = item.country
				})
				// /?s=/ApiTrainTicket/createOrder 创建占座
				console.log(this.formDate);
				// return
				// const that = this
				app.post('/api/train/createOrder', this.formDate, (res) => {
					if (res.code == 200) {
						uni.showToast({
							title:'操作成功！',
							icon:'none'
						})
						setTimeout(()=>{
							uni.navigateTo({
								url:'/shopEx/trainTicket/order/orderDetails?order_no=' + res.data.order_no
							})
						},1000)
						
					} else {
						this.showTostxt = res.message
						this.showTost = true
						setTimeout(()=>{
							this.showTost = false
						},3000)
						return
					}
				}, function(err) {
					console.error('获取配置失败', err)
				})
				
				// formDate:{
				// 	contact_name:'',
				// 	contact_mobile:'',
				// 	train_code:'',
				// 	from_station:'',
				// 	to_station:'',
				// 	from_date_time:'',
				// 	to_date_time:'',
				// 	is_choose_seats:'',
				// 	choose_seats:'',
				// 	choose_sleeper:'',
				// 	is_accept_standing:'',
				// 	passengers:[]
				// }
				
			},
			onSeat(row,ridx,litem,index,name){
				let that = this
				let arrListitem 
				console.log(row,ridx,litem,index,name);
				// return
				
				if(this.seatInfo.seat_type == 1 || this.seatInfo.seat_type == 2){
					// 商务座、特等座 ACF
					if(name === 'left'){
						that.setListacf[ridx].left[index].check = !that.setListacf[ridx].left[index].check
						let obj = {
							'name':(ridx+1) + that.setListacf[ridx].left[index].name,
							'check':that.setListacf[ridx].left[index].check,
							'index':index,
							'ridx':ridx,
							'posName':name
						}
						arrListitem = obj
					}else{
						that.setListacf[ridx].right[index].check = !that.setListacf[ridx].right[index].check
						let obj = {
							'name':(ridx+1) + that.setListacf[ridx].right[index].name,
							'check':that.setListacf[ridx].right[index].check,
							'index':index,
							'ridx':ridx,
							'posName':name
						}
						arrListitem = obj
					}
					if(that.chooseList.length>0){
						for(let i = 0;i<that.chooseList.length;i++){
							if(arrListitem.name === that.chooseList[i].name){
								that.chooseList.splice(i)
							}
						}
					}
					if(that.chooseList.length == that.passengerList.length){
						
						let objs = that.chooseList[that.chooseList.length-1]
						
						
						console.log(that.chooseList[that.chooseList.length-1]);
						that.setListacf[objs.ridx][objs.posName][objs.index].check = false
						console.log('测试',that.setListacf[objs.ridx][objs.posName][objs.index].check);
						that.chooseList.pop()
						// that.chooseList[that.chooseList.length-1].left[obj.index].check = false
					}
					if(arrListitem.check == true){
						that.chooseList.push(arrListitem)
					}
					// console.log('用户选择的座位列表=======',that.chooseList);
				}else if(this.seatInfo.seat_type == 3){
					// 一等座 ACDF
					// if(name === 'left'){
					// 	that.setListacdf[ridx].left[index].check = !that.setListacdf[ridx].left[index].check
					// 	let obj = {
					// 		'name':(ridx+1) + that.setListacdf[ridx].left[index].name,
					// 		'check':that.setListacdf[ridx].left[index].check
					// 	}
					// 	arrList.push(obj)
									
					// }else{
					// 	that.setListacdf[ridx].right[index].check = !that.setListacdf[ridx].right[index].check
					// 	let obj = {
					// 		'name':(ridx+1) + that.setListacdf[ridx].right[index].name,
					// 		'check':that.setListacdf[ridx].right[index].check
					// 	}
					// 	arrList.push(obj)
					// }
					if(name === 'left'){
						that.setListacdf[ridx].left[index].check = !that.setListacdf[ridx].left[index].check
						let obj = {
							'name':(ridx+1) + that.setListacdf[ridx].left[index].name,
							'check':that.setListacdf[ridx].left[index].check,
							'index':index,
							'ridx':ridx,
							'posName':name
						}
						arrListitem = obj
					}else{
						that.setListacdf[ridx].right[index].check = !that.setListacdf[ridx].right[index].check
						let obj = {
							'name':(ridx+1) + that.setListacdf[ridx].right[index].name,
							'check':that.setListacdf[ridx].right[index].check,
							'index':index,
							'ridx':ridx,
							'posName':name
						}
						arrListitem = obj
					}
					if(that.chooseList.length>0){
						for(let i = 0;i<that.chooseList.length;i++){
							if(arrListitem.name === that.chooseList[i].name){
								that.chooseList.splice(i)
							}
						}
					}
					if(that.chooseList.length == that.passengerList.length){
						
						let objs = that.chooseList[that.chooseList.length-1]
						
						
						console.log(that.chooseList[that.chooseList.length-1]);
						that.setListacdf[objs.ridx][objs.posName][objs.index].check = false
						console.log('测试',that.setListacdf[objs.ridx][objs.posName][objs.index].check);
						that.chooseList.pop()
						// that.chooseList[that.chooseList.length-1].left[obj.index].check = false
					}
					if(arrListitem.check == true){
						that.chooseList.push(arrListitem)
					}
					
				}else if(this.seatInfo.seat_type == 4){
					// 二等座 ABCDF
					// if(name === 'left'){
					// 	that.setListabcdf[ridx].left[index].check = !that.setListabcdf[ridx].left[index].check
					// 	let obj = {
					// 		'name':(ridx+1) + that.setListabcdf[ridx].left[index].name,
					// 		'check':that.setListabcdf[ridx].left[index].check
					// 	}
					// 	arrList.push(obj)
									
					// }else{
					// 	that.setListabcdf[ridx].right[index].check = !that.setListabcdf[ridx].right[index].check
					// 	let obj = {
					// 		'name':(ridx+1) + that.setListabcdf[ridx].right[index].name,
					// 		'check':that.setListabcdf[ridx].right[index].check
					// 	}
					// 	arrList.push(obj)
					// }
					if(name === 'left'){
						that.setListabcdf[ridx].left[index].check = !that.setListabcdf[ridx].left[index].check
						let obj = {
							'name':(ridx+1) + that.setListabcdf[ridx].left[index].name,
							'check':that.setListabcdf[ridx].left[index].check,
							'index':index,
							'ridx':ridx,
							'posName':name
						}
						arrListitem = obj
					}else{
						that.setListabcdf[ridx].right[index].check = !that.setListabcdf[ridx].right[index].check
						let obj = {
							'name':(ridx+1) + that.setListabcdf[ridx].right[index].name,
							'check':that.setListabcdf[ridx].right[index].check,
							'index':index,
							'ridx':ridx,
							'posName':name
						}
						arrListitem = obj
					}
					if(that.chooseList.length>0){
						for(let i = 0;i<that.chooseList.length;i++){
							if(arrListitem.name === that.chooseList[i].name){
								that.chooseList.splice(i)
							}
						}
					}
					if(that.chooseList.length == that.passengerList.length){
						
						let objs = that.chooseList[that.chooseList.length-1]
						
						
						console.log(that.chooseList[that.chooseList.length-1]);
						that.setListabcdf[objs.ridx][objs.posName][objs.index].check = false
						console.log('测试',that.setListabcdf[objs.ridx][objs.posName][objs.index].check);
						that.chooseList.pop()
						// that.chooseList[that.chooseList.length-1].left[obj.index].check = false
					}
					if(arrListitem.check == true){
						that.chooseList.push(arrListitem)
					}
				}
				
			},
			// 点击移除乘客
			onRemove(index){
				this.passengerList.splice(index,1)
			},
			onAddpress(){
				uni.navigateTo({
					url:'/shopEx/trainTicket/index/passengerList'
				})
			},
			
			onBack(){
				console.log('00000000');
				uni.navigateBack()
			},
		}
	}
</script>

<style lang="scss" scoped>
	.flex{
		display: flex;
		align-items: center;
	}
	.col1{color: #212121;}
	.col2{color: #999999;}
	.col3{color: #016FF7 !important;}
	
	.to_login{
		position: relative;
		.tost_box{
			position: fixed;
			top: 0;
			bottom: 0;
			right: 0;
			left: 0;
			margin: auto;
			width: 50%;
			height: fit-content;
			background-color: rgba(0, 0, 0, 0.8);
			color: #fff;
			font-size: 26rpx;
			padding: 20rpx;
			border-radius: 16rpx;
			z-index: 10;
			display: flex;
			justify-content: center;
			align-items: center;
			word-wrap: break-word;
			word-break: break-all;
		}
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
			text{
				color: #ffffff;
				font-size: 30rpx;
				width: 100%;
				height: 90rpx;
				justify-content: center;
				border-radius: 382rpx;
				opacity: 1;
				padding: 16rpx 30rpx;
				background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
			}
		}
		.ticket_info{
			padding: 30rpx 30rpx;
			position: relative;
			z-index: 1;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
			.coupon_box{
				justify-content: space-between;
				color: #212121;
				font-size: 28rpx;
				.coupon_left{
					
				}
				.coupon_right{
					image{
						width: 14rpx;
						height: 24rpx;
						margin-left: 16rpx;
					}
				}
			}
			
			.info_item{
				width: 100%;
				border-radius: 16rpx;
				opacity: 1;
				background: #ffffff;
				margin-bottom: 20rpx;
				padding: 30rpx 20rpx;
				.insurance_list{
					padding-top: 24rpx;
					.active_I{
						border: 2rpx solid #016ff7;
					}
					.list_item{
						flex-direction: column;
						justify-content: center;
						image{
							width: 40rpx;
							height: 40rpx;
						}
						text:nth-child(1){font-size: 28rpx;}
						text:nth-child(2){font-size: 24rpx;padding: 16rpx 0;}
						width: 30%;
						// height: 160rpx;
						border-radius: 12rpx;
						opacity: 1;
						background: #f7f7f7;
						padding:20rpx 0;
						margin-right: 34rpx;
					}
					.list_item:nth-last-child(1){
						margin-right: 0 !important;
					}
				}
				.item_title{
					width: 320rpx;
					height: 44rpx;
					border-radius: 88rpx;
					opacity: 1;
					background: #f0f8ff;
					color: #016ff7;
					font-size: 24rpx;
					justify-content: center;
					margin-bottom: 20rpx;
				}
				.item_line1{
					justify-content: space-between;
					margin-bottom: 24rpx;
					border-bottom: 2rpx solid #F7F7F7;
					padding-bottom: 20rpx;
					.line_time{
						text{
							 color: #212121 !important;
							 font-size: 22rpx !important;
						}
						image{
							width: 132rpx;
							height: 34.8rpx;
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
			}
			.votes_info{
				color: #999999;
				font-size: 26rpx;
				text:nth-child(2){
					padding: 0 40rpx;
				}
			}
			
			.info_title{
				color: #212121;
				font-size: 30rpx;
				font-weight: bold;
				margin-bottom: 32rpx;
			}
			.pas_senger{
				.pas_item{
					border-bottom: 2rpx solid #F7F7F7;
					padding-bottom: 24rpx;
					margin-bottom: 24rpx;
					image{
						width: 36rpx;
						height: 36rpx;
						margin-right: 20rpx;
					}
					.pas_item_right{
						.right_line1{
							margin-bottom: 22rpx;
							text:nth-child(1){
								color: #212121;
								font-size: 28rpx;
								font-weight: bold;
								margin-right: 12rpx;
							}
							text:nth-child(2){
								width: 82rpx;
								height: 32rpx;
								border-radius: 4rpx;
								opacity: 1;
								border: 1.4rpx solid #eeeeee;
								color: #999999;
								font-size: 22rpx;
								justify-content: center;
							}
						}
						.right_line2{
							color: #999999;
							font-size: 26rpx;
							text:nth-child(1){
								margin-right: 20rpx;
							}
						}
					}
					
				}
				
			}
			.add_pas{
				width: 100%;
				justify-content: center;
				image{
					width: 32rpx;
					height: 32rpx;
					margin-right: 10rpx;
				}
				text{
					color: #016ff7;
					font-size: 30rpx;
					font-weight: 500;
				}
			}
			.contact_form:nth-last-child(1){
				margin-bottom: 0 !important;
				border-bottom: 0 !important;
				padding-bottom:0 !important;
			}
			.contact_form{
				padding-bottom: 20rpx;
				margin-bottom: 20rpx;
				border-bottom: 2rpx solid #F7F7F7;
				.form_left{
					margin-right: 44rpx;
					color: #212121;
					font-size: 28rpx;
					text:nth-child(2){
						color:#E61C2C;
					}
				}
				.form_right{}
			}
			.shop_service{
				justify-content: space-between;
				text:nth-child(1){
					color: #212121;
					font-size: 30rpx;
					font-weight: bold;
				}
				text:nth-child(2){
					color: #999999;
					font-size: 24rpx;
				}
			}
			.shop_service_ins{
				 color: #999999;
				 font-size: 22rpx;
				 margin: 20rpx 0 30rpx 0;
			}
			.spread_box{
				.choose_spr:nth-last-child(1){
					margin-bottom: 0rpx !important;
				}
				.choose_spr{
					justify-content: space-between;
					margin-bottom: 30rpx;
					.spr_left{
						color: #212121;
						font-size: 28rpx;
					}
					.spr_right{
						text{
							width: 86rpx;
							height: 48rpx;
							opacity: 1;
							border: 1rpx solid #eeeeee;
							color: #212121;
							font-size: 28rpx;
							justify-content: center;
						}
						image{
							width: 48rpx;
							height: 48rpx;
						}
					}
				}
				
			}
			
			.seat_box{
				justify-content: space-around;
				flex-direction: column;
				margin-top: 26rpx;
				view{
					justify-content: space-between;width: 100%;margin-bottom: 20rpx;
				}
				image{
					width: 56rpx;
					height: 56rpx;
				}
			}
		}
	
	}

</style>
