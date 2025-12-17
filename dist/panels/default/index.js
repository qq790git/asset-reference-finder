"use strict";
/**
 * 面板入口文件
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.close = exports.ready = exports.$ = exports.style = exports.template = void 0;
// 面板定义
exports.template = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <style>
        body {
            margin: 0;
            padding: 20px;
            font-family: 'Microsoft YaHei', Arial, sans-serif;
            background-color: #2b2b2b;
            color: #cccccc;
        }
        .container {
            max-width: 100%;
        }
        h2 {
            color: #4fc3f7;
            margin-top: 0;
            font-size: 18px;
            border-bottom: 2px solid #4fc3f7;
            padding-bottom: 10px;
        }
        .input-group {
            margin-bottom: 20px;
        }
        label {
            display: block;
            margin-bottom: 5px;
            color: #aaaaaa;
            font-size: 14px;
        }
        input[type="text"] {
            width: 100%;
            padding: 8px 12px;
            background-color: #3c3c3c;
            border: 1px solid #555555;
            color: #ffffff;
            border-radius: 4px;
            font-size: 14px;
            box-sizing: border-box;
        }
        input[type="text"]:focus {
            outline: none;
            border-color: #4fc3f7;
        }
        .button-group {
            margin-bottom: 20px;
            display: flex;
            gap: 10px;
        }
        button {
            padding: 10px 20px;
            background-color: #4fc3f7;
            color: #ffffff;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            transition: background-color 0.3s;
        }
        button:hover {
            background-color: #3aa8d4;
        }
        button:disabled {
            background-color: #555555;
            cursor: not-allowed;
        }
        .results {
            margin-top: 20px;
            background-color: #1e1e1e;
            border: 1px solid #555555;
            border-radius: 4px;
            padding: 15px;
            max-height: 500px;
            overflow-y: auto;
        }
    </style>
</head>
<body>
    <div class="container">
        <h2>🔍 资源引用查找器</h2>
        
        <div class="input-group">
            <label for="assetUuid">资源 UUID</label>
            <input type="text" id="assetUuid" placeholder="例如: a1b2c3d4-e5f6-7890-abcd-ef1234567890">
        </div>

        <div class="button-group">
            <ui-button id="findBtn">查找引用</ui-button>
            <ui-button id="clearBtn">清空结果</ui-button>
            <ui-button id="findSelectedBtn">查找已选资源</ui-button>
        </div>

        <div id="resultsContainer" class="results" style="display: none;">
            <div id="results"></div>
        </div>
    </div>
</body>
</html>
`;
exports.style = '';
exports.$ = {
    findBtn: '#findBtn',
    clearBtn: '#clearBtn',
    findSelectedBtn: '#findSelectedBtn',
    assetUuid: '#assetUuid',
    resultsContainer: '#resultsContainer',
    results: '#results'
};
// 面板就绪
function ready() {
    console.log('[面板] 面板已就绪');
    console.log('[面板] this对象:', this);
    console.log('[面板] $对象:', this.$);
    // 查找引用按钮
    this.$.findBtn.addEventListener('confirm', async () => {
        console.log('[面板] 查找按钮被点击');
        const uuid = this.$.assetUuid.value.trim();
        console.log('[面板] 输入的UUID:', uuid);
        if (!uuid) {
            console.warn('[面板] UUID为空');
            return;
        }
        this.$.findBtn.disabled = true;
        this.$.resultsContainer.style.display = 'block';
        this.$.results.innerHTML = '<p style="color: #4fc3f7;">正在搜索，请查看控制台输出...</p>';
        try {
            console.log('[面板] 发送消息到扩展...');
            await Editor.Message.send('asset-reference-finder', 'find-asset-references', uuid);
            console.log('[面板] 消息已发送');
            this.$.results.innerHTML = '<p style="color: #81c784;">✓ 查找完成！请查看控制台输出。</p>';
        }
        catch (error) {
            console.error('[面板] 查找失败:', error);
            this.$.results.innerHTML = '<p style="color: #f44336;">✗ 查找失败: ' + error.message + '</p>';
        }
        finally {
            this.$.findBtn.disabled = false;
        }
    });
    // 清空结果按钮
    this.$.clearBtn.addEventListener('confirm', () => {
        console.log('[面板] 清空按钮被点击');
        this.$.results.innerHTML = '';
        this.$.resultsContainer.style.display = 'none';
        this.$.assetUuid.value = '';
    });
    // 查找已选资源按钮
    this.$.findSelectedBtn.addEventListener('confirm', async () => {
        console.log('[面板] 查找已选资源按钮被点击');
        try {
            const selection = await Editor.Selection.getSelected('asset');
            console.log('[面板] 获取到的选择:', selection);
            if (!selection || selection.length === 0) {
                console.warn('[面板] 未选择任何资源');
                return;
            }
            const uuid = selection[0];
            this.$.assetUuid.value = uuid;
            console.log('[面板] 选中的UUID:', uuid);
            this.$.findBtn.disabled = true;
            this.$.resultsContainer.style.display = 'block';
            this.$.results.innerHTML = '<p style="color: #4fc3f7;">正在搜索，请查看控制台输出...</p>';
            await Editor.Message.send('asset-reference-finder', 'find-asset-references', uuid);
            this.$.results.innerHTML = '<p style="color: #81c784;">✓ 查找完成！请查看控制台输出。</p>';
        }
        catch (error) {
            console.error('[面板] 查找失败:', error);
            this.$.results.innerHTML = '<p style="color: #f44336;">✗ 查找失败: ' + error.message + '</p>';
        }
        finally {
            this.$.findBtn.disabled = false;
        }
    });
    console.log('[面板] 所有事件监听器已绑定');
}
exports.ready = ready;
// 面板关闭
function close() {
    console.log('[面板] 面板已关闭');
}
exports.close = close;
//# sourceMappingURL=index.js.map