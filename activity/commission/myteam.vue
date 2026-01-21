<template>
  <view class="page">
    <view class="card">
      <view class="card-row title-row">
        <view class="col-left">成员信息（{{ members.length }}）</view>
      </view>
      <view v-if="members && members.length > 0">
        <block v-for="(m, idx) in members" :key="idx">
          <view class="card-row">
            <image
              class="avatar"
              :src="m.avatar_url || getImagePath('avatar.png')"
              mode="aspectFill"
            />
            <view class="meta">
              <view class="name"
                >{{ m.nickname || realname }}(ID:{{ m.id }})</view
              >
              <view class="meta-row">
                <text class="date">{{ m.created_at || "" }}</text>
              </view>
              <!-- <view class="meta-row">
              <text class="level">等级：LV{{ Number(m.level)}}</text>
            </view> -->
              <view class="meta-row">推荐人ID: {{ m.parent_id }}</view>
            </view>
          </view>

          <view class="divider" v-if="idx !== members.length - 1"></view>
        </block>
      </view>
      <block v-else>
        <view class="empty-tip"> 暂无团队成员 </view>
      </block>
    </view>
  </view>
</template>

<script>
import { getSubMemberApi } from "../api/index.js";
import { getImagePath } from "@/utils/imageHelper.js";
export default {
  name: "myTeamStatic",
  data() {
    return {
      members: [],
    };
  },
  mounted() {
    this.getSubMember();
  },
  methods: {
    getImagePath,
    getSubMember() {
      getSubMemberApi({}).then((res) => {
        if (res.code === 200 && res.data) {
          this.members = res.data.sub_member || [];
        }
      });
    },
  },
};
</script>

<style scoped>
.page {
  padding: 20rpx;
  background: #f6f6f6;
  min-height: 100vh;
}
.card {
  background: #fff;
  border-radius: 12rpx;
  overflow: hidden;
  box-shadow: 0 6rpx 16rpx rgba(0, 0, 0, 0.03);
}
.title-row {
  display: flex;
  justify-content: space-between;
  padding: 20rpx 18rpx;
  border-bottom: 1rpx solid #f2f2f2;
  color: #666;
  font-size: 24rpx;
}
.card-row {
  display: flex;
  align-items: center;
  padding: 18rpx;
}
.avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 12rpx;
  margin-right: 16rpx;
}
.meta {
  flex: 1;
  min-width: 0;
}
.name {
  font-size: 28rpx;
  color: #222;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.meta-row {
  display: flex;
  gap: 16rpx;
  color: #333;
  font-size: 24rpx;
}
.amount {
  width: 110rpx;
  text-align: right;
  font-size: 28rpx;
  font-weight: 700;
  color: #e61c2c;
}
.amount.zero {
  color: #999;
}
.divider {
  height: 1rpx;
  background: #f2f2f2;
  margin: 0 18rpx;
}
.empty-tip {
  text-align: center;
  padding: 60rpx 0;
  color: #999;
  font-size: 28rpx;
}
</style>