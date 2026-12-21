# Jacob · remixjc

[个人主页](https://ghio.remixjc.cn/) · [游戏厅](https://ghio.remixjc.cn/games-nav/) · [设计规范](docs/design-spec.md)

静态站点，GitHub Pages 从 main 根目录发布。运行 `python3 -m http.server 8000` 后访问 http://localhost:8000/。本地只包含首页，游戏和产品使用同一域名下各自独立的 Pages 路径。

## 维护

- 在 `index.html` 的 `#list` 中维护公开非 Fork 仓库，每个仓库一条，`data-repo` 使用原名，`data-category` 对应分类按钮。默认展示前六项，数量由页面计算。私有项目不公开。收录的学习资料和空仓库在简介中注明。
- `#games` 对应 [games-nav](https://github.com/remixjc/games-nav) 的在线目录。增删游戏时同步更新游戏链接、封面、无障碍标签和项目列表。头像标记和标题字形在 assets，城市、电车和应用图标改编自 [GitHub 个人页](https://github.com/remixjc/remixjc)。封面来自游戏目录、《逆核战线》和《九霄问道》仓库。
- 无需构建或运行时访问 GitHub API。修改后复查键盘、移动菜单、游戏翻页、分类与空搜索。保留根目录 CNAME。
