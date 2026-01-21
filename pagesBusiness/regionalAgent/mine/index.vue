<template>
    <view class="container">
        <view class="header-container">
            <view class="header">
                <customNav :title="title" :isShowBack="false" titleColor="#ffffff"></customNav>
            </view>
            <!-- 顶部用户信息 -->
            <view class="user-header">
                <!-- 导航栏 -->

                <view class="user-info">
                    <!-- 用户头像 -->
                    <image class="avatar" :src="userInfo.member.avatar_url" mode="aspectFill">
                    </image>

                    <!-- 用户基本信息 -->
                    <view class="basic-info">
                        <view class="nickname-row">
                            <text class="nickname">{{ userInfo.agent.name }}</text>
                            <view class="role-tag">
                                <image :src="baseURL + '/business/image/business/proxy.png'" mode="aspectFill" />
                                <text>区域代理</text>
                            </view>
                        </view>
                        <text class="join-time">{{ userInfo.agent.audit_time }}</text>
                    </view>
                </view>

                <!-- 切换商务按钮 -->
                <view class="switch-btn" @click="switchBusiness">
                    <!-- <text class="iconfont iconswitch"></text> -->
                    <text>{{ userInfo.business.audit_status == 1 && userInfo.business.is_activate == 1 ? '切换商务' : '成为商务'
                        }}</text>
                </view>
            </view>
            <!-- 数据统计 -->
            <!-- <view class="data-stats">
                <view class="stat-item">
                    <text class="stat-label">未解冻消费券</text>
                    <text class="stat-value">{{ userInfo.agent.agent_money }}</text>
                </view>
                <view class="stat-item">
                    <text class="stat-label">累计补贴</text>
                    <text class="stat-value">{{ userInfo.agent.agent_money }}</text>
                </view>
                <view class="stat-item">
                    <text class="stat-label">解冻积分</text>
                    <text class="stat-value">{{ userInfo.agent.agent_points }}</text>
                </view>
            </view> -->
        </view>
        <!-- <view class="content-card">
            <view>
                <text class="fs-40 fw-bold">{{ userInfo.agent.can_invite_number||0 }}</text>
                <text class="fs-26 color-999">剩余邀请会员数</text>
            </view>
            <view @click="goToCommission">
                <view class="fs-40 fw-bold"><text class="fs-28">￥</text>
                    {{userInfo.agent?userInfo.agent.agent_commission:0 }}</view>
                <text class="fs-26 color-999">我的佣金</text>
            </view>
            <view>
                <text class="fs-40 fw-bold">{{ userInfo.agent.agent_money||0 }}</text>
                <text class="fs-26 color-999">我的健康金</text>
            </view>
        </view> -->
        <!-- 功能菜单 -->
        <view class="mine-action">
            <view v-for="item in menuItems" :key="item.name" class="mine-action-item" @click="goToPage(item)">
                <view class="mine-action-item-content">
                    <view class="mine-action-item-icon">
                        <image :src="baseURL + item.icon" mode="aspectFit"></image>
                    </view>
                    <view class="mine-action-item-name">{{ item.name }}</view>
                </view>
                <uni-icons type="right" size="24" color="#999"></uni-icons>
            </view>
        </view>
        <tabbar :current="currentTab" :tabItems="tabbarProxyList" @change="onTabChange"></tabbar>
        <!-- 悬浮按钮 -->
        <fab></fab>
    </view>
</template>

<script>
import { baseURL } from '../../utils/index.js'
import { tabbarProxyList } from '../../utils/index.js'
import customNav from '../../components/customNav/index.vue'
import tabbar from '../../components/tabbar/tabbar.vue'
import { getMyInfo } from '../../utils/postCommonData.js'

