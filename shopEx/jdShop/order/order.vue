<template>
  <view class="order-page">
    <!-- 顶部标签栏（状态码仍为-1、0、1、2、3） -->
    <view class="tab-bar">
      <view 
        v-for="(item, index) in tabList" 
        :key="index" 
        :class="['tab-item', { active: currentTab === index }]"
        @tap="switchTab(index)"
      >
        {{ item.text }}
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="content">
      <!-- 加载中提示 -->
      <view class="loading-tip" v-if="loading">
        <uni-loading-icon size="12" color="#e60012"></uni-loading-icon>
        <text>加载中...</text>
      </view>
      
      <!-- 无数据提示 -->
      <view class="empty-tip" v-if="!loading && !list.length">
        没有更多数据了
      </view>

      <!-- 订单列表 -->
      <view 
        class="list-item" 
        v-for="(item, idx) in list" 
        :key="item.id" 
        v-else
        @click="gotoDetail(item)"
      >
        <view class="list-item__inner">
          <!-- 订单头信息 -->
          <view class="item-header">
            <view class="order-number">订单号: {{ item.order_number }}</view>
            <!-- <view class="order-time">{{ item.created_at }}</view> -->
          </view>
          
          <!-- 商品信息 -->
          <view class="item-body">
            <image 
              class="goods-img" 
              :src="item.products[0].imageUrl" 
              mode="aspectFill"
            ></image>
            <view class="goods-info">
              <view class="goods-name" >{{ item.products[0].productName }}</view>
              <view class="goods-spec" v-if="item.products[0] && item.products[0].config">{{ item.products[0].config  }}</view>
              <view class="goods-price">¥{{ item.products[0].selPrice }}</view>
            </view>
            <view class="goods-count">x{{ item.products[0].quantity }}</view>
          </view>
          
          <!-- 底部：合计+状态+操作按钮 -->
          <view class="item-footer">
            <view class="total-price">合计: ¥{{ item.pay_price }}</view>
            
            <view class="status-operation">
              <view 
                class="order-status" 
                :style="{ color: item.statusColor }"
              >
                {{ item.statusText }} <!-- 显示新规则的状态文本 -->
              </view>
              
              <view class="operation-btns">
                <!-- 待支付相关状态 -->
                <button v-if="item.status === 0" class="btn pay-btn" @click.stop="handlePay(item)">去支付</button>
				<!-- <button v-if="item.status < 3" class="btn delete-btn" @click.stop="deleteOrder(item)">取消</button> -->
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
const app = getApp()
export default {
  data() {
    return {
      // 标签栏状态码保持不变：-1、0、1、2、3
      tabList: [
        { text: '全部', key: 'all', status: -1 },
        { text: '待支付', key: 'pending', status: 0 },
        { text: '已支付', key: 'paid', status: 1 },
        { text: '已完成', key: 'completed', status: 2 },
        { text: '已取消', key: 'cancelled', status: 3 }
      ],
      currentTab: 0,
      list: [],
      loading: false
    }
  },
  onShow() {
    this.fetchData()
  },
  onLoad() {
    this.fetchData()
  },
  methods: {
    switchTab(index) {
      this.currentTab = index
      this.fetchData()
    },
    fetchData() {
      const currentStatus = this.tabList[this.currentTab].status; // 仍传递-1、0、1、2、3
      this.loading = true;
      
      app.post('three.ApiShopjd/myOrder', {
        "brandCode": "JDVOP",
        "status": currentStatus
      }, (res) => {
        this.loading = false;
        
        if (res.code === 200 && res.data) {
          // 转换原始状态为新规则的显示文本和颜色
          this.list = res.data.map(order => ({
            ...order,
            ...this.getStatusInfo(order.status) // 核心：按新规则转换状态
          }));
        } else {
          this.list = [];
        }
      }, (err) => {
        this.loading = false;
        this.list = [];
        uni.showToast({ title: '获取订单失败', icon: 'none' });
      });
    },
    getStatusInfo(status) {
      const statusNum = Number(status);
      switch(statusNum) {
        case 0:
          return { statusText: '待支付', statusColor: '#e60012' };
        case 1:
          return { statusText: '已支付', statusColor: '#4cd964' };
        case 2:
          return { statusText: '已确认', statusColor: '#4cd964' };
        case 10:
          return { statusText: '订单完成', statusColor: '#007aff' };
        case 12:
          return { statusText: '订单取消', statusColor: '#999' };
        case 13:
          return { statusText: '订单配送单生成', statusColor: '#4cd964' };
        case 14:
          return { statusText: '订单妥投', statusColor: '#4cd964' };
        case 16:
          return { statusText: '退款', statusColor: '#ff9500' };
        case 119:
          return { statusText: '售后单退款', statusColor: '#ff9500' };
        case 11:
          return { statusText: '订单拆分消息', statusColor: '#666' };
        case 15:
          return { statusText: '30分钟未支付取消', statusColor: '#e60012' }; // 新状态
        default:
          return { statusText: '未知状态', statusColor: '#999' };
      }
    },
    // 跳转订单详情
    gotoDetail(order) {
      uni.navigateTo({
        url: `/shopEx/jdShop/order/orderDetail?orderId=${order.id}`
      });
    },
    // 去支付（支持0和15状态）
    handlePay(order) {
      uni.navigateTo({
        url: `/shopEx/jdShop/order/orderDetail?orderId=${order.id}`
      });
    },
    viewLogistics(order) {
      app.goto(`/pages/logistics/index?orderId=${order.id}`)
    },
    viewDetail(order) {
      app.goto(`/pages/orderDetail/index?orderId=${order.id}`)
    },
    deleteOrder(order) {
          uni.showModal({
            title: '提示',
            content: '确定要取消订单吗？',
            success: (res) => {
              if (res.confirm) {
                app.post('three.ApiShopjd/cancelOrder', { outOrderSn: order.order_number,orderSn: order.third_order_number,cancelReason: "不想要了" }, (res) => {
                  if (res.code === 200) {
                    uni.showToast({ title: '取消成功' })
                    this.fetchData()
                  } else {
                    uni.showToast({ title: res.data.message, icon: 'none' })
                  }
                })
              }
            }
          })
        }
  }
}
</script>

