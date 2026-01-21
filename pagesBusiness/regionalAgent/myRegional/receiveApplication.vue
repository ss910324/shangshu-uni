<template>
    <view class="container">
        <!-- 申请列表 -->
        <view class="application-list" v-if="applications.length > 0">
            <view class="application-item" v-for="(item, index) in applications" :key="index">
                <!-- 用户信息 -->
                <view class="user-info">
                    <!-- 头像 -->
                    <image class="avatar" :src="item.member.avatar_url" mode="aspectFill">
                    </image>

                    <!-- 基本信息 -->
                    <view class="basic-info">
                        <view class="nickname">{{ item.name }}</view>
                        <view class="detail-info">
                            <text class="info-item">ID: {{ item.member.id }}</text>
                            <text class="info-item">手机: {{ item.phone }}</text>
                        </view>

                    </view>
                </view>
                <view class="action-container">
                    <view class="detail-info">
                        <text class="info-item">部门: {{ item.businessDepart.name }}</text>
                        <text class="info-item">岗位: {{ item.businessLevel.level_name }}</text>
                    </view>
                    <!-- 操作按钮 -->
                    <view class="action-buttons">
                        <button class="approve-btn" @click="approveApplication(item,1)">通过</button>
                        <button class="reject-btn" @click="approveApplication(item,2)">驳回</button>
                    </view>
                </view>


            </view>
        </view>
        <view v-else>
            <o-empty text="暂无申请记录" bg="#f7f7f7"></o-empty>
        </view>
    </view>
</template>

<script>
import {baseURL} from '../../utils/index.js'
import oEmpty from '../../components/o-empty/components/o-empty/o-empty.vue'
import {myBusinessList,businessAudit} from '../../api/agent.js'
const app = getApp();
export default {
    components: {
        uniIcons: uni.uniIcons,
        oEmpty: oEmpty
    },
    data() {
        return {
            baseURL: baseURL,
            applications: [
            ]
            ,
            page: 1,
            limit: 10,
            loadingApplications: false,
            hasMoreApplications: true,
        };
    },
    onLoad() {
        this.hasMoreApplications = true;
        this.getApplications();
    },
    onReachBottom() {
        if (this.loadingApplications || !this.hasMoreApplications) return;
        this.getApplications(true);
    },
    onPullDownRefresh() {
        this.hasMoreApplications = true;
        this.page = 1;
        this.applications = [];
        this.getApplications();
    },
    methods: {
        getApplications(isLoadMore = false) {
            if (this.loadingApplications) return;
            this.loadingApplications = true;
            const pageToRequest = isLoadMore ? (this.page + 1) : 1;
            const params = {
                session_id: uni.getStorageSync('session_id'),
                page: pageToRequest,
                limit: this.limit,
                audit_status: 0
            }
            myBusinessList(params).then(res => {
                uni.stopPullDownRefresh();
                this.loadingApplications = false;
                if (res && res.code == 200) {
                    const list = (res.data && res.data.data) || [];
                    if (isLoadMore) {
                        this.applications = this.applications.concat(list);
                        this.page = (res.data && res.data.current_page) || pageToRequest;
                    } else {
                        this.applications = list;
                        this.page = (res.data && res.data.current_page) || 1;
                    }
                    const total = (res.data && res.data.total) || this.applications.length;
                    const lastPage = (res.data && res.data.last_page) || Math.ceil(total / this.limit);
                    const currentPage = (res.data && res.data.current_page) || pageToRequest;
                    this.hasMoreApplications = currentPage < lastPage;
                } else {
                    uni.showToast({ title: (res && res.message) || '获取申请列表失败', icon: 'none' });
                }
            }, () => {
                this.loadingApplications = false;
                uni.showToast({ title: '网络异常，请重试', icon: 'none' });
            })
        },
    approveApplication(item, status) {
            // 防止重复提交（按 item 标记）
            if (item._processing) return;
            uni.showModal({
                title: '确认操作',
                content: '确定要' + (status == 1 ? '通过' : '驳回') + '该申请吗？',
                confirmText: '确定',
                cancelText: '取消',
                success: (res) => {
                    if (res.confirm) {
                        this.$set(item, '_processing', true);
                        businessAudit({
                            business_id: item.id,
                            audit_status: status
                        }).then((resp) => {
                            this.$set(item, '_processing', false);
                            if (resp && resp.code == 200) {
                                uni.showToast({ title: '已' + (status == 1 ? '通过' : '驳回'), icon: 'success' });
                                // 重新加载当前页数据，保留分页位置
                                this.getApplications();
                            } else {
                                uni.showToast({ title: (resp && resp.message) || '操作失败', icon: 'none' });
                            }
                        }).catch(() => {
                            this.$set(item, '_processing', false);
                            uni.showToast({ title: '网络异常，请重试', icon: 'none' });
                        })
                    }
                }
            });
        }
    }
}
</script>

<style lang="scss" scoped>
.container {
    padding-bottom: 40rpx;
    background-color: #f7f7f7;
    line-height: 1;
    box-sizing: border-box;
}

/* 申请列表样式 */
.application-list {
    .application-item {
        background-color: #fff;
        margin: 20rpx 30rpx ;
        padding: 30rpx 20rpx;
        border-radius: 16rpx;
        box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);

        .user-info {
            display: flex;
            align-items: center;
            margin-bottom: 30rpx;

            .avatar {
                width: 90rpx;
                height: 90rpx;
                border-radius: 50%;
                margin-right: 12rpx;
            }

            .basic-info {
                display: flex;
                flex-direction: column;
                gap: 16rpx;
                flex: 1;

                .nickname {
                    font-size: 28rpx;
                    font-weight: 500;
                    color: #333;
                }


            }
        }

        .detail-info {

            .info-item {
                font-size: 26rpx;
                color: #999;
                margin-right: 30rpx;
            }
        }

        .action-container {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            .detail-info {
                display: flex;
                flex-direction: column;
                gap: 24rpx;
            }
        }

        .action-buttons {
            display: flex;
            justify-content: flex-end;
            gap: 20rpx;

            .approve-btn,
            .reject-btn {
                width: 100rpx;
                height: 50rpx;
                line-height: 50rpx;
                font-size: 28rpx;
                border-radius: 8rpx;
                border: none;
            }

            .approve-btn {
                background: #37AB65;
                color: #fff;
            }

            .reject-btn {
                background: #E83F4D;
                color: #fff;
            }
        }
    }
}
</style>