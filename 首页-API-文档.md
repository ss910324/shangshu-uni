# handlePublish 接口提交数据结构文档

## 请求数据结构

```json
{
  "name": "页面名称（后台查找用）",
  "page_type": "页面类型：1-平台首页，3-自定义页面",
  "id": "页面ID（编辑时必传）",
  "content": {
    "name": "页面名称",
    "title": "页面标题（手机端显示）",
    "description": "页面介绍",
    "type": "首页类型：1-平台首页，7-自定义",
    "thumb": "分享封面图片URL",
    "id": "页面ID",
    "page_settings": {
      "background": "页面背景色（如：#F5F6F7）",
      "immersive_status": "沉浸式导航栏状态：0-关闭，1-开启",
      "immersive_left": "页面左侧显示：0-不显示，1-定位",
      "immersive_text": "定位文字颜色：1-白色，2-黑色",
      "immersive_middle_text_locatioin": "中间文字颜色：1-白色，2-黑色",
      "immersive_middle": "页面中间类型：1-搜索框，2-图片，3-文字",
      "immersive_middle_text": "中间内容（文字或图片URL）",
      "navigation_background": "默认导航栏背景色",
      "roll_background": "滚动后导航栏背景色",
      "navigation_text": "导航栏文字颜色：1-白色，2-黑色",
      "top_background": "顶部背景类型：1-渐变色，2-背景图",
      "top_background_pic": "顶部背景图片URL",
      "top_background_start_color": "渐变开始颜色",
      "top_background_height_color": "渐变开始颜色高度（vh单位）",
      "top_background_middle_color": "渐变中间颜色",
      "top_background_middle_height": "渐变中间颜色高度（vh单位）",
      "top_background_end_color": "渐变结束颜色",
      "top_background_end_height": "渐变结束颜色高度（vh单位）"
    },
    "component_model": [
      // 组件数组，根据组件类型不同，结构不同
    ]
  }
}
```

## 组件类型说明

### 1. 定位+搜索 (location)

```json
{
  "component_type": "location",
  "background": "组件背景色",
  "colour_setting": {
    "box": "定位框背景色",
    "text": "定位文字颜色",
    "search_box": "搜索框背景色",
    "search_box_text": "搜索框文字颜色"
  },
  "search_box_content": "搜索框占位文字",
  "search_box_status": "搜索内容类型：1-平台，2-团购，3-帖子，4-全部"
}
```

### 2. 固定搜索框 (fixed_search)

```json
{
  "component_type": "fixed_search",
  "background": "组件背景色",
  "colour_setting": {
    "box": "输入框背景色",
    "frame": "输入框边框颜色",
    "text": "文字颜色",
    "icon": "图标颜色"
  },
  "button_settings": "搜索按钮显示：0-隐藏，1-显示",
  "button_set": {
    "background": "按钮背景色",
    "frame": "按钮边框颜色",
    "text": "按钮文字颜色",
    "search_text": "按钮文字"
  },
  "search_box_content": "搜索框占位文字",
  "search_box_status": "搜索内容类型：1-平台，2-团购，3-帖子，4-全部"
}
```

### 3. 导航栏 (navigation_bar)

```json
{
  "component_type": "navigation_bar",
  "margin": {
    "upper": "上边距（px）",
    "below": "下边距（px）",
    "left": "左边距（px）",
    "right": "右边距（px）"
  },
  "padding": {
    "upper": "上内边距（px）",
    "below": "下内边距（px）",
    "left": "左内边距（px）",
    "right": "右内边距（px）"
  },
  "rounded": {
    "upper": "左上圆角（px）",
    "below": "右下圆角（px）",
    "left": "右上圆角（px）",
    "right": "左下圆角（px）"
  },
  "background": "组件背景色",
  "immersive_status": "沉浸式显示数量：1-3个，2-4个，3-5个",
  "perpage_num": "每页显示数量",
  "is_page": "是否显示分页：0-不显示，1-显示",
  "page_button_color": "分页按钮颜色",
  "paging_type": "分页方式：manual-手动",
  "data_source": "数据来源：manual-手动，merchant-商家分类，platform-帖子分类，takeout-团购分类",
  "navigation_data": "导航数据来源：1-手动选择，2-商家分类，3-帖子分类，4-团购分类",
  "list_content": [
    {
      "navigation_icon": "导航图标URL",
      "text_title": "文字名称",
      "select_link": "跳转链接",
      "subscript": "角标类型：0-无，1-文字，2-圆点，3-图片",
      "subscript_content": {
        "text_color": "角标文字内容",
        "text_font_color": "角标文字颜色",
        "background": "角标背景颜色",
        "pic": "角标图片URL"
      }
    }
  ]
}
```

### 4. 公告 (notice)