export default {
    components: {
        customNav,
        tabbar
    },
    data() {
        return {
            baseURL: baseURL,
            title: '我的公司',
            currentTab: 3,
            tabbarProxyList: tabbarProxyList,
            userInfo: {},
            menuItems: [
                {
                    name: '个人信息',
                    icon: `/business/image/business/mine.png`,
                    path: '/pagesBusiness/business/mine/info'
                },
                // {
                //     name: '我的佣金',
                //     icon: `/business/image/business/wallet.png`,
                //     path: '/pagesBusiness/regionalAgent/mine/commission'
                // },
                {
                    name: '商学院',
                    icon: `/business/image/business/money.png`,
                    path: '/pagesBusiness/business/businessSchool/index'
                },
                {
                    name: '区域代理查询',
                    icon: `/business/image/business/redSerach.png`,
                    path: '/pagesBusiness/regionalAgent/mine/proxyQuery'
                },
                // {				
                //     name: '我的商务',
                //     icon: `/business/image/business/recommend.png`,
                //     path: '/pagesBusiness/regionalAgent/index/proxyGuidance'
                // },

                {
                    name: '退出登录',
                    icon: `/business/image/business/exit.png`,
                    path: '/pages/index/index'
                },
            ]
        };
    },
    onLoad() {
        this.getInfo();
    },
    methods: {
        switchBusiness() {
            // 切换商务账号的逻辑
            if (this.userInfo.business?.audit_status == 1&& this.userInfo.business?.is_activate == 1) {
                uni.navigateTo({
                    url: '/pagesBusiness/business/index/index'
                })
                return;
            } else if((this.userInfo.business?.audit_status == 1||this.userInfo.business?.audit_status == 0)&& this.userInfo.business?.is_activate == 2){
                if(this.userInfo.business?.audit_status == 0) { // 等待审核
                    uni.showToast({
                    title: '您的商务申请正在审核中，请耐心等待',
                    icon: 'none'
                });
                } else { // 需要激活
                    uni.showToast({
                    title: '审核已通过，请在限定时间内消费进行激活',
                    icon: 'none'
                    })
                }
                return;
            }else {
                uni.navigateTo({
                    url: '/pagesBusiness/business/index/applyBusiness'
                })
                return;
            }

        },
        goToPage(item) {
            if (item.name == '区域代理查询') {
                uni.navigateTo({
                    url: item.path + '?area=' + this.userInfo.agent.area
                });
                return
            }
            if(item.name == '退出登录'){
                uni.switchTab({
                    url: item.path
                });
                return
            }
            if (item.name != '商学院') {
                uni.navigateTo({
                    url: item.path
                });
            } else {
                uni.navigateTo({
                    url: item.path + '?isShowTabbar=false&isShowBack=true'
                });
            }
        },
        onTabChange(index) {
            this.currentTab = index;
        },
        getInfo() {
            const that = this
            getMyInfo().then(data => {
                if (data) {
                    that.userInfo = data;
                }
            })
        },
        goToCommission() {
            uni.navigateTo({
                url: '/pagesBusiness/regionalAgent/mine/commission'
            })
        },
    }
}
</script>

<style lang="scss" scoped>
.container {
    background-color: #f7f7f7;
    min-height: 100vh;
}

.header-container {
    // height: 510rpx;
    opacity: 1;
    background: linear-gradient(270deg, #E62C3B 0%, #F74352 100%);
}

/* 顶部用户信息样式 */
.user-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #fff;
    padding: 36rpx 30rpx;

    .user-info {
        display: flex;
        align-items: center;

        .avatar {
            width: 108rpx;
            height: 108rpx;
            opacity: 1;
            border: 4rpx solid #ffffff;
            border-radius: 50%;
            margin-right: 20rpx;
        }

        .basic-info {
            .nickname-row {
                display: flex;
                align-items: center;
                margin-bottom: 10rpx;

                .nickname {
                    font-size: 34rpx;
                    font-weight: bold;
                    margin-right: 12rpx;
                }

                .role-tag {
                    position: relative;
                    margin-left: 20rpx;
                    font-size: 22rpx;
                    width: 138rpx;
                    height: 36rpx;
                    line-height: 36rpx;
                    text-align: center;
                    border-radius: 40rpx;
                    color: #ffdca8;
                    background: #ffedb833;

                    image {
                        position: absolute;
                        left: -20rpx;
                        top: 50%;
                        transform: translateY(-50%);
                        width: 40rpx;
                        height: 40rpx;
                    }
                }
            }

            .join-time {
                font-size: 24rpx;
                opacity: 0.9;
            }
        }
    }

    .switch-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 180rpx;
        height: 58rpx;
        border-radius: 88rpx;
        background: #ffffff4a;
        font-size: 26rpx;

        uni-icons {
            margin-right: 6rpx;
        }
    }
}

/* 数据统计样式 */
.data-stats {
    display: flex;
    justify-content: space-around;
    color: #fff;

    .stat-item {
        text-align: center;
        padding: 20rpx 30rpx;

        .stat-value {
            display: block;
            font-size: 36rpx;
            font-weight: bold;
            margin-top: 20rpx;
        }

        .stat-label {
            font-size: 26rpx;
        }
    }
}

.content-card {
    margin: 30rpx 30rpx;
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
        right: -50%;
    }

    view:nth-child(2)::before {
        left: -90%;
    }
}

/* 功能菜单样式 */
.mine-action {
    margin-top: 20rpx;
    padding: 0 30rpx;

    &-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 100rpx;
        gap: 15rpx;
        background: #ffffff;
        margin-bottom: 20rpx;
        border-radius: 16rpx;
        padding-left: 32rpx;
        padding-right: 20rpx;

        &-content {
            display: flex;
            align-items: center;
            gap: 12rpx;
        }

        &-icon {
            width: 42rpx;
            height: 42rpx;

            >image {
                width: 42rpx;
                height: 42rpx;
            }
        }
    }
}
</style>