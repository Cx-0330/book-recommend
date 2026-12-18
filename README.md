# 书香云图 · 高校图书智能推荐系统

一套**可直接运行的多页面静态前端**，面向高校学生与图书馆管理员两类角色。使用原生 HTML5 + CSS3 + JavaScript 实现，无构建步骤、无外部 CDN 依赖，图书封面为本地生成的 SVG 素材。

> 这是按「需求分析 → 数据库设计 → 接口设计 → 页面原型 → HTML 编码 → 行为埋点 → 测试」流程落地的**前端演示版本**。推荐算法在前端用可解释的模拟算法实现；接入真实后端时，按 README 末尾的接口约定替换数据层即可。

## 界面预览

![首页与个性化推荐](docs/preview-home.png)

![管理后台数据看板](docs/preview-admin.png)

![推荐分析看板](docs/preview-recommend.png)

## 项目文档

| 文档 | 内容 |
| --- | --- |
| [代码分析](docs/代码分析.md) | 技术架构、21 个源码文件、数据模型、推荐算法公式、借阅状态机、代码质量与改进路线 |
| [功能分析](docs/功能分析.md) | A–F 六大功能域、角色权限矩阵、15 类推荐功能、关键业务流程与 16 项验收标准 |
| [测试报告](docs/测试报告.md) | 静态检查、56 项浏览器回归、移动端走查、未覆盖项与手工复现步骤 |

## 快速运行

在项目目录执行：

```bash
python -m http.server 8765 --bind 127.0.0.1
```

浏览器打开 <http://localhost:8765/index.html>。

也可以使用一键启动脚本（需要本机已安装 Python 3）：

- Windows：双击 `start-server.bat`
- macOS / Linux：执行 `bash start-server.sh`

## 在其他电脑上运行

### 方式一：复制文件夹，本机直接运行

1. 将整个 `book-recommend` 文件夹（或 `book-recommend.zip` 解压后的文件夹）复制到目标电脑。**不要只复制 `index.html`**，`css/`、`js/`、`images/` 必须一起复制。
2. 安装 Python 3：<https://www.python.org/downloads/>。Windows 安装时勾选 **Add Python to PATH**。
3. Windows 双击 `start-server.bat`；macOS / Linux 在终端执行 `bash start-server.sh`。
4. 浏览器会自动打开 `http://127.0.0.1:8765/index.html`。

> 页面的样式、脚本和封面都是相对路径。虽然部分浏览器可以直接双击 `index.html` 打开页面，但不同浏览器对 `file://` 下的登录态和 `localStorage` 限制不同，**完整演示建议使用上面的 HTTP 启动方式**。

### 方式二：同一局域网内，从另一台电脑 / 手机访问

`start-server.bat` / `start-server.sh` 已默认绑定 `0.0.0.0`，可以直接共享给同一 Wi-Fi 的设备：

1. 在运行服务的电脑上查看 IPv4 地址：
   - Windows：命令行执行 `ipconfig`，找到「无线局域网适配器 WLAN → IPv4 地址」
   - macOS：执行 `ifconfig | grep "inet "`
   - 示例：`192.168.1.23`
2. 保证两台设备连接同一个 Wi-Fi。
3. 在另一台电脑或手机浏览器打开：

```text
http://192.168.1.23:8765/index.html
```

4. 如果 Windows 弹出防火墙提示，请选择「允许访问」。同一局域网内访问失败时，检查防火墙是否放行 Python 或 8765 端口。

### 方式三：发布到公网

这是纯静态网站，可部署到任意静态托管：

- **Netlify Drop**：打开 <https://app.netlify.com/drop>，将整个 `book-recommend` 文件夹拖进去，几秒后获得公网地址。
- **GitHub Pages**：把项目推送到 GitHub 仓库，在 `Settings → Pages` 中选择分支根目录发布。
- **学校服务器 / 云服务器**：将 `book-recommend` 内的文件上传到 Nginx、Apache 或 Tomcat 的静态资源目录，将站点根目录指向该文件夹即可。

部署后不需要 Node.js、数据库或后端服务，静态文件即可访问。若后续要支持多用户共享借阅数据、管理员数据同步，则需要接入 README 末尾约定的后端接口和数据库。

