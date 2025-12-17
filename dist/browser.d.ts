/**
 * 资源引用查找器插件 - 主入口文件
 */
/**
 * 当扩展被启动的时候执行
 */
export declare function load(): void;
/**
 * 当扩展被关闭的时候执行
 */
export declare function unload(): void;
export declare const methods: {
    /**
     * 打开面板
     */
    openPanel(): Promise<void>;
    /**
     * 查找资源引用
     */
    findReferences(): Promise<void>;
    /**
     * 从资产面板右键菜单查找引用
     */
    findAssetReferences(assetUuid: string): Promise<void>;
};
/**
 * 消息定义
 */
export declare const messages: {
    'open-panel': () => Promise<void>;
    'find-references': () => Promise<void>;
    'find-asset-references': (assetUuid: string) => Promise<void>;
};
//# sourceMappingURL=browser.d.ts.map