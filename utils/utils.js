let menudata = [];
let platform = 'wx';
export function getparams(url) {
    if (url.indexOf('?') === -1) return {};
    var query = url.split('?')[1];
    var vars = query.split("&");
    var params = {};
    for (var i = 0; i < vars.length; i++) {
        var pair = vars[i].split("=");
        params[pair[0]] = pair[1];
    }
    return params;
}
export function inArray(search, array) {
    for (var i in array) {
        if (array[i] == search) {
            return true;
        }
    }
    return false;
}
export function isNull(e) {
    return e == undefined || e == "undefined" || e == null || e == "";
}
export function goto(tourl, opentype) {
    var app = this;
    var params = getparams(tourl);
    if (params && params.reloadthispage == 1) {
        var thispage = getCurrentPages().pop();
        thispage.$vm.opt = params;
        thispage.$vm.getdata();
        return;
    }
    if (isNull(opentype) && tourl) {
        //var currentIndex = -1;
        var tablist = menudata['list'];
        if (tablist) {
            for (var i = 0; i < tablist.length; i++) {
                if (tablist[i]['pagePath'] == tourl) {
                    opentype = 'reLaunch';
                }
            }
        }
    }
    if (tourl.indexOf('pages/') === 0) tourl = '/' + tourl;
    if (tourl.indexOf('/pages/commission/') === 0) tourl = tourl.replace('/pages/commission/',
        '/activity/commission/'); //2.4.2
    if (tourl.indexOf('/pages/sign/') === 0) tourl = tourl.replace('/pages/sign/',
        '/pagesExt/sign/'); //2.4.3
    if (tourl.indexOf('/pages/business/') === 0) tourl = tourl.replace('/pages/business/',
        '/pagesExt/business/'); //2.4.3
    if (tourl.indexOf('/pages/lipin/') === 0) tourl = tourl.replace('/pages/lipin/',
        '/pagesExt/lipin/'); //2.4.3
    if (tourl.indexOf('/pages/order/') === 0) tourl = tourl.replace('/pages/order/',
        '/pagesExt/order/'); //2.4.4
    if (tourl.indexOf('/pages/coupon/') === 0) tourl = tourl.replace('/pages/coupon/',
        '/pagesExt/coupon/'); //2.4.8
    if (tourl.indexOf('/pages/my/') === 0 && tourl.indexOf('/pages/my/usercenter') !== 0) tourl = tourl
        .replace('/pages/my/', '/pagesExt/my/'); //2.4.6
    if (tourl.indexOf('/activity/dscj/') === 0) tourl = tourl.replace('/activity/dscj/',
        '/pagesA/dscj/'); //2.5.1
    if (tourl.indexOf('/activity/hongbaoEveryday/') === 0) tourl = tourl.replace(
        '/activity/hongbaoEveryday/', '/pagesA/hongbaoEveryday/'); //2.5.1
    if (tourl.indexOf('/activity/searchmember/') === 0) tourl = tourl.replace('/activity/searchmember/',
        '/pagesA/searchmember/'); //2.5.1
    if (tourl.indexOf('/pages/money/') === 0) tourl = tourl.replace('/pages/money/',
        '/pagesExt/money/'); //2.5.4
    if (tourl.indexOf('/pages/pay/') === 0) tourl = tourl.replace('/pages/pay/', '/pagesExt/pay/'); //2.5.4
    if (tourl.indexOf('/pages/article/') === 0) tourl = tourl.replace('/pages/article/',
        '/pagesExt/article/'); //2.5.5
    if (tourl.indexOf('/pages/form/') === 0) tourl = tourl.replace('/pages/form/',
        '/pagesA/form/'); //2.5.5
    if (tourl.indexOf('/admin/order/maidanlog') === 0) tourl = tourl.replace('/admin/order/maidanlog/',
        '/adminExt/order/maidanlog'); //2.5.5
    if (tourl.indexOf('/pages/shop/buy') === 0) tourl = tourl.replace('/pages/shop/buy',
        '/pagesB/shop/buy'); //2.5.9
    if (tourl.indexOf('/activity/express/') === 0) tourl = tourl.replace('/activity/express/',
        '/pagesB/express/'); //2.6.1
    if (tourl.indexOf('/activity/workorder/') === 0) tourl = tourl.replace('/activity/workorder/',
        '/pagesB/workorder/'); //2.6.1
    if (tourl.indexOf('/pages/address/') === 0) tourl = tourl.replace('/pages/address/',
        '/pagesB/address/'); //2.6.1
    if (tourl.indexOf('/pages/kefu/index') === 0) tourl = tourl.replace('/pages/kefu/index/',
        '/pagesB/kefu/index/'); //2.6.1
    if (tourl.indexOf('/pages/index/getpwd') === 0) tourl = tourl.replace('/pages/index/getpwd/',
        '/pagesB/index/getpwd/'); //2.6.1
    if (tourl.indexOf('/pages/maidan/') === 0) tourl = tourl.replace('/pages/maidan/',
        '/pagesB/maidan/'); //2.6.2
    if (tourl.indexOf('/pages/shop/commentlist') === 0) tourl = tourl.replace('/pages/shop/commentlist',
        '/pagesB/shop/commentlist'); //2.6.2
    if (tourl.indexOf('/pages/shop/classify2') === 0) tourl = tourl.replace('/pages/shop/classify2',
        '/pagesB/shop/classify2'); //2.6.4
    if (tourl.indexOf('/activity/yuyue/') === 0) tourl = tourl.replace('/activity/yuyue/',
        '/yuyue/yuyue/'); //2.6.6

    // #ifdef MP-WEIXIN
    if (platform == 'wx' && tourl.indexOf('https://work.weixin.qq.com/kfid/') === 0) {
        wx.openCustomerServiceChat({
            extInfo: {
                url: tourl
            },
            corpId: app.globalData.initdata.corpid,
            success(res) { },
            fail(res) {
                console.log('openCustomerServiceChat');
                console.log(res);
                app.alert(res.errCode + ' ' + res.errmessage);
            },
        });
        return;
    }
    // #endif
    if (tourl == 'scan::') {
        if (platform == 'h5') {
            app.alert('请使用微信扫一扫功能扫码');
            return;
        } else if (platform == 'mp') {
            //#ifdef H5
            var jweixin = require('jweixin-module');
            jweixin.ready(function () { //需在用户可能点击分享按钮前就先调用
                jweixin.scanQRCode({
                    needResult: 0, // 默认为0，扫描结果由微信处理，1则直接返回扫描结果，
                    scanType: ["qrCode", "barCode"], // 可以指定扫二维码还是一维码，默认二者都有
                    success: function (res) {
                        var content = res.resultStr; // 当needResult 为 1 时，扫码返回的结果
                        //app.goto(content);
                    }
                });
            });
            //#endif
        } else {
            // #ifndef H5
            uni.scanCode({
                success: function (res) {
                    console.log(res);
                    if (res.path) {
                        app.goto('/' + res.path);
                    } else {
                        var content = res.result;
                        app.goto(content);
                    }
                }
            });
            // #endif
        }
        return;
    }
    if (tourl == 'share::') {
        if (platform == 'h5' || platform == 'mp') {
            app.error('点击右上角发送给好友或分享到朋友圈');
        }
        if (platform == 'app') {
            //#ifdef APP-PLUS
            uni.showActionSheet({
                itemList: ['发送给微信好友', '分享到微信朋友圈'],
                success: function (res) {
                    if (res.tapIndex >= 0) {
                        var scene = 'WXSceneSession';
                        if (res.tapIndex == 1) {
                            scene = 'WXSenceTimeline';
                        }
                        var sharedata = {};
                        sharedata.provider = 'weixin';
                        sharedata.type = 0;
                        sharedata.scene = scene;
                        sharedata.title = app.globalData.initdata.name;
                        var fullurl = app._fullurl();
                        if (app.globalData.mid > 0) {
                            fullurl += (fullurl.indexOf('?') === -1 ? '?' : '&') + 'pid=' + app
                                .globalData.mid
                        }
                        sharedata.href = app.globalData.pre_url + '/h5/' + app.globalData.aid +
                            '.html#' + fullurl;
                        sharedata.imageUrl = app.globalData.initdata.logo;
                        sharedata.summary = app.globalData.initdata.desc;

                        var sharelist = app.globalData.initdata.sharelist;
                        if (sharelist) {
                            for (var i = 0; i < sharelist.length; i++) {
                                if (sharelist[i]['indexurl'] == app._fullurl()) {
                                    sharedata.title = sharelist[i].title;
                                    sharedata.summary = sharelist[i].desc;
                                    sharedata.imageUrl = sharelist[i].pic;
                                    if (sharelist[i].url) {
                                        var sharelink = sharelist[i].url;
                                        if (sharelink.indexOf('/') === 0) {
                                            sharelink = app.globalData.pre_url + '/h5/' + app
                                                .globalData.aid + '.html#' + sharelink;
                                        }
                                        if (app.globalData.mid > 0) {
                                            sharelink += (sharelink.indexOf('?') === -1 ? '?' :
                                                '&') + 'pid=' + app.globalData.mid;
                                        }
                                        sharedata.href = sharelink;
                                    }
                                }
                            }
                        }
                        uni.share(sharedata);
                    }
                }
            });
            //#endif
        }
        return;
    }
    if (!tourl || tourl == 'contact::' || tourl == 'share::') return;
    if (tourl.indexOf('tel::') === 0) {
        //打电话
        // #ifdef APP-PLUS
        let result = this.$store.dispatch("requestPermissions", 'CALL_PHONE')
        if (result !== 1) return;
        // #endif
        tourl = tourl.slice(5);
        uni.makePhoneCall({
            phoneNumber: tourl
        });
        return;
    }
    if (tourl.indexOf('tel:') === 0) {
        //打电话
        // #ifdef APP-PLUS
        let result = this.$store.dispatch("requestPermissions", 'CALL_PHONE')
        if (result !== 1) return;
        // #endif
        tourl = tourl.slice(4);
        uni.makePhoneCall({
            phoneNumber: tourl
        });
        return;
    }
    if (tourl.indexOf('url::') === 0) { //外部链接
        //外部链接奖励
        app.get('ApiIndex/getCustom', {
            type: 'wurl_reward',
            tourl: tourl
        }, function (customs) { });
        if (platform == 'h5' || platform == 'mp') {
            location.href = tourl.slice(5);
        } else {
            tourl = '/pages/index/webView?url=' + encodeURIComponent(tourl.slice(5));
        }
    }
    if (tourl.indexOf('https://') === 0 || tourl.indexOf('http://') === 0) { //外部链接
        //外部链接奖励
        app.get('ApiIndex/getCustom', {
            type: 'wurl_reward',
            tourl: tourl
        }, function (customs) { });
        //判断外链参数
        if (app.globalData.initdata) {
            if (app.globalData.initdata.encryptparamtype == 1) {
                tourl += (tourl.indexOf('?') > 0 ? '&' : '?') + 'dianda_aid=' + app.globalData.aid +
                    '&dianda_mid=' + app.globalData.mid;
            } else if (app.globalData.initdata.encryptparamtype == 2 && app.globalData.initdata
                .encryptparam) {
                //加密参数「对接阶段保留明文」
                tourl += (tourl.indexOf('?') > 0 ? '&' : '?') + 'dianda_aid=' + app.globalData.aid +
                    '&dianda_mid=' + app.globalData.mid;
                tourl += (tourl.indexOf('?') > 0 ? '&' : '?') + 'dianda=' + app.globalData.initdata
                    .encryptparam
            }
        }
        //绑定公众号追加mid
        if (tourl.indexOf('ApiMpBind/mpbind') > 0) {
            tourl += '&mid=' + app.globalData.mid;
        }

        if (platform == 'h5' || platform == 'mp') {
            location.href = tourl;
        } else {
            tourl = '/pages/index/webView?url=' + encodeURIComponent(tourl);
        }
    }
    if (tourl.indexOf('miniProgram::') === 0) {
        //其他小程序
        tourl = tourl.slice(13);
        var tourlArr = tourl.split('|'); //console.log(tourlArr)
        var sendmid = false; //是否传递此平台用户ID
        if (tourlArr && tourlArr.length >= 1) {
            for (var i = 0; i < tourlArr.length; i++) {
                if (tourlArr[i] == 'sendmid') {
                    sendmid = true;
                }
            }
        }
        var params = {
            tourl: tourl,
            tourlArr: tourlArr
        }
        if (sendmid) {
            app.post('ApiMy/getmemberinfo', {}, function (res) {
                if (res.status == 1) {
                    params['sendmid'] = true;
                    params['othermid'] = res.data.id;
                    app.toMiniProgram(params);
                } else {
                    app.alert('登录失败')
                }
            });
        } else {
            app.toMiniProgram(params);
        }
        return;
    }
    if (tourl.indexOf('embeddedMiniProgram::') === 0) {
        console.log('半屏小程序打开');
        tourl = tourl.slice(21);
        var tourlArr = tourl.split('|');
        console.log(tourlArr)
        uni.openEmbeddedMiniProgram({
            appId: tourlArr[0],
            path: tourlArr[1] ? tourlArr[1] : '',
            extraData: {},
            success(res) {
                console.log('半屏小程序打开');
            }
        })
    }
    if (tourl == 'getmembercard::') {
        //领取会员卡
        app.post('ApiCoupon/getmembercardparam', {
            card_id: ''
        }, function (res) {
            if (res.status == 0) {
                app.alert(res.message);
                return;
            }
            if (platform == 'wx') {
                uni.navigateToMiniProgram({
                    appId: 'wxeb490c6f9b154ef9',
                    // 固定为此appid，不可改动
                    extraData: res.extraData,
                    // 包括encrypt_card_id outer_str biz三个字段，须从step3中获得的链接中获取参数
                    success: function () { },
                    fail: function () { },
                    complete: function () { }
                });
            } else {
                location.href = res.ret_url;
            }
        });
        return;
    }
    if (tourl.indexOf('location::') === 0) {
        //坐标导航
        tourl = tourl.slice(10);
        var tourlArr = tourl.split('|');
        var jwd = tourlArr[1].split(',');
        uni.openLocation({
            latitude: parseFloat(jwd[1]),
            longitude: parseFloat(jwd[0]),
            name: tourlArr[0], //支付宝必填
            address: tourlArr[0], //支付宝必填
            scale: 13,
            fail: function (error) {
                console.log(error);
            }
        });
        return;
    }
    if (tourl.indexOf('plugin-private://wx2b03c6e691cd7370/pages/live-player-plugin') === 0) {
        //小程序直播 带参数
        tourl = tourl + '&custom_params=' + encodeURIComponent(JSON.stringify({
            pid: app.globalData.mid
        }));
    }
    if (tourl.indexOf('copy::') === 0) {
        //复制
        tourl = tourl.slice(6);
        var tourlArr = tourl.split('|');
        uni.setClipboardData({
            data: tourlArr[0],
            showToast: false,
            success: function () {
                if (tourlArr[1]) app.alert(tourlArr[1]);
                else app.alert('复制成功');
            },
            fail: function (cres) {
                console.log(cres)
            }
        });
        return;
    }

    if (tourl.indexOf('sendsms::') === 0) {
        tourl = tourl.slice(9);
        var tourlArr = tourl.split('|');
        wx.chooseContact({
            success: function (res) {
                console.log(res);
                if (res.phoneNumber) {
                    app.confirm('确定要给' + res.displayName + '(' + res.phoneNumber + ')发送短信吗?',
                        function () {
                            app.showLoading();
                            app.post('ApiIndex/sendsmsurl', {
                                tel: res.phoneNumber,
                                tmpl: tourlArr[0],
                                link: tourlArr[1]
                            }, function (res2) {
                                app.showLoading(false);
                                if (res2.status == 0) {
                                    app.alert(res2.message);
                                } else {
                                    app.success(res2.message);
                                }
                            });
                        })
                    //app.alert('手机号:'+res.phoneNumber)
                } else {
                    app.alert('未获取到手机号')
                }
            }
        });
        return false;
    }
    if (tourl.indexOf('channelsUserProfile::') === 0) {
        //console.log('视频号主页');
        //#ifdef MP-WEIXIN
        let finderUserName = tourl.slice(21);
        wx.openChannelsUserProfile({
            finderUserName: finderUserName,
            success(res) { },
            fail(res) {
                console.log(res);
                //app.alert(res.errno+res.errmessage)
            },
        })
        //#endif
    }
    if (tourl.indexOf('channelsLive::') === 0) {
        //console.log('视频号直播');
        //#ifdef MP-WEIXIN
        let finderUserName = tourl.slice(14);
        wx.openChannelsLive({
            finderUserName: finderUserName,
            success(res) { },
            fail(res) {
                console.log(res);
                //app.alert(res.errno+res.errmessage)
            },
        })
        //#endif
    }
    if (tourl.indexOf('connectwifi::') === 0) {
        //连接wifi
        uni.getSystemInfo({
            success: (res) => {
                console.log(res, 'xxxx');
                let system = ''
                // console.log("当前手机型号===>",res)
                if (res.platform == 'android') {
                    system = parseInt(res.platform.substr(8))
                }
                if (res.platform == 'ios') {
                    system = parseInt(res.platform.substr(4))
                }
                if (res.platform == 'android' && system < 6) {
                    uni.showToast({
                        title: '手机版本不支持',
                        icon: 'none'
                    })
                    return
                }
                if (res.platform == 'ios' && system < 11.2) {
                    uni.showToast({
                        title: '手机版本不支持',
                        icon: 'none'
                    })
                    return
                }
            }
        })

        tourl = tourl.slice(13);
        var tourlArr = tourl.split('|');
        var wifi_name = tourlArr[0];
        var wifi_password = tourlArr[1];
        app.showLoading('连接中');
        if (platform == 'wx') {
            //#ifdef MP-WEIXIN
            uni.startWifi({
                success: (res) => {
                    console.log(res, '启动wifi')
                },
                fail: (error) => {
                    app.error();
                }
            })

            uni.connectWifi({
                SSID: wifi_name, //Wi-Fi 设备名称
                password: wifi_password, //Wi-Fi 密码
                success: (res) => {
                    app.success('连接成功');
                },
                fail: (error) => {
                    console.log(error)
                    app.error('连接失败')
                }
            })
            //#endif
        } else if (platform == 'alipay') {
            //#ifdef MP-ALIPAY

            my.startWifi({
                success: function (res) {
                    // 再连接 Wi-Fi
                    my.connectWifi({
                        SSID: wifi_name,
                        password: wifi_password,
                        success: function (res) {
                            app.success('连接成功');
                            app.showLoading(false);
                        },
                        fail: function (res2) {
                            app.error('连接失败')
                        }
                    })
                }
            })
            //#endif
        }

    }
    if (isNull(opentype)) {
        var mv = tourl.split("?");
        var urlpath = mv[0];
        if (platform == 'h5' && urlpath == app._fullurl()) {
            opentype = 'reLaunch';
        } else {
            opentype = 'navigate';
        }
    }
    if (opentype == 'switchTab') {
        var args = new Object();
        var name, value;
        var url = tourl; //跳转链接
        var num = url.indexOf("?");
        if (num >= 0) {
            var urlbase = url.substr(0, num);
            var str = url.substr(num + 1); //取得所有参数

            var arr = str.split("&"); //各个参数放到数组里

            for (var i = 0; i < arr.length; i++) {
                num = arr[i].indexOf("=");

                if (num > 0) {
                    name = arr[i].substring(0, num);
                    value = arr[i].substr(num + 1);
                    args[name] = value;
                }
            }
            uni.switchTab({
                url: urlbase,
                success: function (e) {
                    var page = getCurrentPages().pop();
                    if (page == undefined || page == null) return;
                    page.onLoad(args);
                }
            });
        } else {
            uni.switchTab({
                url: tourl
            });
        }
    } else if (opentype == 'redirect' || opentype == 'redirectTo') {
        uni.redirectTo({
            url: tourl
        });
    } else if (opentype == 'reLaunch') {
        uni.reLaunch({
            url: tourl
        });
    } else {
        var pages = getCurrentPages();

        if (pages.length >= 10) {
            uni.redirectTo({
                url: tourl
            });
        } else {
            uni.navigateTo({
                url: tourl
            });
        }
    }
}
export function alert(content, confirmfun) {
    uni.showModal({
        title: '提示信息',
        showCancel: false,
        content: content.toString(),
        success: function (res) {
            if (res.confirm) {
                typeof confirmfun == 'function' && confirmfun();
            }
        }
    });
}
export function confirm(content, confirmfun, cancelfun) {
    uni.showModal({
        title: '操作确认',
        content: content.toString(),
        showCancel: true,
        success: function (res) {
            if (res.confirm) {
                typeof confirmfun == 'function' && confirmfun();
            } else {
                typeof cancelfun == 'function' && cancelfun();
            }
        }
    });
}
export function success(title, successfun) {
    if (undefined == title) title = '操作成功';
    var title = title.toString();
    uni.showToast({
        title: title,
        icon: (title.length > 8 ? 'none' : 'success'),
        success: function (res) {
            typeof successfun == 'function' && successfun();
        }
    });
}
export function error(title, duration) {
    if (title === false) {
        uni.hideToast();
    } else {
        if (isNull(duration)) duration = 2500;
        if (undefined == title) title = '操作失败';
        uni.showToast({
            title: title.toString(),
            icon: 'none',
            duration: duration
        });
    }
}
export function showLoading(title) {
    if (title === false) {
        uni.hideLoading();
    } else {
        if (undefined == title) title = '加载中';
        uni.showLoading({
            title: title.toString(),
            mask: true
        });
    }
}
// 防抖
const __debounceGlobalTimers = new Set()
let __debounceEventBound = false

