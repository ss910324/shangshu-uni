// 本文件用于本地开发时解决 ``Invalid Host/Origin header`` 问题
// 注意：此配置仅建议在本地开发时使用，生产环境不要使用 allowedHosts: 'all' 或禁用 Host 校验
module.exports = {
  configureWebpack: {
    // webpack5 不再默认提供 Node 核心模块 polyfill；对 crypto-js 这类库来说，
    // 打包时让 crypto 走空实现即可（运行时会 fallback 到 window.crypto 或内部实现）。
    resolve: {
      fallback: {
        crypto: false
      }
    }
  },
  devServer: {
    host: '0.0.0.0',
    port: 8080,
    // webpack-dev-server v4 支持 'all'；若你使用的是 v3，可使用 disableHostCheck: true
    allowedHosts: 'all',
    headers: {
      'Access-Control-Allow-Origin': '*'
    },
    hot: true,
    compress: true,
    // 强制使用 websocket 传输（避免 sockjs xhr-streaming 长轮询导致持续 /sockjs-node/info 请求）
    // 使用环境变量 HOST/PORT 做为回退，便于在局域网使用真实 IP 启动 dev server
    client: {
      transportMode: 'ws',
      webSocketURL: {
        protocol: process.env.HTTPS === 'true' ? 'wss' : 'ws',
        hostname: process.env.HOST || process.env.npm_config_host || 'localhost',
        port: process.env.PORT || process.env.npm_config_port || 8080,
        // webpack-dev-server v4 默认 websocket 路径为 /ws，使用 /ws 可避免 sockjs 的 /sockjs-node/info 调用
        pathname: '/ws'
      }
    }
  }
};