```json
{
  "component_type": "notice",
  "background": "组件背景色",
  "colour_setting": {
    "colour": "内层背景色",
    "text_color": "文字颜色"
  },
  "icon": "公告图标URL",
  "content": "公告内容类型：platform-平台公告"
}
```

### 5. 标签组 (label_group)

```json
{
  "component_type": "label_group",
  "margin": { "upper": "上", "below": "下", "left": "左", "right": "右" },
  "padding": { "upper": "上", "below": "下", "left": "左", "right": "右" },
  "rounded": { "upper": "左上", "below": "右下", "left": "右上", "right": "左下" },
  "background": "组件背景色",
  "style": "标签样式：1-默认",
  "layout": "标签布局：1-默认",
  "tag_background": "标签背景色",
  "tag_text_color": "标签文字颜色",
  "list_content": [
    {
      "label_text": "标签文字",
      "text_color": "文字颜色",
      "background": "背景颜色",
      "link": "跳转链接"
    }
  ]
}
```

### 6. 单图组 (single_image)

```json
{
  "component_type": "single_image",
  "margin": { "upper": "上", "below": "下", "left": "左", "right": "右" },
  "padding": { "upper": "上", "below": "下", "left": "左", "right": "右" },
  "rounded": { "upper": "左上", "below": "右下", "left": "右上", "right": "左下" },
  "background": "组件背景色",
  "list_content": [
    {
      "picture": "图片URL",
      "link": "跳转链接"
    }
  ]
}
```

### 7. 热区 (hot_area)

```json
{
  "component_type": "hot_area",
  "margin": { "upper": "上", "below": "下", "left": "左", "right": "右" },
  "padding": { "upper": "上", "below": "下", "left": "左", "right": "右" },
  "rounded": { "upper": "左上", "below": "右下", "left": "右上", "right": "左下" },
  "background": "组件背景色",
  "background_type": "背景类型：manual-手动",
  "gradient_start": "渐变开始颜色",
  "gradient_end": "渐变结束颜色",
  "background_img": "背景图片URL",
  "title": "标题文字",
  "subtitle": "副标题文字",
  "list_content": [
    {
      "picture": "图片URL",
      "link": "跳转链接",
      "label": "标签文字",
      "font_size": "字体大小",
      "text_top": "文字距离顶部距离",
      "area_width": "热区宽度",
      "area_height": "热区高度",
      "offset_left": "距离左侧偏移",
      "offset_top": "距离顶部偏移"
    }
  ]
}
```

### 8. 轮播图 (carousel_image)

```json
{
  "component_type": "carousel_image",
  "margin": { "upper": "上", "below": "下", "left": "左", "right": "右" },
  "padding": { "upper": "上", "below": "下", "left": "左", "right": "右" },
  "rounded": { "upper": "左上", "below": "右下", "left": "右上", "right": "左下" },
  "background": "组件背景色",
  "background_status": "页面背景联动：0-关闭，1-开启",
  "carousel_height": "轮播图高度（px）",
  "rounded_pic": "图片圆角（px）",
  "indication_style": "指示器样式：1-圆点，2-数字",
  "carousel_time": "轮播时间间隔（毫秒）",
  "list_content": [
    {
      "select_data": "选择数据：1-手动选择",
      "picture": "轮播图片URL",
      "background_pic": "页面背景图片URL",
      "link": "跳转链接"
    }
  ]
}
```

### 9. 图片橱窗 (picture_showcase)

```json
{
  "component_type": "picture_showcase",
  "layout_method": "布局方式：1-橱窗样式，2-两列，3-三列",
  "content_list": [
    {
      "picture": "图片URL",
      "link": "跳转链接"
    }
  ]
}
```

### 10. 标题 (headline)

```json
{
  "component_type": "headline",
  "align": "对齐方式：1-左对齐，2-居中，3-右对齐",
  "font_size": "字体大小",
  "icon_size": "图标大小",
  "title": "标题文字",
  "subtitle": "副标题文字",
  "title_color": "标题颜色",
  "subtitle_color": "副标题颜色",
  "more": "显示更多：0-不显示，1-显示",
  "more_text": "更多文字",
  "more_link": "更多链接",
  "more_color": "更多文字颜色",
  "icon": "图标URL"
}
```

### 11. 列表导航 (list_navigation)

```json
{
  "component_type": "list_navigation",
  "navigation_items": [
    {
      "navigation_icon": "导航图标URL",
      "text_title": "文字标题",
      "select_link": "跳转链接"
    }
  ]
}
```

### 12. 订单弹幕 (bullet_chat)

```json
{
  "component_type": "bullet_chat",
  "order_read": "订单读取：1-默认"
}
```

### 13. 返回顶部 (back_top)

