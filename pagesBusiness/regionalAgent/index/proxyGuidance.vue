<template>
    <view class="proxyGuidance">
        <view class="header">
            <!-- 导航栏组件 -->
             <customNav title="区域代理" titleColor="#fff"></customNav>
            <view class="header-content">
                <image :src="cardData.member.avatar_url" class="logo"></image>
                <view>
                    <view>
                        <text class="nickName">{{cardData.agent.name}}</text>
                        <image :src="baseURL + '/business/image/business/proxy.png'" mode="scaleToFill" />
                        <text class="proxyLevel">区域代理</text>
                    </view>
                    <text>{{cardData.agent.audit_time}}</text>
                </view>
            </view>
        </view>
        <view class="proxy-content">
            <view class="content-card">
                <view>
                    <text class="fs-40 fw-bold">{{performanceData.business_total}}</text>
                    <text class="fs-26 color-999">区域商务</text>
                </view>
                <view class="agent-commission">
                    <view class="fs-40 fw-bold"><text class="fs-28">￥</text> {{performanceData.agent_commission}}</view>
                    <text class="fs-26 color-999">区域收益</text>
                </view>
                <view>
                    <text class="fs-40 fw-bold">{{performanceData.order_total}}</text>
                    <text class="fs-26 color-999">区域订单</text>
                </view>
            </view>
            <view class="policy-list">
                <view class="policy-header">
                    <text class="fs-30 fw-bold">权益政策</text>
                    <text>当前等级享受以下权益</text>
                </view>
                <view class="policy-list-content">
                    <view v-for="(item, index) in policyList" :key="index" class="policy-item">
                        <view>
                            <image :src="baseURL + item.icon" mode="scaleToFill"></image>
                        </view>

                        <text>{{ item.title }}</text>
                    </view>
                </view>
            </view>
            <view class="guidance-content"
                :style="{ background: 'url(' + baseURL + '/business/image/business/header_bg.png)' }">
                <view>
                    <text class="fs-30 fw-bold">什么是区域代理？</text>
                    <text>1分钟带你玩转区域代理</text>
                </view>
                <image :src="baseURL + '/business/image/business/regionalLogo.png'" mode="scaleToFill" />
            </view>
            <!-- <view class="business-list">
                <view class="policy-header">
                    <text class="fs-30 fw-bold">商务</text>
                    <text></text>
                </view>
                <block v-if="directBusinessList && directBusinessList.length > 0">
                    <view class="business-item" v-for="(item, index) in directBusinessList" :key="item.id || index">
                        <image :src="item.member.avatar_url" class="logo"></image>
                        <view class="business-info">
                            <view>
                                <text class="nickName">{{ item.name || item.nickName || '未知' }}</text>
                                <view class="proxyLevel">
                                    <image :src="baseURL + '/business/image/business/business.png'" mode="scaleToFill" />
                                    <text>{{ item.level_name || '商务代理' }}</text>
                                </view>
                            </view>
                            <text class="color-999 fs-24">{{ item.mobile || item.phone || '—' }}</text>
                        </view>
                    </view>
                </block>
                <view class="list-footer" v-else>
                    <o-empty text="暂无商务" imgSize="100" bg="#ffffff" height="120"></o-empty>
                </view>
            </view> -->
        </view>
        <view class="footer-btn">
            <view @click="toRegionalCenter">进入区域中心</view>
        </view>
        
        <!-- 遮罩层和恭喜弹框 -->
        <view v-if="showCongratulations" class="mask-layer" @click="closeModal">
            <view class="congrats-modal" @click.stop>
                <!-- 弹框标题 -->
                <view class="modal-header">
                    <text class="header-subtitle">恭喜您成为</text>
                    <text class="header-subtitle">区域代理</text>
                    <text class="header-desc">快去享受待遇特权吧！</text>
                </view>
                
                <!-- 弹框内容 -->
                <view class="modal-content" :style="{background: 'url('+baseURL + '/business/image/business/index_bg.png)'}">
                    <!-- 插图（使用占位图，实际项目中替换为真实图片） -->
                    <view class="modal-image">
                        <image :src="baseURL + '/business/image/business/regionalLogo.png'" mode="aspectFit"></image>
                    </view>
                </view>
                
                <!-- 弹框按钮 -->
                <view class="modal-footer">
                    <button class="start-btn" @click="startPrivilege">开始享受特权</button>
                </view>
                
                <!-- 关闭按钮 -->
                <view class="close-btn" @click="closeModal">
                    <text class="iconfont">×</text>
                </view>
            </view>
        </view>
    </view>
