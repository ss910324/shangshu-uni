<template>
	<view class="partner">
		<view class="header">
			<customNav :title="title" showLocation :isShowBack="false" :locationInfo="locationInfo"></customNav>
		</view>
		<view class="content">
			<headerTitle :title="title">
				<template #right-actions>
					<view class="right-actions" @click="toAddPartner">
						<uni-icons type="plusempty" color="#fff"></uni-icons>
						添加合伙人
					</view>
				</template>
			</headerTitle>
			<!-- 合作伙伴列表 -->
			<view class="partner-list" v-if="partnerList.length > 0">
				<view class="partner-item" v-for="(item, index) in partnerList" :key="index" >
					<!-- 头像 -->
					<image class="avatar" :src="item.member.avatar_url" mode="aspectFill">
					</image>

					<!-- 用户信息 -->
					<view class="user-info">
						<view class="nickname">{{ item.name }}</view>
						<view class="join-time">{{ item.audit_time }}</view>
					</view>

					<!-- 操作按钮 -->
					<view class="action-buttons">
						<button class="delete-btn" @click="handleDelete(item)">删除</button>
						<!-- <button class="edit-btn" @click="handleEdit(index)">修改</button> -->
					</view>
				</view>
			</view>
			<!-- 无数据提示 -->
			<view class="no-data" v-else>
				 <o-empty />
			</view>
		</view>
		<tabbar :current="currentTab" :tabItems="tabbarProxyList" @change="onTabChange"></tabbar>
		<!-- 悬浮按钮 -->
		<fab></fab>
	</view>
</template>

<script>
import {baseURL} from '../../utils/index.js'
import customNav from '../../components/customNav/index.vue'
import headerTitle from '../../components/headerTitle/index.vue'
import oEmpty from '../../components/o-empty/components/o-empty/o-empty.vue'
import tabbar from '../../components/tabbar/tabbar.vue'
import { tabbarProxyList } from '../../utils/index.js'
import {getAgentList} from '../../utils/postCommonData.js'
import {agentDel} from '../../api/agent.js'
import fab from '../../components/fab/index.vue'
const app = getApp();
export default {
	components: {
		customNav,
		headerTitle,
		oEmpty,
		tabbar,
		fab
	},
	data() {
		return {
			baseURL: baseURL,
			currentTab: 1,
			title: "我的合伙人",
			tabbarProxyList,
			locationInfo:uni.getStorageSync('locationInfo'),
			limit: 10,
			partnerPage: 1,
			partnerList: []
			,
			loadingPartner: false,
			hasMorePartner: true
		};
	},
	created() {
		this.hasMorePartner = true;
		this.getPartnerList()
	},
	onReachBottom() {
		if (this.loadingPartner || !this.hasMorePartner) return;
		this.getPartnerList(true);
	},
	onPullDownRefresh() {
		this.hasMorePartner = true;
		this.partnerPage = 1;
		this.partnerList = [];
		this.getPartnerList();
	},
	methods: {
		// 获取合伙人列表，支持加载更多
		getPartnerList(isLoadMore = false) {
			if (this.loadingPartner) return;
			this.loadingPartner = true;
			const pageToRequest = isLoadMore ? (this.partnerPage + 1) : 1;
			const params = {
				session_id: app.globalData.session_id,
				limit: this.limit,
				page: pageToRequest,
				type: 1
			}
			getAgentList(params).then(data => {
				this.loadingPartner = false;
				if (data) {
					const list = data.list || [];
					uni.stopPullDownRefresh();
					if (isLoadMore) {
						this.partnerList = this.partnerList.concat(list);
						this.partnerPage = data.current_page || pageToRequest;
					} else {
						this.partnerList = list;
						this.partnerPage = data.current_page || 1;
					}
					const total = data.total || this.partnerList.length;
					const lastPage = data.last_page || Math.ceil(total / this.limit);
					const currentPage = data.current_page || pageToRequest;
					this.hasMorePartner = currentPage < lastPage;
				}
			}).catch(() => {
				this.loadingPartner = false;
				uni.showToast({ title: '获取合伙人列表失败', icon: 'none' });
			})
		},
		handleDelete(item) {
			const that = this
			// 弹出确认框
			uni.showModal({
				title: '确认删除',
				content: '确定要删除这个合作人吗？',
				confirmText: '删除',
				cancelText: '取消',
				confirmColor: '#E61C2C',
				success: (res) => {
					if (res.confirm) {
						// 删除对应的项
						agentDel({
							session_id: app.globalData.session_id,
							agent_id: item.id	
						}).then((res) => {
							uni.showToast({
								title: '删除成功',
								icon: 'success'
							})
							that.getPartnerList()
						})

					}
				}
			})
		},
		handleEdit(index, item) {
			// 这里可以实现修改功能，比如跳转到编辑页面或显示编辑弹窗
			console.log('编辑合作伙伴:', index, item)
			// uni.navigateTo({
			//   url: '/pagesBusiness/regionalAgent/partner/edit?id=' + index
			// })
		},
		onTabChange(index) {
			this.currentTab = index;
		},
		// 添加合伙人按钮点击事件
		toAddPartner() {
			uni.navigateTo({
				url: '/pagesBusiness/regionalAgent/partner/addPartner'
			});
		}
	}
}
</script>

<style lang="scss" scoped>
.partner {
	.header {
		background: #fff;
	}

	.right-actions {
		margin-right: 20rpx;
		width: 178rpx;
		height: 58rpx;
		opacity: 1;
		border-radius: 8rpx;
		background: #E61C2C;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #fff;
		font-size: 26rpx;
		font-weight: 500;
	}

	.content {
		padding: 20rpx 30rpx;
	}

	.partner-list {
		padding: 0 30rpx;
		background: #fff;
	}

	.partner-item {
		display: flex;
		align-items: center;
		padding: 30rpx 0;
		border-bottom: 1rpx solid #f0f0f0;
	}

	.partner-item:last-child {
		border-bottom: none;
	}

	.avatar {
		width: 90rpx;
		height: 90rpx;
		border-radius: 50%;
		margin-right: 20rpx;
	}

	.user-info {
		flex: 1;
	}

	.nickname {
		font-size: 32rpx;
		color: #333;
		margin-bottom: 8rpx;
	}

	.join-time {
		font-size: 24rpx;
		color: #999;
	}

	.action-buttons {
		display: flex;
		gap: 16rpx;
	}

	.delete-btn,
	.edit-btn {
		padding: 0 24rpx;
		height: 52rpx;
		line-height: 52rpx;
		font-size: 26rpx;
		border-radius: 8rpx;
	}

	.delete-btn {
		color: #E61C2C;
		border: 1rpx solid #E61C2C;
	}

	.edit-btn {
		color: #FF9500;
		border: 1rpx solid #FF9500;
	}
}
</style>
