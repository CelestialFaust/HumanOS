# HumanOS · 人类操作系统

**简体中文** / [English](README.en.md)

**操蛋的世界，连我那台破电脑都有周末。**

星期一，主管发来一个文件夹，叫「小改一下」。预计复制时间：两个休息日。

你把它拖进了回收站。

[**▶ 在线玩**](https://celestialfaust.github.io/HumanOS/)　[下载 Windows 版](https://github.com/CelestialFaust/HumanOS/releases/latest/download/HumanOS.exe)　[下载离线 HTML](https://github.com/CelestialFaust/HumanOS/releases/latest/download/HumanOS.html)

![HumanOS 开机自检画面](screenshots/desktop.png)

《人类操作系统》是一款桌面模拟游戏。你要在一台老电脑上，想办法把这星期过完。困了得睡，饿了得吃，钱没了就得接活。活接多了，人会蓝屏。

偏偏这时候，七年没动静的乐队群亮了。阿澄问你，周日要不要上天台，再唱一次当年没写完的歌。

你当然想去。

回收站里传来一声咳嗽。

![星期一早晨，闹钟申请工伤](screenshots/monday.png)

### 操作

- 点「启动人生」或按 F1。按 1、2、3 选择，回车或空格继续。手机直接点选。
- 体力、心情、钱包、人缘中任意一项降到 0，系统就会崩溃。过夜恢复 8 点体力，扣 7 块生活费。
- 每周可以撤回两次。按住窗口标题栏，把烦心事拖进回收站，每天限一次。最后一件事要自己做决定。
- 按 F2 玩「摸鱼」，用鼠标、触屏或方向键接鱼。小心从天上掉下来的文件夹。
- 结局图鉴里有 14 个结局。点未解锁的文件夹看线索，结算时可保存一张 PNG 纪念卡。
- 右下角可以静音或切换语言。关掉的窗口可以从任务栏或「开始」菜单找回。

### 离线运行

[发布页](https://github.com/CelestialFaust/HumanOS/releases/latest)提供单文件 HTML、Windows x64 启动器和 SHA-256 校验值。HTML 可以直接用现代浏览器打开。Windows 版未签名，使用 .NET Framework 4.8，把内嵌游戏写到 `%LOCALAPPDATA%\HumanOS\HumanOS.html`，优先用 Edge 的独立窗口打开，也可使用系统默认浏览器。

进度和图鉴自动保存在浏览器本地。在线版、离线文件和不同浏览器使用各自的存档。隐私模式或部分本地文件策略可能会限制存档。

### 项目

直接打开 `docs/index.html` 即可游玩。像素画使用 Canvas 绘制，乐曲和音效由 Web Audio 合成。游戏不依赖外部素材、框架或后端。

- 用 Node.js 运行 `node --test tests/engine.test.js`，检查所有结局、跨日撤回和小游戏奖励。测试文件含剧透。
- 在 Windows x64 上用 PowerShell 运行 `.\tools\build.ps1`，在 `dist` 生成离线版和校验文件。

[个人非商业使用许可](LICENSE)
