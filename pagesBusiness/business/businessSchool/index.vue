<template>
    <view class="business-school">
        <view class="header" :style="{ backgroundImage: 'url(' + baseURL + '/business/image/business/shop-header.png)', backgroundSize: 'cover', backgroundRepeat: 'no-repeat' }">
            <customNav :title="title" :isShowBack="isShowBack" :titleColor="'#212121'">
            </customNav>
            <view class="header-content" v-if="false">
                <view class="header-content-left" @click="goToFirstGold">
                    <text class="header-title">新手第一金</text>
                    <text class="header-title-sub">如何赚取第一金</text>
                    <image :src="baseURL + '/business/image/business/redEnvelope.png'" mode="aspectFill"></image>
                </view>
                <view class="header-content-right">
                    <view @click="goToFirstGold">
                        <view>
                            <text class="header-title">大咖讲坛</text>
                            <text class="header-title-sub color-orange">每天进步一点</text>
                        </view>
                        <image :src="baseURL + '/business/image/business/microphone.png'" mode="aspectFill"></image>
                    </view>
                    <view @click="goToFirstGold">
                        <view>
                            <text class="header-title">推广达人</text>
                            <text class="header-title-sub color-yellow">查看推广方法</text>
                        </view>
                        <image :src="baseURL + '/business/image/business/broadcast.png'" mode="aspectFill"></image>
                    </view>
                </view>
            </view>
			<view class="shop-banner">
				<image :src="baseURL + '/business/image/business/shop-banner.png'" mode=""></image>
			</view>
        </view>
        <view class="content">
            <view class="content-title">
                <view class="content-title-item" :class="{'content-title-item-active': shopTabActive == item.value}" v-for="item in tabsList" :key="item.value" @click="onShopTabChange(item.value)">{{ item.title }}</view>
            </view>
            <transition name="fade-tab" mode="out-in">
                <view class="content-list" :key="shopTabActive">
                    <view class="content-item" v-for="(item,index) in tasks" :key="index">
                        <view class="content-item-left">
                            <view class="content-item-left-img">
                                <image :src="baseURL + '/business/image/business/shop-icon.png'" mode="scaleToFill" />
                            </view>
                            <view class="content-item-left-text">
                                <text class="fs-28">{{item.task_name}}</text>
                                <text class="color-999 fs-24">{{item.task_describe}}</text>
                            </view>
                        </view>
                        <view class="content-item-right btn-primary" :class="{'disabled':item.status_code!=1}" @click="onTaskClick(item)">{{item.status_code!=1?item.progress_count+'/'+item.cycle_count:item.display_status}}</view>
                    </view>
                </view>
            </transition>
        </view>
        <view class="popup-content" v-if="popup.showPopup" :style="{ backgroundImage: 'url(' + baseURL + '/business/image/business/schoolpopbg.png)', backgroundSize: 'cover', backgroundRepeat: 'no-repeat' }">
            <view class="popup-title" style="justify-content: center;">
                <text class="popup-title-text">领取成功</text>
                <text class="popup-title-subtext" v-if="popup.reward_content">恭喜获得</text>
                <text class="popup-title-subtext reward-content">{{popup.reward_content||''}}</text>
                       <view class="popup-action" @click="popupHandle">我知道了</view>

            </view>
        </view>
        
        <!-- <view>
            <view class="advertising_space color_2" v-for="(item,index) in advertInfo" :key="index" v-if="item.type == 2">
                <ad :unit-id="item.advert_id" class="ad-rewarded" @error="onAdError"></ad>
            </view>
        </view> -->
        <view v-if="isShowTabbar!='false'">
            <tabbar :current="currentTab" @change="onTabChange"></tabbar>
        </view>
        <!-- 悬浮按钮 -->
        <fab></fab>
    </view>
