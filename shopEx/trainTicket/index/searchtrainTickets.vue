<template>
	<view class="query_page">
		<!-- 头部信息 -->
		<view class="query_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img.png'" mode="" class="top_img"></image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				<text class="flex">{{formDate.from_station}}-{{formDate.to_station}}</text>
			</view>
			<!-- 日历 -->
			<view class="view_calendar flex">
				<text @click="goBefore">前一天</text>
				<view class="calendar_box flex" @click="onOpen">
					<text class="flex">{{formDate.from_date}}</text>
					<text class="flex">{{theWeek}}</text>
					<image :src="imgUrl + '/upload/train_ticket/icon_8.png'" mode=""></image>
				</view>
				<text @click="goAfter">后一天</text>
			</view>
		</view>
		<view class="content_box" :style="'margin-top:' +headHeigth+'px;margin-bottom:'+bottomHeight+'px;'">
			<view class="list_null flex" v-if="trainLines.length<=0">
				<image :src="imgUrl + '/upload/train_ticket/img_null.png'" mode="widthFix"></image>
				<text>没有车次</text>
			</view>
			<view class="ticket_list" v-else>
				<view class="list_item" v-for="(item,index) in trainLines" :key="index" @click="goPage(item)">
					<view class="item_line1 flex">
						<view class="flex line_view">
							<text class="text_time">{{item.from_time}}</text>
							<view class="flex">
								<image :src="imgUrl + '/upload/train_ticket/icon_2.png'" mode=""></image>
								<text class="text_name">{{item.from_station}}</text>
							</view>
						</view>
						<view class="flex line_view line_time">
							<text>{{item.run_time}}</text>
							<image :src="imgUrl + '/upload/train_ticket/icon_f.png'" mode=""></image>
							<text>{{item.train_code}}</text>
						</view>
						<view class="flex line_view">
							<text class="text_time">{{item.to_time}}</text>
							<view class="flex">
								<image :src="imgUrl + '/upload/train_ticket/icon_3.png'" mode=""></image>
								<text class="text_name">{{item.to_station}}</text>
							</view>
						</view>
						<view class="flex line_view line_prc">
							<text class="color_1 font_1">￥</text>
							<text class="color_1 font_2">{{item.seats[0].ticket_price}}</text>
							<text class="color_2 font_1">起</text>
						</view>
					</view>
					<view class="item_line2 flex">
						<view class="flex" v-for="(itemS,indexS) in item.seats" :key="indexS">
							<text>{{itemS.seat_type_name}}：</text>
							<text class="color_2" v-if="itemS.left_ticket_num == 0">无</text>
							<text class="color_1" v-else>{{itemS.left_ticket_num>0?'有票':''}}</text>
						</view>
						<!-- <view class="flex">
							<text>二等座：</text>
							<text class="color_1">有票</text>
						</view>
						<view class="flex">
							<text>一等座：</text>
							<text class="color_2">无</text>
						</view>
						<view class="flex">
							<text>商务座：</text>
							<text class="color_1">20张</text>
						</view> -->
					</view>
				</view>
			</view>
		</view>
		
		
		
		
		<!-- 底部筛选 -->
		<view class="bottom_filte flex">
			<view class="flex" @click="onPopup">
				<image v-if="trains_type.length > 0 || from_time.length > 0 || to_time.length > 0 || keyword_from_station.length > 0 || keyword_to_station.length > 0" :src="imgUrl + '/upload/train_ticket/icon_act_4.png'" mode=""></image>
				<image v-else :src="imgUrl + '/upload/train_ticket/icon_4.png'" mode=""></image>
				<text :class="trains_type.length > 0 || from_time.length > 0 || to_time.length > 0 || keyword_from_station.length > 0 || keyword_to_station.length > 0?'active':''">筛选</text>
			</view>
			<view class="flex" @click="onChange(0)">
				<image :src="imgUrl + '/upload/train_ticket/icon_5.png'" mode="" v-if="act_5 == false"></image>
				<image :src="imgUrl + '/upload/train_ticket/icon_act_5.png'" mode="" v-else></image>
				<text :class="act_5 == true?'active':''">发时最晚</text>
			</view>
			<view class="flex" @click="onChange(1)">
				<image :src="imgUrl + '/upload/train_ticket/icon_6.png'" mode="" v-if="act_6 == false"></image>
				<image :src="imgUrl + '/upload/train_ticket/icon_act_6.png'" mode="" v-else></image>
				<text :class="act_6 == true?'active':''">耗时最长</text>
			</view>
			<view class="flex" @click="onChange(2)">
				<image :src="imgUrl + '/upload/train_ticket/icon_7.png'" mode="" v-if="act_7 == false"></image>
				<image :src="imgUrl + '/upload/train_ticket/icon_act_7.png'" mode="" v-else></image>
				<text :class="act_7 == true?'active':''">价格最高</text>
			</view>
		</view>
		
		<uni-calendar ref="calendar" class="uni-calendar--hook" :clear-date="true" :date="info.date" :insert="info.insert" :lunar="info.lunar" :startDate="info.startDate"
				 :endDate="info.endDate" :range="info.range" @confirm="confirm" @close="close"/>
				 
				 
		<!-- 筛选弹出框 -->
		<uni-popup ref="popup" type="bottom" border-radius="10px 10px 0 0">
			<view class="popup_box">
				<view class="box_title flex">
					<text @click="onClear">清空</text>
					<text>筛选</text>
					<text @click="onConfirm">确定</text>
				</view>
				<scroll-view scroll-y="true" class="popup_cont">
				    <view >
				    	<!-- 车型选择 -->
				    	<view class="choice_box">
				    		<view class="title_box">车型选择</view>
				    		<view class="flex list_view">
				    			<text class="flex" :class="item.check == true?'active':''" v-for="(item,index) in modelList" :key="index" @click.stop="onChooseModel(item,index)">{{item.name}}</text>
				    		</view>
				    	</view>
				    	<!-- 出发时间 -->
				    	<view class="choice_box">
				    		<view class="title_box">出发时间</view>
				    		<view class="flex list_view">
				    			<text class="flex" :class="item.check == true?'active':''" v-for="(item,index) in Departuretime" :key="index" @click.stop="onChooseFromtime(item,index)">{{item.text}}</text>
				    		</view>
				    	</view>
				    	<!-- 到达时间 -->
				    	<view class="choice_box">
				    		<view class="title_box">到达时间</view>
				    		<view class="flex list_view">
				    			<text class="flex" :class="item.check == true?'active':''" v-for="(item,index) in arrivaltime" :key="index" @click.stop="onChooseEndtime(item,index)">{{item.text}}</text>
				    		</view>
				    	</view>
				    	<!-- 出发车站 -->
				    	<view class="choice_box">
				    		<view class="title_box">出发车站</view>
				    		<view class="flex station_view">
				    			<text class="flex" :class="item.check == true?'active':''" v-for="(item,index) in departurestation" :key="index" @click.stop="onChoosedepar(item,index)">{{item.name}}</text>
				    		</view>
				    	</view>
				    	<!-- 到达车站 -->
				    	<view class="choice_box">
				    		<view class="title_box">到达车站</view>
				    		<view class="flex station_view">
				    			<text class="flex" :class="item.check == true?'active':''" v-for="(item,index) in arrivestation" :key="index" @click.stop="onChoosearrive(item,index)">{{item.name}}</text>
				    		</view>
				    	</view>
				    </view>
				</scroll-view>

				
				
			</view>
		</uni-popup>
	</view>
