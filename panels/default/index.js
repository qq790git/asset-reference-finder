/**
 * 面板入口文件
 */

// 面板定义
exports.template = '';
exports.style = '';

// 面板初始化
exports.$ = {
    app: '#app'
};

// 面板就绪
exports.ready = async function() {
    console.log('[面板] 面板已就绪');
};

// 面板关闭
exports.close = function() {
    console.log('[面板] 面板已关闭');
};