</template>
<script>
import customNav from '../../components/customNav/index.vue'
import tabbar from '../../components/tabbar/tabbar.vue'
import fab from '../../components/fab/index.vue'
import {baseURL} from '../../utils/index.js'
import {taskClaim} from '../../api/business.js'
import {rewardType} from '../../utils/postCommonData.js'
const app = getApp();
export default {
    name: 'BusinessSchool',
    components: {
        customNav,
        tabbar,
        fab
    },
    data() {
        return {
            baseURL: baseURL,
            rewardType: rewardType,
            title: '商学院',
            currentTab: 1,
            disabled: true,
            isShowBack: false,
            isShowTabbar: true,
            tasks: [],
            loadingTasks: false,
            shopTabActive: 1,
            tabsList:[
            {title:'新手任务',value:1},
            {title:'门店任务',value:2},
            {title:'品创任务',value:3},
            ],
            advertInfo: [], // 广告配置数组，初始化为空数组
            popup: {
                showPopup: false,
                number: 0
            }
        }
    },
    onLoad(options) {
        this.$nextTick(() => {
            if (options) {
                this.isShowBack = options.isShowBack
                this.isShowTabbar = options.isShowTabbar
            }  
        })
    },
    onShow() {
        this.getTaskList()
        this.getadvertConfig()
    },
    // 下拉刷新处理
    onPullDownRefresh() {
        if (this.loadingTasks) return;
        this.getTaskList(true);
    },
    methods: {
        // 获取广告id /api/app/advertConfig
			getadvertConfig() {
				var that = this;
				app.get('/api/app/advertConfig', {}, (res) => {
					console.log(res, 'res')
					if (res.code == 200) {
						that.advertInfo = res.data
					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						});
					}
				}, (err) => {
					console.error('获取任务失败', err);
				});
			},
            onAdError(err) {
				console.error('广告加载失败：', err);
				// 错误信息通常包含errCode和errmessage
				let errorMessage = '广告加载失败';
				let errorCode = err.errCode || err.code;
				let errorDetail = err.errmessage || err.message || JSON.stringify(err);

				// 根据错误码提供具体的错误原因
				switch (errorCode) {
					case 1004:
						errorMessage = '广告单元ID无效，请检查配置';
						break;
					case 1005:
						errorMessage = '广告单元ID未审核或已被禁用';
						break;
					case 1006:
						errorMessage = '广告单元ID余额不足';
						break;
					case 1007:
						errorMessage = '广告暂时无法展示，请稍后重试';
						break;
					default:
						errorMessage = `广告加载失败(${errorCode})`;
				}

				// 显示错误信息给用户
				uni.showModal({
					title: '广告加载提示',
					content: errorMessage + '\n' + errorDetail,
					showCancel: false,
					confirmText: '我知道了'
				});

				// 记录到data中，方便调试
				this.adsetError = `错误码: ${errorCode}\n错误详情: ${errorDetail}`;
			},
        onTabChange(index) {
            this.currentTab = index;
        },
        onShopTabChange(value) {
            this.shopTabActive = value;
            this.getTaskList();
        },
        getTaskList(isRefresh = false) {
            if (this.loadingTasks) return;
            this.loadingTasks = true;
            app.get('/api/agent/businessTaskList', { task_type: this.shopTabActive }, (res) => {
                this.loadingTasks = false;
                if (isRefresh) {
                    // 停止下拉刷新动画
                    try { uni.stopPullDownRefresh(); } catch (e) { /* ignore */ }
                }
                if (res && res.code == 200) {
                    this.tasks = res.data || [];
                } else {
                    uni.showToast({ title: (res && res.message) || '获取任务失败', icon: 'none' });
                }
            }, () => {
                this.loadingTasks = false;
                if (isRefresh) {
                    try { uni.stopPullDownRefresh(); } catch (e) {}
                }
                uni.showToast({ title: '网络异常，请重试', icon: 'none' });
            })
        },
        //认领
        onTaskClick(item) {
            if (item.status_code != 1) {
                return;
            }
            this.loadingTasks = true;
            taskClaim({ task_id: item.id }).then(res => {
                this.loadingTasks = false;
                if (res && res.code == 200) {
                    // 显示弹窗
                    this.popup.showPopup = true;
                    this.popup.reward_content = item.reward_content || 0;
                } else {
                    uni.showToast({ title: (res && res.message) || '任务认领失败', icon: 'none' });
                }
            }).catch(err => {
                this.loadingTasks = false;
                uni.showToast({ title: err.message || '网络异常，请重试', icon: 'none' });
            });
        },
        popupHandle() {
            this.popup.showPopup = false;
            this.getTaskList();
        },
        goToFirstGold() {
            uni.navigateTo({
                url: '/pagesExt/article/artlist?bid=0&cid=1'
            });
        },
        
    }
}
</script>
<style scoped lang="scss">
@import '../../static/style/common.css';