```json
{
  "component_type": "back_top"
}
```

### 14. 分割线 (divider)

```json
{
  "component_type": "divider",
  "align": "对齐方式：1-默认",
  "height": "高度（px）",
  "color": "颜色"
}
```

### 15. 卡片式导航 (open_navigation)

```json
{
  "component_type": "open_navigation",
  "card_list": [
    {
      "icon": "图标URL",
      "title_text": "标题文字",
      "describe": "描述文字",
      "link": "跳转链接"
    }
  ]
}
```

### 16. 警告提示 (warning_prompt)

```json
{
  "component_type": "warning_prompt",
  "type": "提示类型：1-成功，2-警告，3-错误，4-信息",
  "title": "标题",
  "description": "描述",
  "close_button": "关闭按钮：0-不显示，1-显示"
}
```

### 17. 微信广告 (wechat_advert)

```json
{
  "component_type": "wechat_advert",
  "display_channel": "显示渠道：1-默认",
  "ad_type": "广告类型：1-默认",
  "content": "广告ID"
}
```

### 18. 视频播放 (video_playback)

```json
{
  "component_type": "video_playback",
  "align": "比例：1-默认",
  "share_cover": "分享封面URL",
  "source": "视频来源：1-默认",
  "link": "视频URL"
}
```

### 19. 活动组 (active_set)

```json
{
  "component_type": "active_set",
  "active_items": [
    {
      "icon": "图标URL",
      "title": "活动标题",
      "describe": "描述文字",
      "link": "跳转链接"
    }
  ]
}
```

### 20. 商家列表 (business_listings)

```json
{
  "component_type": "business_listings",
  "title": "显示标题：0-不显示，1-显示",
  "time_filter": "时间筛选：0-不显示，1-显示",
  "other_filter": "其他筛选：0-不显示，1-显示",
  "score": "评分：0-不显示，1-显示",
  "sales_volume": "销量：0-不显示，1-显示",
  "red_label": "会员红包标签：0-不显示，1-显示",
  "every_day": "天天特价标签：0-不显示，1-显示",
  "store_label": "活动标签：0-不显示，1-显示",
  "delivery_label": "配送标签：0-不显示，1-显示",
  "Platform_delivery": {
    "text_color": "平台配送文字颜色",
    "background": "平台配送背景颜色"
  },
  "store_delivery": {
    "text_color": "商家配送文字颜色",
    "background": "商家配送背景颜色"
  },
  "hot_sales": "热销商品：0-不显示，1-显示",
  "hot_goods_num": "热销商品数量",
  "store_logo": {
    "width": "商家Logo宽度（px）",
    "height": "商家Logo高度（px）",
    "rounded": "商家Logo圆角（px）"
  },
  "store_data": "商家数据来源：1-全部商家，2-指定分类，3-指定商圈",
  "store_data_ids": "商家数据ID（分类或商圈ID）",
  "insert_advert": "插入广告：0-不显示，1-显示",
  "advert_list": [
    {
      "advert_page": "广告页面ID"
    }
  ]
}
```

### 21. 商家组 (merchant_group)

```json
{
  "component_type": "merchant_group",
  "score": "评分：0-不显示，1-显示",
  "sales_volume": "销量：0-不显示，1-显示",
  "red_label": "会员红包标签：0-不显示，1-显示",
  "every_day": "优惠券标签：0-不显示，1-显示",
  "store_label": "活动标签：0-不显示，1-显示",
  "delivery_label": "配送标签：0-不显示，1-显示",
  "Platform_delivery": {
    "text_color": "平台配送文字颜色",
    "background": "平台配送背景颜色"
  },
  "store_delivery": {
    "text_color": "商家配送文字颜色",
    "background": "商家配送背景颜色"
  },
  "hot_sales": "热销商品：0-不显示，1-显示",
  "hot_goods_num": "热销商品数量",
  "store_logo": {
    "width": "商家Logo宽度（px）",
    "height": "商家Logo高度（px）",
    "rounded": "商家Logo圆角（px）"
  },
  "store_data": "商家数据来源：1-手动选择，2-系统推荐，3-指定分类，4-指定商圈",
  "store_data_ids": [
    {
      "store_id": "商家ID"
    }
  ]
}
```

### 22. 品牌商家 (brand_store)

```json
{
  "component_type": "brand_store",
  "store_data": "商家数据来源：1-手动选择，2-系统推荐",
  "store_list": [
    {
      "store_id": "商家ID",
      "describe": "描述文字"
    }
  ]
}
```

### 23. 活动商品 (activity_products)

