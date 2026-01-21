<template>
    <view class="commission">
        <view class="header">
            <view class="header-nav">
                <customNav :title="title" titleColor="#ffffff"></customNav>
            </view>
        </view>    
            <!-- <view class="header-card">
                <view class="header-card-top">
                    <view>
                        <text class="fs-26 color-999">可提现佣金(元)</text>
                        <text class="fs-56 fw-500">{{commissionInfo.commission_money}}</text>
                    </view>
                    <button class="btn-primary" @tap="toWithdraw">
                        去提现
                    </button>
                </view>
                <view class="header-card-bottom">
                    <view>
                        <text>累计收入(元)</text>
                        <text>{{commissionInfo.total_commission_money}}</text>
                    </view>
                    <view>
                        <text>已提现佣金(元)</text>
                        <text>{{commissionInfo.withdrawable_commission_money}}</text>
                    </view>
                    <view>
                        <text>待结算(元)</text>
                        <text>{{commissionInfo.pending_commission_money}}</text>
                    </view>
                </view>
            </view> -->
        
        <view class="commission-detail mt-20">
            <view class="commission-detail-title">
                <text>佣金明细</text>
                </view>
                <!-- <view class="date-picker-container">
                    <picker mode="date" :value="date" :start="startDate" :end="endDate" @change="bindDateChange">
                        <view class="date-picker-item">
                            <view class="uni-input">{{ date ? date : '选择日期' }}</view>
                            <uni-icons type="down" color="#999" v-if="!date"></uni-icons>
                        </view>
                    </picker>
                    <uni-icons type="closeempty" color="#999" v-if="date" @click="date = ''"></uni-icons>
                </view>
            </view>
            <view class="commission-detail-tabs">
                <view v-for="(item, index) in tabsList" :key="index" class="commission-detail-tabs-item"
                    :class="{ 'active': active == index }" @click="active = index">{{ item.name }}</view>

            </view> -->
                <!-- <view class="commission-search">
                <uni-search-bar cancelButton="none" bgColor="#FAFAFA" radius="100"  clearButton="none"  @confirm="search" @input="input"
                    placeholder="搜索订单号"></uni-search-bar>
                <button class="commission-search-btn" @click="search">搜索</button>
            </view> -->
                <view class="commission-content mt-20" v-if="commissionList.length > 0">
                    <view class="commission-content-item" v-for="item in commissionList" :key="item.id">
                        <view>
                            <text class="fw-500">{{ orderType[item.type-1].label || '' }}</text>
                            <text class="fs-24 color-999">{{ item.created_at }}</text>
                        </view>
                        <view class="fw-500 color-red"> +{{ item.commission_money }}</view>
                    </view>

                </view>
                <view v-else>
                    <o-empty imageStyle="height: 200rpx" text="暂无佣金明细"></o-empty>
                </view>
            </view>
        </view>
</template>
<script>
import customNav from '../../components/customNav/index.vue'
import oEmpty from '../../components/o-empty/components/o-empty/o-empty.vue'
import {myPerformanceList} from '../../api/business.js'
import {getMyInfo,orderType} from '../../utils/postCommonData.js'
const app = getApp();
export default {
    components: {
        customNav,
        oEmpty
    },
    data() {
        return {
            title: '佣金',
            date: '',
            active: 0,
            orderType: orderType,
            tabsList: [
                { name: '全部' },
                { name: '收入明细' },
                { name: '支出明细' }
            ],
            commissionList: [],
            pagination: {
                total: 0,
                current: 1,
                size: 10,
            },
            loading: false,
            finished: false,
            commissionInfo: {
                total_commission_money: '0.00',
                commission_money: '0.00',
                pending_commission_money: '0.00',
                withdrawable_commission_money: '0.00',
            },
        }
    },
    computed: {
        startDate() {
            return this.getDate('start');
        },
        endDate() {
            return this.getDate('end');
        }
    },
    onLoad() {
        this.getCommissionDetail();
        this.getMyInfo();
    },
    onShow() {
        this.getCommissionDetail();
    },
    onReachBottom() {
        if (this.commissionList.length >= this.pagination.total) {
            return;
        }
        this.pagination.current++;
        this.getCommissionDetail();
    },
    methods: {
        getMyInfo() {
            const that = this;
            getMyInfo().then(res => {
                if (res) {
                    // that.total_commission_money = res.data.total_commission_money || '0.00';
                    that.commissionInfo.total_commission_money=res.member.total_commission_money || '0.00';
                    that.commissionInfo.commission_money=res.member.commission_money || '0.00';
                    that.commissionInfo.pending_commission_money=res.member.pending_commission_money || '0.00';
                    that.commissionInfo.withdrawable_commission_money=res.member.withdrawable_commission_money || '0.00';
                }
            });
        },
        bindDateChange: function (e) {
            this.date = e.detail.value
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
        },
        search() {
            console.log('search');
        },
        input() {
            console.log('input');
        },
        getCommissionDetail() {
            const that = this;
            // 设置加载状态
            that.loading = true;

            const params = {
                date: that.date,
                page: that.pagination.current,
                limit: that.pagination.size,
                reward_type: 1,
            };
            myPerformanceList(params).then(res=>{
                that.loading = false;
                if (res.code === 200) {
                    const list = res.data.list || [];
                    // 第一页直接替换，后续页追加
                    if (that.pagination.current === 1) {
                        that.commissionList = list;
                    } else {
                        that.commissionList = [...that.commissionList, ...list];
                    }
                    that.pagination.total = res.data.total || 0;
                    that.pagination.current = res.data.current || 1;
                    // 判断是否还有更多数据
                    if (that.commissionList.length >= that.pagination.total) {
                        that.finished = true;
                    }
                }
            }
            )
        },
        toWithdraw() {
           uni.navigateTo({
               url: '/activity/commission/withdraw'
           });
       }
   }
}
</script>
<style scoped lang="scss">
@import '../../static/style/common.css';