.business-school {
    display: flex;
    flex-direction: column;
    align-items: center;
    background: #f7f7f7;
    width: 100%;
    padding-bottom: 100rpx;

    .header {
        width: 100%;
        // height: 512rpx;
        opacity: 1;

        &-content {
            margin-top: 30rpx;
            width: 100%;
            height: 600rpx;
            display: flex;
            gap: 20rpx;
            padding: 0 30rpx;
            height: 324rpx;

            .header-title {
                font-size: 32rpx;
                font-weight: 700;
                letter-spacing: 0rpx;
                line-height: 36rpx;
                color: rgba(34, 38, 37, 1);
                text-align: left;
            }

            .header-title-sub {
                font-size: 26rpx;
                font-weight: 500;
                letter-spacing: 0rpx;
                line-height: 26rpx;
                color: rgba(230, 28, 44, 1);
                text-align: left;

            }

            .color-orange {
                color: rgba(255, 128, 48, 1);
            }

            .color-yellow {
                color: rgba(245, 172, 2, 1);
            }

            &-left {
                padding: 30rpx 20rpx;
                display: flex;
                flex-direction: column;
                justify-content: center;
                gap: 20rpx;
                flex: 1;
                border-radius: 16rpx;
                width: 100%;
                height: 100%;

                background: linear-gradient(90deg, rgba(255, 235, 235, 1) 0%, rgba(255, 214, 214, 1) 97.92%);

                >image {
                    width: 270rpx;
                    height: 144rpx;
                    margin-top: 20rpx;
                }
            }

            &-right {
                display: flex;
                flex-direction: column;
                justify-content: center;
                gap: 20rpx;
                flex: 1;

                >view {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    text-align: center;
                    gap: 20rpx;
                    padding: 0 20rpx;
                    flex: 1;
                    border-radius: 16rpx;

                    >view {
                        display: flex;
                        flex-direction: column;
                        justify-content: center;
                        gap: 10rpx;
                    }

                    >image {
                        width: 110rpx;
                        height: 110rpx;
                    }
                }

                >view:first-child {
                    background: linear-gradient(90deg, rgba(255, 236, 227, 1) 0%, rgba(255, 219, 196, 1) 100%);
                }

                >view:nth-child(2) {
                    background: linear-gradient(90deg, rgba(255, 250, 230, 1) 0%, rgba(255, 238, 168, 1) 94.44%);
                }
            }
        }
        .shop-banner{
            padding-top: 20rpx;
            width: 690rpx;
            height: 240rpx;
            margin: auto;
            >image{
                width: 100%;
                height: 100%;
            }
        }
    }

    .content {
        width: 100%;
        padding: 0 30rpx;

        &-title {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin: 30rpx 0;
            padding: 0 10rpx;
            width: 100%;
            height: 88rpx;
            line-height: 88rpx;
            border-radius: 16rpx;
            opacity: 1;
            background: #ab9b9b1a;
            color: #212121;
            font-size: 30rpx;
            font-weight: 700;
             &-item-active{
                height: 72rpx;
                line-height: 72rpx;
                border-radius: 24rpx;
                background: #ffffff;
                color: #e61c2c;
             }
            
             &-item{
                    flex: 1;
                    text-align: center;
                }

            >text:first-child {
                font-size: 36rpx;
                line-height: 36rpx;
                color: rgba(33, 33, 33, 1.00);
                text-align: left;
            }

            >text:last-child {
                font-size: 26rpx;
                font-weight: 500;
                color: rgba(255, 48, 48, 1);
                text-align: right;
            }
        }
        &-list {
            margin-bottom: 20rpx;
            border-radius: 20rpx;
            border: 2rpx solid #ffffff;
            background: linear-gradient(58.6deg, #ffffff 0%, #ffe3e3 100%);
        }
        .content-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20rpx 30rpx;
            width: 100%;

            &-left {
                display: flex;

                &-img {
                    width: 74rpx;
                    height: 74rpx;
                    opacity: 1;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin-right: 10rpx;

                    image {
                        width: 74rpx;
                        height: 74rpx;
                    }
                }

                &-text {
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                }

            }

            &-right {
                width: 118rpx;
                height: 46rpx;
                line-height: 46rpx;
                border-radius: 160rpx;
                text-align: center;
            }

            .disabled {
                background: #EBEBEB !important;
                color: #A6A6A6 !important;
            }

        }
    }
    .popup-content{
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 554rpx;
        height: 594rpx;
    }
    .popup-title{
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        &-text{
            padding-top: 182rpx;
             font-size: 44rpx;
                font-weight: bold;
        }
        &-subtext{
            margin-top: 20rpx;
        }
        .reward-content{
             color: #ed0514;
 font-size: 36rpx;
 font-weight: 700;
        }
        .popup-action{
            margin: auto;
            width: 444rpx;
            height: 96rpx;
            border-radius: 160rpx;
           color: #ffffff;
           text-align: center;
           line-height: 96rpx;
 font-size: 32rpx;
            background: linear-gradient(270deg, #ff225e 0%, #ff905b 99%);
        }
    }
    .btn-primary{
background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
background: linear-gradient(270deg, #ff5267 0%, #ff7b4f 78%, #ffa358 100%);
    }

    .fade-tab-enter-active, .fade-tab-leave-active {
  transition: opacity 0.3s;
}
.fade-tab-enter, .fade-tab-leave-to {
  opacity: 0;
}
}
</style>