function __bindDebounceGlobalEventOnce() {
    if (__debounceEventBound) return
    __debounceEventBound = true
    // uni-app 提供的全局事件总线：uni.$on / uni.$emit
    if (typeof uni !== 'undefined' && typeof uni.$on === 'function') {
        uni.$on('debounce:clear', (key) => {
            // 目前实现为“清空全部防抖”，key 预留兼容（不传/传任意值都清空全部）
            __debounceGlobalTimers.forEach((id) => {
                clearTimeout(id)
            })
            __debounceGlobalTimers.clear()
        })
    }
}

export function Debounce(fn, t) {
    __bindDebounceGlobalEventOnce()
    const delay = t || 500
    let timer
    return function () {
        const args = arguments
        if (timer) {
            clearTimeout(timer)
            __debounceGlobalTimers.delete(timer)
        }
        timer = setTimeout(() => {
            const current = timer
            timer = null
            __debounceGlobalTimers.delete(current)
            fn.apply(this, args)
        }, delay)
        __debounceGlobalTimers.add(timer)
    }
}
export function getopts(opt) {
    if (opt && opt.frompage) {
        var frompagepos = opt.frompage.indexOf('amp;');
        if (frompagepos > -1) {
            opt.frompage = opt.frompage.replace("amp;", "");
        }
    }
    if (opt && opt.scene) {
        var scene = opt.scene
        var scenes = scene.split('-');
        //var opts = {};
        for (var i in scenes) {
            var thisscenes = scenes[i].split('_');
            opt[thisscenes[0]] = thisscenes[1];
        }
        return opt;
    } else {
        return opt
    }
}

// 若怀疑可能二次编码，最多解码 3 次
export function parseQueryString(query) {
  if (!query) return {};
  // 如果传入完整 url 则取 ? 后面部分
  const q = query.indexOf('?') >= 0 ? query.split('?')[1] : query;
  const pairs = q.split('&').filter(Boolean);
  const out = {};
  pairs.forEach(pair => {
    const idx = pair.indexOf('=');
    const key = idx >= 0 ? pair.slice(0, idx) : pair;
    let val = idx >= 0 ? pair.slice(idx + 1) : '';
    try { val = decodeURIComponent(val); } catch (e) { /* ignore */ }

    // 如果是纯数字则转成 Number（可选）
    if (/^-?\d+$/.test(val)) {
      val = Number(val);
    } else if (/^-?\d+\.\d+$/.test(val)) {
      val = Number(val);
    }

    // 支持重复 key -> 数组
    if (Object.prototype.hasOwnProperty.call(out, key)) {
      if (!Array.isArray(out[key])) out[key] = [out[key]];
      out[key].push(val);
    } else {
      out[key] = val;
    }
  });
  return out;
}