:deep(.uni-searchbar__box) {
    border: 2rpx solid #f5f5f5 !important;
    height: 68rpx;
}

:deep(.uni-searchbar) {
    width: 100%;
    padding: 26rpx 0 20rpx;
}

.commission {
    position: relative;
    line-height: 1;
    padding-bottom: 30rpx;

    .header {
        width: 100%;
        height: 187rpx;
        background: linear-gradient(0, rgba(251, 186, 188, 0) 0%, rgba(232, 63, 77, 1) 100%);

        .header-nav {
            margin-left: 20rpx;
        }

        &-card {
            margin: 20rpx 30rpx 30rpx;
            padding: 36rpx 30rpx;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            width: 690rpx;
            height: 300rpx;
            border-radius: 24rpx;
            opacity: 1;
            border: 2rpx solid #ffffff;
            background: linear-gradient(14.9deg, #ffffff 60%, #fbced0 100%);
            backdrop-filter: blur(74rpx);

            &-top {
                display: flex;
                align-items: center;
                justify-content: space-between;

                view:first-child {
                    display: flex;
                    flex-direction: column;
                    flex: 1;

                    >text:first-child {
                        margin-bottom: 18rpx;
                    }
                }

                .btn-primary {
                    width: 112rpx;
                    height: 48rpx;
                    border-radius: 282rpx;
                    text-align: center;
                    line-height: 48rpx;
                }
            }

            &-bottom {
                display: flex;
                align-items: center;
                justify-content: space-between;

                view {
                    display: flex;
                    flex-direction: column;

                    >text:first-child {
                        margin-bottom: 16rpx;
                        font-size: 26rpx;
                        color: #999;
                    }

                    >text:last-child {
                        color: #000000;
                        font-size: 40rpx;
                        font-weight: 500;
                    }
                }
            }
        }
    }

    &-detail {
        margin: 0 30rpx;
        padding: 30rpx;
        border-radius: 16rpx;
        background-color: #ffffff;
        z-index: 999;

        &-title {
            display: flex;
            align-items: center;
            justify-content: space-between;

            >text {
                font-size: 32rpx;
                font-weight: 700;
            }
        }

        &-tabs {
            display: flex;
            align-items: center;
            justify-content: space-between;

            view {
                position: relative;
                height: 48rpx;
                line-height: 48rpx;
            }

            view.active {
                color: #e61c2c;
            }

            .active::after {
                content: '';
                position: absolute;
                bottom: -6rpx;
                left: 50%;
                transform: translateX(-50%);
                width: 46rpx;
                height: 6rpx;
                opacity: 1;
                border-radius: 98rpx;
                background: rgba(230, 28, 44, 1);
            }
        }
    }

    &-search {
        position: relative;
        width: 100%;
        border-radius: 212rpx;

        &-btn {
            position: absolute;
            right: 40rpx;
            top: 24rpx;
            color: #e61c2c;
            font-size: 28rpx;
        }
    }

    &-content {

        &-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 20rpx 0;
            background: #fff;
            border-radius: 16rpx;

            view:first-child {
                display: flex;
                justify-content: space-between;
                flex-direction: column;
            }
        }
    }
}

.date-picker-container {
    display: flex;
    align-items: center;
    margin-bottom: 28rpx;
    height: 56rpx;
    line-height: 56rpx;
    border-radius: 282rpx;
    padding: 0 8rpx;
    opacity: 1;
    background: #f7f7f7;
}

.date-picker-item {
    display: flex;
    align-items: center;
    padding: 0 8rpx;
    gap: 8rpx;
    color: #999;
    font-size: 24rpx;
}
</style>