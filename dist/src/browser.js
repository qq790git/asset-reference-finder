"use strict";
/**
 * 资源引用查找器插件 - 主入口文件
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.messages = exports.methods = exports.unload = exports.load = void 0;
const path_1 = require("path");
const fs_1 = require("fs");
/**
 * 当扩展被启动的时候执行
 */
function load() {
    console.log('[资源引用查找器] 插件已加载');
}
exports.load = load;
/**
 * 当扩展被关闭的时候执行
 */
function unload() {
    console.log('[资源引用查找器] 插件已卸载');
}
exports.unload = unload;
exports.methods = {
    /**
     * 打开面板
     */
    async openPanel() {
        Editor.Panel.open('asset-reference-finder.default');
    },
    /**
     * 查找资源引用
     */
    async findReferences() {
        const selection = await Editor.Selection.getSelected('asset');
        if (!selection || selection.length === 0) {
            console.warn('[资源引用查找器] 请先选择一个资源');
            return;
        }
        const assetUuid = selection[0];
        console.log(`[资源引用查找器] 开始查找资源引用: ${assetUuid}`);
        await findAssetReferences(assetUuid);
    },
    /**
     * 从资产面板右键菜单或面板查找引用
     * @param event 消息事件对象（包含参数）
     */
    async findAssetReferences(...args) {
        console.log('[资源引用查找器] findAssetReferences 方法被调用');
        console.log('[资源引用查找器] 接收到的所有参数:', args);
        // Cocos Creator传递消息时，第一个参数可能是UUID字符串
        let assetUuid;
        // 尝试从参数中获取UUID
        if (args.length > 0) {
            // 可能是直接的字符串参数
            if (typeof args[0] === 'string') {
                assetUuid = args[0];
                console.log('[资源引用查找器] 从参数中获取到 UUID:', assetUuid);
            }
        }
        // 如果没有传入UUID，尝试从当前选择获取
        if (!assetUuid) {
            console.log('[资源引用查找器] 未提供UUID，尝试获取当前选择...');
            try {
                const selection = await Editor.Selection.getSelected('asset');
                if (!selection || selection.length === 0) {
                    console.warn('[资源引用查找器] 请先选择一个资源');
                    return;
                }
                assetUuid = selection[0];
                console.log('[资源引用查找器] 从选择中获取到 UUID:', assetUuid);
            }
            catch (error) {
                console.error('[资源引用查找器] 获取选择失败:', error);
                return;
            }
        }
        if (!assetUuid) {
            console.error('[资源引用查找器] 无法获取资源UUID');
            return;
        }
        console.log(`[资源引用查找器] 开始查找资源引用: ${assetUuid}`);
        await findAssetReferences(assetUuid);
    }
};
/**
 * 查找资源引用的核心函数
 */
async function findAssetReferences(targetUuid) {
    try {
        // 获取资源信息
        const assetInfo = await Editor.Message.request('asset-db', 'query-asset-info', targetUuid);
        if (!assetInfo) {
            console.error('[资源引用查找器] 无法获取资源信息');
            return;
        }
        console.log('='.repeat(80));
        console.log(`[资源引用查找器] 资源名称: ${assetInfo.name}`);
        console.log(`[资源引用查找器] 资源路径: ${assetInfo.url}`);
        console.log(`[资源引用查找器] 资源类型: ${assetInfo.type}`);
        console.log('='.repeat(80));
        // 获取项目路径
        const projectPath = Editor.Project.path;
        const assetsPath = (0, path_1.join)(projectPath, 'assets');
        // 查找引用
        const references = [];
        // 递归搜索所有资源文件
        searchInDirectory(assetsPath, targetUuid, references);
        // 输出结果
        if (references.length === 0) {
            console.log('[资源引用查找器] 未找到任何引用');
        }
        else {
            console.log(`[资源引用查找器] 找到 ${references.length} 处引用:\n`);
            references.forEach((ref, index) => {
                console.log(`${index + 1}. 文件: ${ref.file}`);
                console.log(`   行号: ${ref.line}`);
                console.log(`   内容: ${ref.content.trim()}`);
                console.log('-'.repeat(80));
            });
        }
        console.log('='.repeat(80));
        console.log('[资源引用查找器] 搜索完成');
        console.log('='.repeat(80));
    }
    catch (error) {
        console.error('[资源引用查找器] 查找过程出错:', error);
    }
}
/**
 * 递归搜索目录
 */
function searchInDirectory(dirPath, targetUuid, references) {
    try {
        const items = (0, fs_1.readdirSync)(dirPath);
        for (const item of items) {
            const fullPath = (0, path_1.join)(dirPath, item);
            // 跳过 .meta 文件和隐藏文件
            if (item.startsWith('.') || item === 'node_modules') {
                continue;
            }
            const stat = (0, fs_1.statSync)(fullPath);
            if (stat.isDirectory()) {
                // 递归搜索子目录
                searchInDirectory(fullPath, targetUuid, references);
            }
            else if (stat.isFile()) {
                // 搜索文件内容
                searchInFile(fullPath, targetUuid, references);
            }
        }
    }
    catch (error) {
        console.error(`[资源引用查找器] 搜索目录出错 ${dirPath}:`, error);
    }
}
/**
 * 在文件中搜索UUID引用
 */
function searchInFile(filePath, targetUuid, references) {
    var _a;
    try {
        // 只搜索特定类型的文件
        const ext = (_a = filePath.split('.').pop()) === null || _a === void 0 ? void 0 : _a.toLowerCase();
        const searchableExts = ['scene', 'prefab', 'fire', 'ts', 'js', 'json', 'meta'];
        if (!ext || !searchableExts.includes(ext)) {
            return;
        }
        const content = (0, fs_1.readFileSync)(filePath, 'utf-8');
        const lines = content.split('\n');
        lines.forEach((line, index) => {
            if (line.includes(targetUuid)) {
                references.push({
                    file: filePath,
                    line: index + 1,
                    content: line
                });
            }
        });
    }
    catch (error) {
        // 忽略无法读取的文件（可能是二进制文件）
    }
}
/**
 * 消息定义
 */
exports.messages = {
    'open-panel': exports.methods.openPanel,
    'find-references': exports.methods.findReferences,
    'find-asset-references': exports.methods.findAssetReferences
};
//# sourceMappingURL=browser.js.map