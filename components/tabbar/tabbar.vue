<template>
    <view class="tabbar">
        <view v-for="(item, index) in filteredTabList" :key="index" class="tabbar-item"
            :class="{ active: currentIndex == index }" @click="switchTab(item, index)">
            <image class="tabbar-icon"
                :src="currentIndex == index ? resolveImageUrl(item.selectedIconPath) : resolveImageUrl(item.iconPath)"
                mode="aspectFit" />
            <text class="tabbar-text" :style="{ color: currentIndex == index ? activeText : text }">
                {{ item.text }}
            </text>
        </view>
    </view>
</template>

<script>
import { getMemberTabbarPage } from '@/api/member'
import { resolveImageUrl } from '@/utils/url'
export default {
    name: "tabbar",
    props: {
        currentPage: {
            type: String,
            default: ''
        },
    },
    data() {
        return {
            tabList: [], // tabBar 数据
            currentIndex: '0', // 当前选中的索引
            activeText: '',
            text: '',
			decorateId: 0,
        }
    },
    mounted() {
        this.fetchMemberPage()
    },
    computed: {
        // 过滤 show === true 的数据
        filteredTabList() {
            return this.tabList.filter(item => item.show);
        }
    },
    methods: {
        resolveImageUrl,
        syncCurrentIndex() {
            const index = this.tabList.findIndex(tab => tab.pagePath === this.currentPage);
            this.currentIndex = index !== -1 ? index : 0; // 默认选中第一个 tab
        },
		// 获取装修id
		getDecorate() {
			getDecorateApi().then(res => {
				if (res.code == 200) {
					this.fetchMemberPage(res.data.menu_page_id)
					uni.setStorageSync('decorateId', res.data)
				}
			})
		},

        async fetchMemberPage(val) {
            try {
                const res = await getMemberTabbarPage({ id: val || uni.getStorageSync('decorateId')['menu_page_id'] })
                const result = res.data.content
                if (res && res.code === 200) {
                    this.activeText = result.text_color.selected
                    this.text = result.text_color.default
                    this.tabList = result.style_content.map(item => ({
                        pagePath: item.link,
                        text: item.text,
                        iconPath: item.original_default_icon,
                        selectedIconPath: item.original_selected_icon,
                        show: item.show
                    }));
                    this.syncCurrentIndex();
                }

            } catch (error) {
                console.error('获取会员页面数据失败', error)
                uni.showToast({
                    title: '页面数据加载失败',
                    icon: 'none'
                })
            }
        },
        switchTab(item) {
            this.currentIndex = this.tabList.findIndex(tab => tab.pagePath == this.currentPage);
            uni.switchTab({
                url: `/${item.pagePath}`,
            });
        },
    }
}
</script>

<style scoped>
.tabbar {
    display: flex;
    justify-content: space-around;
    align-items: center;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 150rpx;
    background-color: #fff;
    box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.1);
    box-sizing: border-box;
    padding-bottom: 35rpx;
}

.tabbar-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.tabbar-icon {
    width: 50rpx;
    height: 50rpx;
}

.tabbar-text {
    font-size: 24rpx;
    margin-top: 8rpx;
}

.active .tabbar-text {
    font-weight: bold;
}
</style>