<style scoped lang="scss">
/* 样式保持不变 */
.order-page {
  background-color: #f5f5f5;
  min-height: 100vh;
}

.tab-bar {
  display: flex;
  background-color: #fff;
  border-bottom: 1px solid #f5f5f5;
}
.tab-item {
  flex: 1;
  text-align: center;
  padding: 10px 0;
  font-size: 16px;
  color: #333;
  position: relative;
  font-weight: 400;
  transition: color 0.2s;
}
.tab-item.active {
  color: #e60012;
  font-weight: 500;
}
.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  background-color: #e60012;
  border-radius: 1px;
}

.content {
  padding: 10px;
}

.loading-tip, .empty-tip {
  text-align: center;
  padding: 50px 0;
  color: #999;
  font-size: 14px;
}
.loading-tip {
  display: flex;
  align-items: center;
  justify-content: center;
}
.loading-tip uni-loading-icon {
  margin-right: 5px;
}

.list-item {
  margin-bottom: 10px;
}
.list-item__inner {
  background-color: #fff;
  border-radius: 6px;
  padding: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: box-shadow 0.2s;
}
.list-item__inner:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}

.item-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  align-items: flex-start;
}
.order-number {
  font-size: 13px;
  color: #666;
  font-weight: 400;
  white-space: normal;
  word-wrap: break-word;
  line-height: 1.5;
}
.order-time {
  font-size: 12px;
  color: #999;
  font-weight: 300;
  white-space: nowrap;
}

.item-body {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px dashed #f0f0f0;
}
.goods-img {
  width: 72px;
  height: 72px;
  border-radius: 4px;
  margin-right: 12px;
  object-fit: cover;
  overflow: hidden;
  border: 1px solid #f0f0f0;
}
.goods-info {
  flex: 1;
  min-width: 0;
}
.goods-name {
  font-size: 15px;
  color: #333;
  font-weight: 500;
  margin-bottom: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.goods-spec {
  font-size: 13px;
  color: #999;
  font-weight: 400;
  margin-bottom: 6px;
}
.goods-price {
  font-size: 14px;
  color: #e60012;
  font-weight: 500;
}
.goods-count {
  font-size: 13px;
  color: #666;
  font-weight: 400;
  margin-left: auto;
  padding-right: 8px;
}

.item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
}
.total-price {
  color: #e60012;
  font-weight: 500;
  font-size: 14px;
  min-width: 100px;
}

.status-operation {
  display: flex;
  align-items: center;
  gap: 15px;
}
.order-status {
  font-weight: 500;
  font-size: 14px;
  white-space: nowrap;
}

.operation-btns {
  display: flex;
  gap: 8px;
}
.btn {
  padding: 5px 14px;
  font-size: 12px;
  border-radius: 4px;
  line-height: 1.4;
  height: 30px;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}
.btn:active {
  transform: scale(0.98);
  opacity: 0.8;
}
.pay-btn {
  background-color: #e60012;
  color: #fff;
}
.logistics-btn, .detail-btn {
  background-color: #007aff;
  color: #fff;
}
.delete-btn {
  background-color: #f5f5f5;
  color: #666;
  border: 1px solid #e0e0e0;
}
</style>