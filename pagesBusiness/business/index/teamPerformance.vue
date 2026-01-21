<template>
    <view class="team-performance">
        <view class="team-performance-header">
            <view :class="{ 'active': active === 1 }" @click="tabChange(1)">日榜</view>
            <view :class="{ 'active': active === 2 }" @click="tabChange(2)">月榜</view>
        </view>
        <view class="team-performance-content" v-if="rankingList.length > 0">
            <view v-for="(item, index) in rankingList" :key="index" class="team-performance-content-item">
                <image v-if="index < 3" :src="`${baseURL}/business/image/business/top${index + 1}.png`"
                    mode="scaleToFill" />
                <text v-else>{{ index + 1 }}</text>
                <view>{{ item.depart_name }}</view>
                <!-- <view>商务一部</view> -->
                <view>{{item.total_pay_money }}</view>
            </view>
        </view>
        <view v-else>
            <o-empty imgSize="200" />
        </view>
    </view>
</template>
<script>
import {baseURL} from '../../utils/index.js'
import { getRankingApi } from '../../utils/postCommonData.js'
import oEmpty from '../../components/o-empty/components/o-empty/o-empty.vue'
const app = getApp();
export default {
    components: {
        oEmpty
    },
    data() {
        return {
            baseURL: baseURL,
            active: 1,
            limit: 20,
            page: 1,
            rankingList: [],
            loadingRanking: false,
            hasMore: true,
        }
    },
    onLoad() {
        this.hasMore = true
        this.getranking()
    },
    onReachBottom() {
        // 页面触底，加载更多
        if (this.loadingRanking || !this.hasMore) return;
        this.getranking(true)
    },
    onPullDownRefresh() {
        this.hasMore = true
        this.page = 1
        this.rankingList = []
        this.getranking()
    },
    methods: {
        // 切换tab
        tabChange(tab) {
            this.active = tab
            // 切换时重置分页与数据
            this.page = 1
            this.hasMore = true
            this.rankingList = []
            this.getranking()
        },
        // 获取团队排名
        getranking(isLoadMore = false) {
            const that = this
            if (this.loadingRanking) return;
            this.loadingRanking = true
            const pageToRequest = isLoadMore ? (this.page + 1) : 1
            const params = {
                is_team: 1, //是否团队 1是，2个人
                date_type: this.active, //年月
                limit: this.limit,
                page: pageToRequest,
            }
            getRankingApi(params).then(data => {
                uni.stopPullDownRefresh();

                this.loadingRanking = false
                let list = []
                if (!data) {
                    list = []
                } else {
                    list = data
                } 

                if (isLoadMore) {
                    that.rankingList = that.rankingList.concat(list)
                    that.page = (data && data.current_page) || pageToRequest
                } else {
                    that.rankingList = list
                    that.page = (data && data.current_page) || 1
                }

                const total = (data && (data.total || 0)) || that.rankingList.length
                const lastPage = (data && data.last_page) || Math.ceil((total || that.rankingList.length) / that.limit)
                const currentPage = (data && data.current_page) || pageToRequest
                that.hasMore = currentPage < lastPage
            }).catch(() => {
                that.loadingRanking = false
                uni.showToast({ title: '获取排行失败', icon: 'none' })
            })
        }
    }
}
</script>
<style scoped lang="scss">
.team-performance {
    padding: 30rpx;

    &-header {
        display: flex;
        justify-content: space-around;
        align-items: center;
        height: 100rpx;
        border-radius: 16rpx;
        opacity: 1;
        background: #ffffff;

        view {
            width: 320rpx;
            height: 68rpx;
            border-radius: 114rpx;
            opacity: 1;
            background: #f7f7f7;
            text-align: center;
            line-height: 68rpx;
            color: #999999;
        }

        .active {
            background: #E61C2C;
            color: #ffffff;
        }
    }

    &-content {
        margin-top: 30rpx;
        padding: 20rpx 30rpx;
        display: flex;
        flex-direction: column;
        gap: 20rpx;
        background: #ffffff;
        border-radius: 16rpx;

        &-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            height: 64rpx;

            image {
                width: 64rpx;
                height: 64rpx;
            }

            text {
                width: 64rpx;
                text-align: center;
            }
        }

    }
}
</style>
