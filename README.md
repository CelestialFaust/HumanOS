# HumanOS · 人类操作系统

**简体中文** / [English](README.en.md)

**操蛋的世界，连我那台破电脑都有周末。**

都给我滚进回收站。

[**▶ 在线玩**](https://celestialfaust.github.io/HumanOS/)　[下载 Windows 版](https://github.com/CelestialFaust/HumanOS/releases/latest/download/HumanOS.exe)　[下载离线 HTML](https://github.com/CelestialFaust/HumanOS/releases/latest/download/HumanOS.html)

![HumanOS 开机自检画面](screenshots/desktop.png)

《人类操作系统》是一款桌面模拟游戏。你要在一台老电脑上，想办法把这星期过完。困了得睡，饿了得吃，钱没了就得接活。活接多了，人会蓝屏。

偏偏这时候，七年没动静的乐队群亮了。阿澄问你，周日要不要上天台，再唱一次当年没写完的歌。

你当然想去。

回收站里传来一声咳嗽。

![星期一早晨，闹钟申请工伤](screenshots/monday.png)

### 操作

你看着玩吧。毕竟人生是不需要建议的。
（才不是我懒得写）

### 离线运行

[发布页](https://github.com/CelestialFaust/HumanOS/releases/latest)提供单文件 HTML、Windows x64 启动器和 SHA-256 校验值。HTML 可以直接用现代浏览器打开。Windows 版未签名，使用 .NET Framework 4.8，把内嵌游戏写到 `%LOCALAPPDATA%\HumanOS\HumanOS.html`，优先用 Edge 的独立窗口打开，也可使用系统默认浏览器。

进度和图鉴自动保存在浏览器本地。在线版、离线文件和不同浏览器使用各自的存档。隐私模式或部分本地文件策略可能会限制存档。

### 项目

直接打开 `docs/index.html` 即可游玩。像素画使用 Canvas 绘制，乐曲和音效由 Web Audio 合成。游戏不依赖外部素材、框架或后端。

- 用 Node.js 运行 `node --test tests/engine.test.js`，检查所有结局、跨日撤回和小游戏奖励。测试文件含剧透。
- 在 Windows x64 上用 PowerShell 运行 `.\tools\build.ps1`，在 `dist` 生成离线版和校验文件。

[个人非商业使用许可](LICENSE)