</template>

<script>
	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	import { formatDate } from '@/utils/dateUtil';
	export default {
		data() {
			const currentDate = this.getDate({
				format: true
			})
			return {
				from_date:currentDate,
				imgUrl: baseURL,
				showCalendar: false,
				headHeigth:'',//'发时最晚','耗时最长','价格最高'
				bottomHeight:'',
				act_5:false,
				act_6:false,
				act_7:false,//'高铁（G/C）','动车（D）','普通（Z/T/K）','其他（Y/L等）'
				modelList:[
					{'type':'1','name':'高铁（G）',check:false},
					{'type':'2','name':'动车（D）',check:false},
					{'type':'345','name':'普通（Z/T/K）',check:false},
					{'type':'99','name':'其他（C/Y/L等）',check:false}
				],//'早上00:00-06:00','上午06:00-12:00','下午12:00-18:00','晚上18:00-24:00'
				Departuretime:[
					{'value':'00:00-06:00','text':'早上00:00-06:00',check:false},
					{'value':'06:00-12:00','text':'上午06:00-12:00',check:false},
					{'value':'12:00-18:00','text':'下午12:00-18:00',check:false},
					{'value':'18:00-24:00','text':'晚上18:00-24:00',check:false}
				],
				arrivaltime:[
					{'value':'00:00-06:00','text':'早上00:00-06:00',check:false},
					{'value':'06:00-12:00','text':'上午06:00-12:00',check:false},
					{'value':'12:00-18:00','text':'下午12:00-18:00',check:false},
					{'value':'18:00-24:00','text':'晚上18:00-24:00',check:false}
				],
				departurestation:[],
				arrivestation:[],
				formDate:'',
				trainLines:[],
				theWeek:'',
				isClick:false,//防抖
				trains_type:[],
				from_time:[],
				to_time:[],
				keyword_from_station:[],//出发站
				keyword_to_station:[],//终点站
				from_station_type:'',//1=发车最早，2=发车最晚
				run_time_type:'',//1=历时最长，2=历时最短
				ticket_price_type:'',//1=价格最高，2=价格最低
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			//#ifdef MP-WEIXIN
			uni.createSelectorQuery().select('.query_header').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
			uni.createSelectorQuery().select('.bottom_filte').boundingClientRect(data => {
				this.bottomHeight = data.height
				console.log(data)
			}).exec()
			//#endif
		},
		onLoad(option) {
			console.log(JSON.parse(option.formDate));
			this.formDate = JSON.parse(option.formDate)
			
			if(this.formDate.trains_type == 1){
				this.trains_type.push(this.modelList[0].type)
				this.trains_type.push(this.modelList[1].type)
				this.modelList[0].check = true
				this.modelList[1].check = true
			}
		},
		onShow() {
			if(this.formDate.theWeek != ''){
				this.theWeek = this.formDate.theWeek
			}else{
				// 获取当前日期
				let currentDate = new Date();
				// 星期数组
				let weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
				// 获取星期
				let weekDay = currentDate.getDay();
				// 打印星期
				this.theWeek = weekDays[weekDay]
			}
			
			this.geTicket()
		},
		methods: {
			// 点击清空按钮
			onClear(){
				this.trains_type = []
				this.from_time = []
				this.to_time = []
				this.keyword_from_station = []
				this.keyword_to_station = []
				this.modelList.forEach((item)=>{
					item.check = false
				})
				this.Departuretime.forEach((item)=>{
					item.check = false
				})
				this.arrivaltime.forEach((item)=>{
					item.check = false
				})
				this.departurestation.forEach((item)=>{
					item.check = false
				})
				this.arrivestation.forEach((item)=>{
					item.check = false
				})
				// 弹框关闭
				this.$refs.popup.close()
				this.geTicket()
			},
			// 车型选择
			onChooseModel(item,index){
				this.modelList[index].check = !this.modelList[index].check
			},
			// 出发时间
			onChooseFromtime(item,index){
				this.Departuretime[index].check = !this.Departuretime[index].check
			},
			// 到达时间
			onChooseEndtime(item,index){
				this.arrivaltime[index].check = !this.arrivaltime[index].check
			},
			// 出发站
			onChoosedepar(item,index){
				this.departurestation[index].check = !this.departurestation[index].check
			},
			// 到达站
			onChoosearrive(item,index){
				this.arrivestation[index].check = !this.arrivestation[index].check
			},
			// 筛选点击确定
			onConfirm(){
				let that = this
				this.trains_type = []
				this.from_time = []
				this.to_time = []
				this.keyword_from_station = []
				this.keyword_to_station = []
				// 车型
				this.modelList.forEach((item)=>{
					if(item.check == true){
						if(item.type == '345'){
							let arr = item.type.match(/./g); // 使用正则匹配每个字符
							for(let i = 0;i<arr.length;i++){
								that.trains_type.push(arr[i])
							}
							return
						}
						that.trains_type.push(item.type)
					}
					
				})
				// 出发时间
				this.Departuretime.forEach((item)=>{
					if(item.check == true){
						that.from_time.push(item.value)
					}
				})
				// 到达时间
				this.arrivaltime.forEach((item)=>{
					if(item.check == true){
						that.to_time.push(item.value)
					}
				})
				// 出发站
				this.departurestation.forEach((item)=>{
					if(item.check == true){
						that.keyword_from_station.push(item.name)
					}
				})
				// 到达站
				this.arrivestation.forEach((item)=>{
					if(item.check == true){
						that.keyword_to_station.push(item.name)
					}
				})
				// 弹框关闭
				this.$refs.popup.close()
				this.geTicket()
			},
			
			
			
			
			// 判断传入日期是否为今天
			isToday(targetDate) {
			    // 获取当前日期
			    const today = new Date();
			    
			    // 处理传入的目标日期（支持时间戳、日期字符串或Date对象）
			    const inputDate = new Date(targetDate);
			    
			    // 比较年、月、日是否完全相同
			    return (
			        inputDate.getFullYear() === today.getFullYear() &&
			        inputDate.getMonth() === today.getMonth() &&
			        inputDate.getDate() === today.getDate()
			    );
			},

			
			
			// 切换到前一天
			goBefore() {
				const testDate1 = new Date();  // 当前日期（应为true）
				const testDate2 = new Date(this.formDate.from_date);  // 过去日期（应为false）
				
				console.log(this.isToday(testDate1));  // 输出: true
				console.log(this.isToday(testDate2));  // 输出: false
				
				if(this.isToday(testDate2) == true){
					uni.showToast({
						title:'出发日期不能小于当前日期!',
						icon:'none'
					})
					return 
				}
				if(this.isClick != true){
					// 获取当前日期
					let currentDay = new Date(this.formDate.from_date);
					// 星期数组
					let weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
					// 获取星期
					let weekDay = currentDay.getDay();
					// 打印星期
					this.theWeek = weekDays[weekDay-1]
					
					
					const oneDay = 1000 * 60 * 60 * 24; // 一天的毫秒数
					const timestamp = new Date(this.formDate.from_date).getTime(); // 获取当前时间戳
					const before = timestamp - oneDay; // 计算前一天的毫秒数
					let currentDate = new Date(before); // 更新响应式日期变量
					const dateObj = new Date(currentDate);
					this.formDate.from_date = formatDate(dateObj)
					// 转换为不同格式
					console.log('获取前一天',weekDay);          
					
					this.isClick = true
					this.geTicket()
				}
				
			},
			// 切换到后一天
			goAfter() {
				if(this.isClick != true){
					// 获取当前日期
					let currentDay = new Date(this.formDate.from_date);
					// 星期数组
					let weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
					// 获取星期
					let weekDay = currentDay.getDay();
					// 打印星期
					this.theWeek = weekDays[weekDay+1]
					const oneDay = 1000 * 60 * 60 * 24; // 一天的毫秒数
					const timestamp = new Date(this.formDate.from_date).getTime(); // 获取当前时间戳
					const before = timestamp + oneDay; // 计算前一天的毫秒数
					let currentDate = new Date(before); // 更新响应式日期变量
					const dateObj = new Date(currentDate);
					this.formDate.from_date = formatDate(dateObj)
					// 转换为不同格式
					console.log('获取后一天',weekDay);          
					
					this.isClick = true
					this.geTicket()
				}
				
			},
			// 返回
			onBack(){
				uni.navigateBack()
			},
			// 查询车票 ApiTrainTicket/queryLeftTicket
			geTicket(){
				this.departurestation = []
				this.arrivestation = []
				uni.showLoading({
					title:'加载中...'
				})
				const that = this
				this.formDate.trains_type = this.trains_type
				this.formDate.from_time = this.from_time
				this.formDate.to_time = this.to_time
				this.formDate.keyword_from_station = this.keyword_from_station
				this.formDate.keyword_to_station = this.keyword_to_station
				this.formDate.from_station_type = this.from_station_type 
				this.formDate.run_time_type = this.run_time_type 
				this.formDate.ticket_price_type = this.ticket_price_type 
				app.post('/api/train/queryLeftTicket', this.formDate, (res)=> {
					console.log('00000000000000000',res);
					if(res.code == 200){
						this.trainLines = res.data.train_lines
						console.log(res.data.train_lines);
						let keyword_from_station = res.data.keyword_from_station
						let keyword_to_station = res.data.keyword_to_station
						
						
						keyword_from_station.forEach((item)=>{
							let obj = {'name':item,'check':false}
							that.departurestation.push(obj)
						})
						keyword_to_station.forEach((item)=>{
							let obj = {'name':item,'check':false}
							that.arrivestation.push(obj)
						})
						
						
						
						
					}else{
						uni.showToast({
							title:res.message,
							icon:'none'
						})
						return
					}
					this.isClick = false
					uni.hideLoading()
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			goPage(item){
				uni.navigateTo({
					url:'/shopEx/trainTicket/index/trainumdetails?item=' + JSON.stringify(item) + '&theWeek=' + this.theWeek + '&from_date=' + this.formDate.from_date
				})
			},
			// 点击筛选按钮
			onPopup(){
				this.$refs.popup.open()
			},
			onChange(index){
				if(index == 0){
					this.act_5 = !this.act_5
					this.act_6 = false
					this.act_7 = false
					if(this.act_5 == true){
						this.from_station_type = 2
						this.run_time_type = ''
						this.ticket_price_type = ''
					}else{
						this.from_station_type = ''
					}
				}else if(index == 1){
					this.act_6 = !this.act_6
					this.act_5 = false
					this.act_7 = false
					if(this.act_6 == true){
						this.run_time_type = 2
						this.from_station_type = ''
						this.ticket_price_type = ''
					}else{
						this.run_time_type = ''
					}
				}else if(index == 2){
					this.act_7 = !this.act_7
					this.act_6 = false
					this.act_5 = false
					this.run_time_type = ''
					this.from_station_type = ''
					if(this.act_7 == true){
						this.ticket_price_type = 1
					}else if(this.act_7 == false){
						this.ticket_price_type = 2
					}
				}
				// 弹框关闭
				this.geTicket()
			},
			onOpen() {
				this.$refs.calendar.open()
			},
			// 点击日历
			onOpencalendar() {
				this.$refs.calendar.open()
			},
			close(){
				console.log('弹窗关闭');
			},
			confirm(e) {
				this.from_date = e.fulldate
				this.theWeek = e.lunar.ncWeek
				console.log('confirm 返回:', e.lunar.ncWeek)
				this.formDate.from_date = e.fulldate
				
				this.theWeek = e.lunar.ncWeek
				this.geTicket()
				
			},
			getDate(type) {
				const date = new Date();
				let year = date.getFullYear();
				let month = date.getMonth() + 1;
				let day = date.getDate();
				
				if (type === 'start') {
					year = year - 10;
				} else if (type === 'end') {
					year = year + 10;
				}
				month = month > 9 ? month : '0' + month;
				day = day > 9 ? day : '0' + day;
				return `${year}-${month}-${day}`;
			}
		}
	}
</script>

<style lang="scss" scoped>
	view{
		box-sizing: border-box;
	}
	.flex{
		display: flex;
		align-items: center;
	}
	.query_page{
		.query_header{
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
				height: 100%;
				z-index: 0;
			}
			.view_calendar{
				position: relative;
				z-index: 1;
				padding:30rpx;
				text{
					color: #ffffff;
					font-size: 28rpx;
				}
				justify-content: space-between;
				.calendar_box{
					width: 300rpx;
					height: 52rpx;
					border-radius: 8rpx;
					opacity: 1;
					background: #ffffff;
					justify-content: space-between;
					padding: 0 20rpx;
					text{
						color: #016ff7 !important;
						font-size: 26rpx !important;
					}
					image{
						width: 28rpx;
						height: 28rpx;
					}
				}
			}

		}
		
		.content_box{
			padding: 20rpx 30rpx;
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
			.ticket_list{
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
							width: 25%;
							flex-direction: column;
							justify-content: center;
						}
						.line_prc{
							flex-direction: inherit !important;
							align-items: flex-end !important;
							text:nth-child(2){
								margin: 0 4rpx;
							}
							.color_1{
								color: #FF8812;
							}
							.color_2{
								color: #212121;
							}
							.font_1{
								 font-size: 28rpx;
							}
							.font_2{
								 font-size: 40rpx;
							}
						}
					}
					.item_line2{
						overflow: visible;
						overflow-y: scroll;
						view{
							white-space: nowrap;
							margin-right: 35rpx;
							font-size: 22rpx;
							text:nth-child(1){
								color: #212121;
								font-weight: 500;
							}
							.color_1{
								color: #016ff7;
							}
							.color_2{
								color: #999999;
							}
						}
						
					}
				}
			}
		}
		.bottom_filte{
			width: 100%;
			height: 92rpx;
			opacity: 1;
			background: #ffffff;
			padding: 30rpx;
			justify-content: space-between;
			position: fixed;
			left: 0;
			bottom:0;
			image{
				width: 30rpx;
				height: 30rpx;
				margin-right: 8rpx;
			}
			text{
				color: #212121;
				font-size: 26rpx;
			}
			.active{
				color: #016FF7 !important;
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
		.popup_cont{
			// -webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
			// overflow-y: scroll;
			max-height: 50vh;
		}
		.box_title{
			justify-content: space-between;
			color: #212121;
			font-size: 28rpx;
			color: #212121;
			text:nth-child(2){
				font-size: 30rpx !important;
				font-weight: bold;
			}
			text:nth-child(3){
				color: #016FF7 !important;
			}
		}
		.choice_box{
			margin-top: 40rpx;
			.title_box{
				color: #212121;
				font-size: 28rpx;
				margin-bottom: 18rpx;
			}
			.station_view{
				flex-wrap: wrap;
				.active{
					background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%) !important;
					color: #FFFFFF !important;
				}
				text{
					width: 31%;
					height: 60rpx;
					border-radius: 8rpx;
					background: #f7f7f7;
					color: #666666;
					margin-right: 20rpx;
					justify-content: center;
					margin-bottom: 20rpx;
				}
				text:nth-child(3n){
					margin-right: 0 !important;
				}
			}
			.list_view{
				flex-wrap: wrap;
				.active{
					background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%) !important;
					color: #FFFFFF !important;
				}
				text{
					width: 48%;
					height: 60rpx;
					border-radius: 8rpx;
					background: #f7f7f7;
					color: #666666;
					margin-right: 20rpx;
					justify-content: center;
					margin-bottom: 20rpx;
				}
				text:nth-child(2n){
					margin-right: 0 !important;
				}
			}
		}
		
	}
	
	
	
	
	
	
	
	}
	
</style>