```json
{
  "component_type": "activity_products",
  "title": "活动标题",
  "describe": "活动描述",
  "products_data": "商品数据来源：1-手动选择，2-天天特价，5-最近热销",
  "products_list": [
    {
      "icon": "商品图片URL",
      "title": "商品名称",
      "current_price": "当前价格",
      "original_price": "原价"
    }
  ]
}
```

### 24. 天天特价 (daily_special)

```json
{
  "component_type": "daily_special",
  "title": "标题",
  "subtitle": "副标题",
  "display_form": "显示形式：1-多页滑动",
  "goods_num": "商品展示数量"
}
```

### 25. 为您优选 (selected_you)

```json
{
  "component_type": "selected_you",
  "title": "标题",
  "subtitle": "副标题",
  "display_form": "显示形式：1-网格，2-轮播",
  "goods_num": "商品数量",
  "store_data": "商家数据来源：1-手动选择，2-系统推荐",
  "store_content": [
    {
      "store_id": "商家ID",
      "store_logo": "商家Logo URL",
      "store_name": "商家名称"
    }
  ]
}
```

### 26. 版权设置 (copyright_settings)

```json
{
  "component_type": "copyright_settings",
  "first_line": "第一行（版权信息）",
  "second_line": "第二行（客服电话）",
  "third_line": "第三行（备案信息）"
}
```

### 27. 购物车 (shopping_cart)

```json
{
  "component_type": "shopping_cart",
  "icon_color": "图标颜色",
  "background": "背景颜色",
  "icon_size": "图标大小（px）",
  "icon": "图标URL"
}
```

### 28. 客服 (customer_service)

```json
{
  "component_type": "customer_service",
  "service_type": "服务类型：1-微信，2-其他",
  "icon": "图标URL",
  "qrcode": "二维码URL",
  "link": "链接文字"
}
```

### 29. 会员红包 (member_red)

```json
{
  "component_type": "member_red"
}
```

### 30. 活动红包 (activity_red)

```json
{
  "component_type": "activity_red",
  "title_text": "标题文字"
}
```

### 31. 套餐红包 (thali_red)

```json
{
  "component_type": "thali_red",
  "is_display": "是否显示：0-不显示，1-显示",
  "left_text": "左侧文字",
  "right_text": "右侧文字",
  "icon_image": "图标图片URL"
}
```

### 32. 引流二维码 (drainage_qrcode)

```json
{
  "component_type": "drainage_qrcode",
  "button_text": "按钮文字",
  "button_color": "按钮颜色",
  "qrcode": "二维码URL",
  "image": "图片URL",
  "title": "标题",
  "subtitle": "副标题"
}
```

### 33. Tab栏 (tab_bar)

```json
{
  "component_type": "tab_bar",
  "background": "组件背景色",
  "active_tab_color": "激活Tab颜色",
  "inactive_tab_color": "未激活Tab颜色",
  "search_background": "搜索框背景色",
  "search_text_color": "搜索框文字颜色",
  "search_icon_color": "搜索图标颜色",
  "search_placeholder": "搜索框占位文字",
  "tab_list": [
    {
      "label": "Tab标签",
      "link": "跳转链接"
    }
  ]
}
```

### 34. 商品 (product_tab)

```json
{
  "component_type": "product_tab",
  "tab_key": "Tab键值",
  "tab_label": "Tab标签",
  "button_text": "按钮文字",
  "show_promo_badge": "显示促销角标：0-不显示，1-显示",
  "show_cart_button": "显示购物车按钮：0-不显示，1-显示",
  "show_buy_button": "显示购买按钮：0-不显示，1-显示",
  "products_list": [
    {
      "icon": "商品图片URL",
      "title": "商品名称",
      "current_price": "当前价格",
      "original_price": "原价",
      "sales_count": "销量"
    }
  ]
}
```

### 35. 超级红包 (super_red)

```json
{
  "component_type": "super_red",
  "is_display": "是否显示：0-不显示，1-显示"
}
```

### 36. 启动广告 (start_advert)

```json
{
  "component_type": "start_advert",
  "content_setting": {
    "status": "状态：1-启用",
    "display": "显示：1-默认",
    "interval_time": "间隔时间（秒）",
    "display_num": "显示次数"
  },
  "list_content": [
    {
      "icon": "广告图片URL",
      "list_link": "跳转链接"
    }
  ]
}
```

## 通用字段说明

### margin / padding / rounded 结构
- `upper`: 上/左上
- `below`: 下/右下
- `left`: 左/右上
- `right`: 右/左下

### 颜色字段
所有颜色字段支持：
- 十六进制颜色值（如：`#FFE235`）
- RGB/RGBA 值
- 渐变色（如：`linear-gradient(...)`）

### 图片字段
所有图片字段为图片的完整URL地址

### 链接字段
所有链接字段支持：
- 内部页面路由
- 外部URL
- 空字符串（无跳转）

