# 会员页 `handlePublish` 提交数据说明
## 总体结构

```json
{
  "name": "页面名称（后台展示用）",
  "page_type": 2,
  "id": "页面ID（编辑时才携带）",
  "content": {
    "name": "页面名称",
    "title": "页面标题（终端展示）",
    "description": "页面介绍",
    "type": "2",
    "thumb": "分享封面 URL",
    "page_settings": { ... },
    "component_model": [ ... ]
  }
}
```

## `content.page_settings`
- `background`：页面背景色（默认 `#F5F6F7`）。
- `immersive_status`：沉浸式导航开关，`1`=开启、`0`=关闭。
- `immersive_left`：左侧定位，`1`=显示定位、`0`=不显示。
- `immersive_text`：定位文字颜色，`1`=白色、`2`=黑色。
- `immersive_middle_text_locatioin`：中间文字颜色，`1`=白色、`2`=黑色。
- `immersive_middle`：中间模块类型，`1`=搜索框、`2`=图片、`3`=文字。
- `immersive_middle_text`：当类型为文字/图片时的具体内容（文字内容或图片 URL）。
- `navigation_background`：默认导航栏背景色。
- `roll_background`：滚动后导航栏背景色。
- `navigation_text`：导航栏文字颜色，`1`=白色、`2`=黑色。
- `top_background`：顶部背景类型，`1`=渐变色、`2`=背景图。
- `top_background_pic`：顶部背景图 URL。
- `top_background_start_color` ~ `top_background_end_color`：渐变色起/中/终颜色。
- `top_background_height_color` ~ `top_background_end_height`：对应颜色开始的 vh 百分比高度。

## `content.component_model`
数组元素由每个已添加的组件生成。以下列出 `member/index.vue` 中可能出现的组件及字段。

### 轮播图（`carousel_image`）
```json
{
  "component_type": "carousel_image",
  "margin": { "upper": "上", "below": "下", "left": "左", "right": "右" },
  "padding": { "upper": "上", "below": "下", "left": "左", "right": "右" },
  "rounded": { "upper": "左上", "below": "右下", "left": "右上", "right": "左下" },
  "background": "组件背景色",
  "background_status": "1=联动背景 0=关闭",
  "carousel_height": "高度 px",
  "rounded_pic": "图片圆角 px",
  "indication_style": "1=圆点 2=数字",
  "carousel_time": "轮播间隔 ms",
  "list_content": [
    {
      "select_data": "1",
      "picture": "图片 URL",
      "background_pic": "联动背景 URL",
      "link": "跳转链接"
    }
  ]
}
```

### 列表导航（`list_navigation`）
```json
{
  "component_type": "list_navigation",
  "navigation_items": [
    { "navigation_icon": "图标", "text_title": "标题", "select_link": "跳转" }
  ]
}
```

### 单图组（`single_image`）
- 结构同首页：`margin/padding/rounded/background` + `list_content`（图片+链接）。

### 微信广告（`wechat_advert`）
- `display_channel`：展示渠道（默认 `1`）。
- `ad_type`：广告类型。
- `content`：广告 ID。

### 版权设置（`copyright_settings`）
- `first_line`：版权文案。
- `second_line`：客服电话。
- `third_line`：备案信息。

### 会员红包（`member_red`）
- 固定结构，无额外字段。

### 活动红包（`activity_red`）
- `title_text`：标题文字。

### 套餐红包（`thali_red`）
- `is_display`：`1`=显示、`0`=隐藏。
- `left_text`/`right_text`：左右文案。
- `icon_image`：图标 URL。

### 引流二维码（`drainage_qrcode`）
- `button_text`、`button_color`：按钮文案与颜色。
- `qrcode`：二维码图片。
- `image`：主图。
- `title`/`subtitle`：标题/副标题。

### 我的收藏（`favorite`）
- 固定结构，无额外字段。

### 会员信息（`member_information`）
- `setting`：`1` 显示设置入口。
- `service`：`1` 显示客服入口。
- `background`：背景色。
- `background_pic`：背景图。

### 导航块（`navigation`）
- `title`：导航块标题。
- `is_status`：`1`=展示标题。
- `list_content`：与列表导航相同字段的数组。

### 客服（`customer_service`）
- `service_type`：`1`=微信、`2`=其他。
- `icon`：图标 URL。
- `qrcode`：二维码 URL。
- `link`：客服链接或文字。