</template>

<script>
import {baseURL} from '../../utils/index.js'
import customNav from '../../components/customNav/index.vue'
import {getMyInfo} from '../../utils/postCommonData.js'
import oEmpty from '../../components/o-empty/components/o-empty/o-empty.vue'
import {myStatistics,myReferrerBusiness  } from '../../api/agent.js'
const app = getApp();
export default {
    components: {
        customNav,
        oEmpty
    },
    data() {
        return {
            baseURL: baseURL,
            title: "区域代理",
            showCongratulations: true, // 控制弹框显示
            cardData: {},
            performanceData: {},
            directBusinessList: [],
            // 分页状态：直推商务
            directBusinessPage: 1,
            directBusinessLimit: 10,
            loadingDirectBusiness: false,
            hasMoreDirectBusiness: true,
            policyList: [{
                title: '代理权限',
                icon: '/business/image/business/proxyPrivilege.png'
            }, {
                title: '多重收益',
                icon: '/business/image/business/rebate.png'
            }, {
                title: '奖励升级',
                icon: '/business/image/business/reward.png'
            }, {
                title: '区代奖励',
                icon: '/business/image/business/regionalReward.png'
            }]
        }
    },
    onLoad(options) {
        // 根据需要控制弹框显示，可以从options参数判断是否需要显示
        this.showCongratulations = options.isShow === 'true';
        this.getInfo();
        this.getAgentPerformance();
        // 初始加载直推商务
        this.getDirectBusiness();
    },
    methods: {
        // 关闭弹框
        closeModal() {
            this.showCongratulations = false;
        },
        // 开始享受特权按钮点击事件
        startPrivilege() {
            // 这里可以添加跳转到特权页面的逻辑
            this.closeModal();
        },
        // 进入区域中心按钮点击事件
        toRegionalCenter() {
            if(this.cardData.agent.audit_status==0){
                uni.showToast({
                    title: '您的代理申请正在审核中，请耐心等待',
                    icon: 'none'
                });
                return false
            }
            uni.navigateTo({
                url: '/pagesBusiness/regionalAgent/index/index'
            });
        },
        // 获取个人信息
        getInfo() {
            let that = this;
            getMyInfo().then(data => {
                if (data) {
                    that.cardData = data;
                }
            }).catch(err => {
                console.log(err, 111);

                if (err.code == -1) {
                    app.goto('/pages/index/login');
                }
            });
        },
        // 获取区域代理业绩
        getAgentPerformance() {
            const that = this;
            myStatistics().then(res => {
                if (res.code === 1 || res.code === 200) {
                    // 处理返回的数据
                    that.performanceData = res.data || {};
                } else {
                    uni.showToast({
                        title: res.message || '获取区域代理业绩失败',
                        icon: 'none'
                    });
                }
            }, () => {
                uni.showToast({
                    title: '网络异常，请重试',
                    icon: 'none'
                });
            });
        },

        //获取直推商务（支持分页加载）
        getDirectBusiness(isLoadMore = false) {
            const that = this;
            if (that.loadingDirectBusiness) return;
            const pageToRequest = isLoadMore ? (that.directBusinessPage + 1) : 1;
            that.loadingDirectBusiness = true;
            myReferrerBusiness({ page: pageToRequest,
                limit: that.directBusinessLimit}).then(res => {
                that.loadingDirectBusiness = false;
                if (res.code === 1 || res.code === 200) {
                    const payload = (res.data && (res.data.list || res.data)) || res.data || [];
                    let list = [];
                    if (payload && Array.isArray(payload)) {
                        list = payload;
                    } else if (payload && Array.isArray(payload.data)) {
                        list = payload.data;
                    } else if (res.data && Array.isArray(res.data)) {
                        list = res.data;
                    }

                    if (isLoadMore) {
                        that.directBusinessList = that.directBusinessList.concat(list);
                        that.directBusinessPage = pageToRequest;
                    } else {
                        that.directBusinessList = list;
                        that.directBusinessPage = 1;
                    }

                    // 计算 hasMore
                    if (payload && payload.last_page !== undefined) {
                        that.hasMoreDirectBusiness = pageToRequest < payload.last_page;
                    } else if (Array.isArray(list)) {
                        that.hasMoreDirectBusiness = list.length >= that.directBusinessLimit;
                    } else {
                        that.hasMoreDirectBusiness = false;
                    }
                } else {
                    that.loadingDirectBusiness = false;
                    uni.showToast({
                        title: res.message || '获取直推商务失败',
                        icon: 'none'
                    });
                }
            }, () => {
                that.loadingDirectBusiness = false;
                uni.showToast({
                    title: '网络异常，请重试',
                    icon: 'none'
                });
            });
        },

        // 触发加载更多
        loadMoreDirectBusiness() {
            if (this.loadingDirectBusiness || !this.hasMoreDirectBusiness) return;
            this.getDirectBusiness(true);
        },

        // 下拉刷新时重载
        refreshDirectBusiness() {
            // reset paging and reload
            this.directBusinessPage = 1;
            this.hasMoreDirectBusiness = true;
            this.getDirectBusiness(false);
            // 停止下拉刷新（uni-app 平台行为）
            try { uni.stopPullDownRefresh(); } catch (e) { }
        }
    }
}
</script>