> 当前演示版的学生收藏、借阅、浏览记录保存在各自电脑的浏览器 `localStorage` 中，**不同电脑之间不会自动同步**。这是纯前端演示的预期行为。

## 演示账号

| 角色 | 账号 | 密码 | 说明 |
| --- | --- | --- | --- |
| 学生 | `2024001` | `123456` | 林知夏 · 计算机学院，含借阅、收藏、浏览、书评数据 |
| 学生 | `2024002` | `123456` | 陈屿 · 文学院 |
| 管理员 | `admin` | `admin123` | 王明远 · 图书馆读者服务部 |

登录页提供「一键填充」按钮，验证码点击可刷新。

## 页面清单

| 页面 | 文件 | 核心内容 |
| --- | --- | --- |
| 首页 | `index.html` | 公告轮播、个性化推荐、分类灵感、借阅榜、新书、高分图书、馆内通知 |
| 登录 | `login.html` | 学号/工号、密码、验证码、记住登录、演示账号、密码找回说明 |
| 注册 | `register.html` | 学号/姓名/学院/专业/手机号校验、密码强度、协议确认 |
| 图书检索 | `search.html` | 关键词、分类、作者、ISBN、出版年、评分、可借状态、四种排序、分页、URL 参数、移动端筛选抽屉 |
| 图书详情 | `book-detail.html` | 馆藏信息、借阅、收藏、评分书评、馆藏位置、协同推荐 |
| 个人中心 | `user-center.html` | 资料编辑与头像、借阅/续借/归还、收藏、浏览历史、书评、推荐偏好 |
| 管理后台 | `admin.html` | KPI、Canvas 图表、图书 CRUD/批量导入、读者禁用、借阅审核、推荐分析、操作日志 |
| 服务指南 | `help.html` | 借阅规则、流程、FAQ 搜索、账号服务、活动、联系方式 |
| 404 | `404.html` | 迷路页与快捷入口 |

## 已实现的前端交互

- **公告轮播**：首页馆内公告自动轮播，支持圆点切换、下一条与悬停暂停。
- **角色权限**：学生与管理员分别登录；未登录访问个人中心自动跳转登录；学生访问后台会被拦截。
- **个性化推荐**：综合偏好学科、收藏、借阅、浏览、评分构建兴趣画像，输出匹配度与推荐理由；支持「换一批」，并按分类做多样性重排。关闭个性化后自动回退到全馆热门精选。
- **行为埋点**：进入图书详情自动记录浏览；收藏、借阅、评分、续借、归还均会更新本地行为数据，反向影响推荐排序。
- **借阅闭环**：库存校验、重复借阅校验、借阅成功弹窗、到期计算、续借上限、逾期状态、归还恢复库存。
- **管理员闭环**：图书新增/编辑/删除、CSV 批量导入、读者禁用/恢复、借阅申请通过/拒绝、归还登记、逾期催还、报表导出。
- **响应式**：桌面、平板与手机布局；手机端提供底部快捷导航和侧滑菜单。
- **无外部依赖**：所有封面、图标、图表均在本地实现，断网也能完整演示。

## 数据存储说明

演示数据保存在浏览器 `localStorage`，登录态保存在 `sessionStorage`（勾选「记住登录」时另存 `localStorage`）。主要键名：

```
sgu_lib_books_v1      馆藏（管理员修改后持久化）
sgu_lib_users_v1      读者与管理员账号
sgu_lib_borrows_v1    借阅记录
sgu_lib_favorites_v1  收藏（按 userId 隔离）
sgu_lib_browse_v1     浏览记录（按 userId 隔离）
sgu_lib_reviews_v1    评分与书评
sgu_lib_prefs_v1      推荐偏好（按 userId 隔离）
sgu_lib_session       当前登录会话
sgu_lib_admin_logs_v1 管理员操作日志
```

清空数据：浏览器开发者工具 → Application → Local Storage → 删除以 `sgu_lib_` 开头的键，刷新页面即可恢复初始演示数据。

> 演示版密码为明文、校验在前端完成，仅用于课程展示；真实部署必须使用 HTTPS、后端密码哈希（BCrypt/Argon2）、服务端会话与 CSRF 防护。

## 真实后端接入约定

前端目前通过 `js/common.js` 的 `Lib` 数据层读取本地数据。接入 Java Servlet / Spring Boot、PHP 或 Python 后端时，可将下列方法替换为 `fetch` 请求，页面结构无需改动：

| 前端方法 | 建议接口 | 方法 | 说明 |
| --- | --- | --- | --- |
| `Lib.login` | `/api/auth/login` | POST | 学号/工号 + 密码 + 验证码，返回用户与角色 |
| `Lib.register` | `/api/auth/register` | POST | 学生注册，服务端校验学号唯一 |
| `Lib.getBooks` | `/api/books` | GET | 支持 `q/category/sort/page/available` |
| `Lib.getBookById` | `/api/books/{id}` | GET | 图书详情、馆藏与评分 |
| `Lib.getRecommendations` | `/api/recommend/personal` | GET | 后端推荐结果：`[{bookId,title,cover,reason,match}]` |
| `Lib.getSimilar` | `/api/recommend/similar?bookId=` | GET | 协同过滤「喜欢这本书的人还在看」 |
| `Lib.borrowBook` | `/api/borrows` | POST | 服务端事务扣减库存、生成借阅记录 |
| `Lib.renewBorrow` | `/api/borrows/{id}/renew` | PUT | 校验续借次数与逾期状态 |
| `Lib.returnBook` | `/api/borrows/{id}/return` | PUT | 归还并恢复库存 |
| `Lib.toggleFavorite` | `/api/favorites/{bookId}` | POST/DELETE | 收藏 / 取消收藏 |
| `Lib.addBrowse` | `/api/behaviors/browse` | POST | 上报浏览行为，用于推荐模型 |
| `Lib.addReview` | `/api/reviews` | POST | 评分 + 评论，服务端更新图书均分 |
| 管理端图书 CRUD | `/api/admin/books` | POST/PUT/DELETE | 需管理员鉴权 |
| 管理端借阅审核 | `/api/admin/borrows/{id}/approve` | PUT | 审核通过/拒绝 |
| 管理端统计 | `/api/admin/stats` | GET | KPI、趋势、分类分布、推荐效果 |

建议后端数据库表：`user`、`book`、`borrow`、`collect`、`score_comment`、`browse_record`，其中 `browse_record` 是推荐行为数据的关键来源。

## 目录结构

```
book-recommend/
├── index.html
├── login.html
├── register.html
├── search.html
├── book-detail.html
├── user-center.html
├── admin.html
├── help.html
├── 404.html
├── start-server.bat      Windows 一键启动并开放局域网访问
├── start-server.sh       macOS / Linux 一键启动
├── css/
│   └── style.css
├── js/
│   ├── data.js          演示图书 / 分类 / 通知 / 初始书评
│   ├── common.js        登录态、数据层、导航、卡片、推荐算法、埋点
│   ├── index.js         首页
│   ├── login.js         登录
│   ├── register.js      注册校验
│   ├── search.js        检索筛选与分页
│   ├── book-detail.js   详情、借阅、收藏、书评、相似推荐
│   ├── user-center.js   个人中心
│   ├── admin.js         管理后台
│   ├── chart.js         轻量 Canvas 图表
│   └── help.js          服务指南
├── images/
│   ├── favicon.svg
│   └── covers/          30 张本地 SVG 图书封面
├── docs/                README 预览图
└── tools/
    └── generate_covers.py  封面生成脚本
```

## 测试建议

1. 未登录直接打开 `user-center.html`，应跳转登录；用学生账号登录后应回到个人中心。
2. 搜索「计算机」「三体」「9787111544937」，检查筛选、排序、分页与 URL 参数。
3. 在详情页借阅一本库存为 0 的图书（如《百年孤独》），按钮应置灰并提示库存不足。
4. 收藏 / 取消收藏后，首页推荐理由与个人中心收藏应同步变化。
5. 管理员审核待处理借阅，检查库存、借阅记录与操作日志是否同步。
6. 使用手机尺寸（375px）检查首页、检索筛选、详情页与个人中心布局。
7. 清空 Local Storage 后刷新，验证初始演示数据可自动恢复。

---

课程设计演示项目 · 数据均为虚构，仅用于教学与作品展示。