<style scoped lang="scss">
@import '../../static/style/common.css';

.proxyGuidance {
    line-height: 1;
    background: #f7f7f7;

    .header {
        width: 750rpx;
        height: 400rpx;
        background: linear-gradient(90deg, #a80707 0%, #ba1714 100%);

        &-content {
            margin-top: 66rpx;
            display: flex;
            align-items: center;
            gap: 20rpx;
            padding: 0 30rpx;

            >image {
                width: 108rpx;
                height: 108rpx;
                opacity: 1;
                border: 4rpx solid #ffffff;
                border-radius: 50%;
            }

            >view {
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                gap: 12rpx;



                >view {
                    position: relative;
                    display: flex;
                    align-items: center;

                    >image {
                        position: absolute;
                        top: 50%;
                        transform: translateY(-50%);
                        right: 155rpx;
                        width: 40rpx;
                        height: 40rpx;
                    }

                    .proxyLevel {
                        margin-left: 30rpx;
                        width: 148rpx;
                        height: 36rpx;
                        border-radius: 0 88rpx 88rpx 0;
                        background: #ffedb833;
                        color: #ffdca8;
                        font-size: 22rpx;
                        text-align: center;
                        line-height: 36rpx;
                    }

                    .nickName {
                        min-width: 120rpx;
                        height: 48rpx;
                        color: #ffffff;
                        font-size: 34rpx;
                    }
                }

                >text {
                    color: #ffffffb3;
                    font-size: 26rpx;
                }
            }


        }
    }

    .proxy-content {
        padding: 0 30rpx calc(120rpx + env(safe-area-inset-bottom));
        margin-top: 20rpx;

        .content-card {
            display: flex;
            justify-content: space-between;
            background: #ffffff;
            border-radius: 16rpx;
            padding: 30rpx 40rpx;

            >view {
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                justify-items: center;
                gap: 20rpx;
                align-items: center;
            }

            view:nth-child(2) {
                position: relative;
                flex: 1;
            }

            view:nth-child(2)::after,
            view:nth-child(2)::before {
                content: '';
                position: absolute;
                top: 50%;
                transform: translateY(-50%);
                width: 2rpx;
                height: 40rpx;
                opacity: 1;
                background: #eeeeee;
            }

            view:nth-child(2)::after {
                right: 10%;
            }

            view:nth-child(2)::before {
                left: 10%;
            }
        }
    }

    .policy-header {
        padding: 30rpx 30rpx 30rpx 16rpx;
        display: flex;
        justify-content: space-between;
        align-items: center;

        text:first-child::before {
            content: '';
            display: inline-block;
            width: 6rpx;
            height: 26rpx;
            background: #a77933;
            margin-right: 12rpx;
        }

        text:last-child {
            font-size: 26rpx;
            color: #999999;
            font-size: 24rpx;
        }
    }

    .policy-list {
        margin-top: 20rpx;
        height: 254rpx;
        border-radius: 16rpx;
        background: #ffffff;
        overflow: hidden;

        .policy-list-content {
            display: flex;
            justify-content: space-between;
            padding: 0 30rpx 30rpx;
        }

        .policy-item {
            display: flex;
            flex-direction: column;
            align-items: center;

            gap: 14rpx;

            >view {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 96rpx;
                height: 96rpx;
                opacity: 1;
                background: #fff9f0;
                border-radius: 50%;

                >image {
                    width: 60rpx;
                    height: 60rpx
                }
            }

            text {
                color: #999999;
                font-size: 24rpx;
            }
        }
    }

    .decoration {
        width: 6rpx;
        height: 30rpx;
        background: #a77933;
        margin-right: 16rpx;
    }

    .guidance-content {
        margin-top: 20rpx;
        padding: 0 0 0 30rpx;
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 690rpx;
        height: 160rpx;
        border-radius: 14rpx;
        background-size: 100% 100%;

        >view {
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 20rpx;
            color: #B41615;
        }

        image {
            margin-top: -24rpx;
            width: 220rpx;
            height: 220rpx;
        }
    }

    .business-item {
        display: flex;
        align-items: center;
        padding: 24rpx 20rpx;
        background: #ffffff;
        border-radius: 16rpx;
        margin-bottom: 20rpx;

        >image {
            width: 100rpx;
            height: 100rpx;
            border-radius: 50%;
        }

        .business-info {
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 20rpx;
            margin-left: 20rpx;

            image {
                position: absolute;
                top: -2rpx;
                left: -20rpx;
                width: 40rpx;
                height: 40rpx;
            }

            .nickName {
                margin-right: 20rpx;
                font-size: 32rpx;
                font-weight: 700;
            }

            >view {
                display: flex;
                align-items: center;
                gap: 12rpx;

                .proxyLevel {
                    position: relative;
                    gap: 12rpx;
                    width: 138rpx;
                    height: 36rpx;
                    border-radius: 0 88rpx 88rpx 0;
                    background: #e6f5ff;
                    text-align: center;
                    line-height: 36rpx;
                    color: #76A4B8;
                    font-size: 22rpx;
                }
            }
        }
    }

    .footer-btn {
        position: fixed;
        bottom: 0;
        left: 0;
        width: 100%;
        height: calc(120rpx + env(safe-area-inset-bottom));
        background: #fbfdff;

        view {
            margin: 16rpx auto 0;
            text-align: center;
            line-height: 90.12rpx;
            width: 690rpx;
            height: 90.12rpx;
            border-radius: 382rpx;
            background: #e61c2c;
            color: #ffffff;
            font-size: 32rpx;
            font-weight: 700;
        }

    }
}

/* 遮罩层样式 */
.mask-layer {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
}

/* 弹框样式 */
.congrats-modal {
    width: 80%;
    background-color: #fff;
    border-radius: 35.24rpx;
    overflow: hidden;
    position: relative;
    box-shadow: 0 10rpx 40rpx rgba(0, 0, 0, 0.2);
}

/* 弹框头部 */
.modal-header {
   background: #B41110;
    padding: 40rpx 30rpx 30rpx;
    text-align: center;
    position: relative;
  width: 1200rpx;
  margin-left:-295rpx;
  border-radius: 0 0 50% 50%;
    overflow: hidden;
    text{
        margin-bottom: 20rpx;
    }
}

.header-subtitle {
    font-size: 40rpx;
    font-weight: bold;
    color: #fff;
    display: block;
    margin-bottom: 10rpx;
}

.header-desc {
    font-size: 28rpx;
    color: #fff;
    opacity: 0.9;
}

/* 弹框内容 */
.modal-content {
    padding: 0 30rpx;
    text-align: center;
    background-size: 100% 100%;
    margin-top: -50rpx;
}

.modal-image {
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 10rpx;
}

.modal-image image {
    width: 466rpx;
height: 466rpx;
}

/* 弹框底部按钮 */
.modal-footer {
    padding: 0 30rpx 40rpx;
}

.start-btn {
    width: 100%;
    height: 88rpx;
    line-height: 88rpx;
    text-align: center;
    background-color: #B41110;
    color: #fff;
    font-size: 30rpx;;
    font-weight: bold;
    border-radius: 44rpx;
    border: none;
    padding: 0;
}

.start-btn:active {
    opacity: 0.9;
    transform: scale(0.98);
}

/* 关闭按钮 */
.close-btn {
    position: absolute;
    top: 20rpx;
    right: 20rpx;
    width: 44rpx;
    height: 44rpx;
    background-color: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 10;
}

.close-btn text {
    color: #fff;
    font-size: 36rpx;
    font-weight: bold;
}

.close-btn:active {
    background-color: rgba(255, 255, 255, 0.3);
}
</style>