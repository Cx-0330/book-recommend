/* 书香云图 · 演示数据层
 * 所有数据均为课程演示数据，真实项目中由 Java/PHP/Python 后端与 MySQL 提供。
 */
(function () {
  'use strict';

  const categories = [
    { key: '计算机', icon: 'code', en: 'COMPUTER SCIENCE', desc: '代码、算法与数字世界', color: '#3157d5', soft: '#e8edff' },
    { key: '文学', icon: 'feather', en: 'LITERATURE', desc: '在故事里遇见另一种人生', color: '#b45f43', soft: '#fbede6' },
    { key: '历史', icon: 'landmark', en: 'HISTORY', desc: '从过去读懂此刻', color: '#39705c', soft: '#e8f1ec' },
    { key: '考研', icon: 'target', en: 'POSTGRAD EXAM', desc: '目标明确，稳步上岸', color: '#c98a19', soft: '#fdf3df' },
    { key: '经济管理', icon: 'chart', en: 'ECONOMICS', desc: '理解商业与社会的运行', color: '#7b5a3c', soft: '#f4ece4' },
    { key: '艺术设计', icon: 'palette', en: 'ART & DESIGN', desc: '训练一双发现美的眼睛', color: '#a34f72', soft: '#f9e9f0' },
    { key: '科普', icon: 'planet', en: 'POPULAR SCIENCE', desc: '把宇宙装进一页纸', color: '#1e7d86', soft: '#e4f4f4' },
    { key: '心理', icon: 'heart', en: 'PSYCHOLOGY', desc: '理解自己，也理解他人', color: '#6b5bb5', soft: '#eeebfa' }
  ];

  const books = [
    {
      id: 'b001', title: '深入理解计算机系统', subtitle: '原书第 3 版', author: 'Randal E. Bryant', translator: '龚奕利 / 贺莲',
      publisher: '机械工业出版社', isbn: '9787111544937', category: '计算机', tags: ['计算机系统', '底层原理', '程序员必读'],
      year: 2016, rating: 9.4, ratingCount: 2841, total: 12, available: 5, location: '三楼自然科学区 A-03', callNo: 'TP303/B915',
      pages: 737, price: 139, heat: 986, isNew: false, cover: 'images/covers/b001.svg',
      summary: '从程序员视角完整剖析计算机系统，将处理器、存储器、操作系统与编译系统串联成一条清晰的知识链。它不是一本只讲概念的教材，而是一座连接代码与机器的桥。',
      catalog: ['第 1 章 计算机系统漫游', '第 2 章 信息的表示和处理', '第 3 章 程序的机器级表示', '第 4 章 处理器体系结构', '第 5 章 优化程序性能', '第 6 章 存储器层次结构', '第 7 章 链接', '第 8 章 异常控制流', '第 9 章 虚拟内存', '第 10 章 系统级 I/O', '第 11 章 网络编程', '第 12 章 并发编程']
    },
    {
      id: 'b002', title: '算法导论', subtitle: '原书第 3 版', author: 'Thomas H. Cormen 等', translator: '殷建平 等',
      publisher: '机械工业出版社', isbn: '9787111407010', category: '计算机', tags: ['算法', '数据结构', '经典教材'],
      year: 2013, rating: 9.3, ratingCount: 1968, total: 10, available: 3, location: '三楼自然科学区 A-04', callNo: 'TP301.6/C811',
      pages: 780, price: 128, heat: 912, isNew: false, cover: 'images/covers/b002.svg',
      summary: '算法领域的百科全书式教材，以严谨的数学语言讲解排序、图论、动态规划等核心主题。适合愿意慢下来、把每一个证明都读透的读者。',
      catalog: ['第一部分 基础知识', '第二部分 排序和顺序统计量', '第三部分 数据结构', '第四部分 高级设计和分析技术', '第五部分 高级数据结构', '第六部分 图算法', '第七部分 算法问题选编', '第八部分 附录：数学基础知识']
    },
    {
      id: 'b003', title: '代码整洁之道', subtitle: 'Clean Code', author: 'Robert C. Martin', translator: '韩磊',
      publisher: '人民邮电出版社', isbn: '9787115216878', category: '计算机', tags: ['编程规范', '软件工程', '进阶'],
      year: 2020, rating: 8.9, ratingCount: 1432, total: 8, available: 2, location: '三楼自然科学区 A-05', callNo: 'TP311.52/M379',
      pages: 388, price: 59, heat: 763, isNew: false, cover: 'images/covers/b003.svg',
      summary: '写出能运行的代码只是开始，写出让团队愿意维护的代码才是专业。书中用大量真实案例说明命名、函数、注释与测试背后的工程判断。',
      catalog: ['第 1 章 整洁代码', '第 2 章 有意义的命名', '第 3 章 函数', '第 4 章 注释', '第 5 章 格式', '第 6 章 对象和数据结构', '第 7 章 错误处理', '第 8 章 边界', '第 9 章 单元测试', '第 10 章 类', '第 11 章 系统', '第 12 章 迭进']
    },
    {
      id: 'b004', title: 'JavaScript 高级程序设计', subtitle: '第 4 版', author: 'Matt Frisbie', translator: '李松峰',
      publisher: '人民邮电出版社', isbn: '9787115545381', category: '计算机', tags: ['前端开发', 'JavaScript', 'Web'],
      year: 2020, rating: 9.0, ratingCount: 1876, total: 9, available: 4, location: '三楼自然科学区 A-06', callNo: 'TP312.8/F919',
      pages: 865, price: 129, heat: 821, isNew: false, cover: 'images/covers/b004.svg',
      summary: '前端开发者的案头书。从语言基础到 DOM、异步编程与模块化，覆盖现代 JavaScript 的完整知识版图，示例兼具深度与可实践性。',
      catalog: ['第 1 章 什么是 JavaScript', '第 2 章 HTML 中的 JavaScript', '第 3 章 语言基础', '第 4 章 变量、作用域与内存', '第 5 章 基本引用类型', '第 6 章 集合引用类型', '第 7 章 迭代器与生成器', '第 8 章 对象、类与面向对象编程', '第 9 章 代理与反射', '第 10 章 函数', '第 11 章 期约与异步函数', '第 12 章 BOM']
    },
    {
      id: 'b005', title: '人工智能', subtitle: '一种现代的方法 · 第 3 版', author: 'Stuart Russell / Peter Norvig', translator: '殷建平 等',
      publisher: '清华大学出版社', isbn: '9787302270898', category: '计算机', tags: ['人工智能', '机器学习', '经典'],
      year: 2013, rating: 9.1, ratingCount: 934, total: 7, available: 1, location: '三楼自然科学区 A-07', callNo: 'TP18/L958',
      pages: 918, price: 139, heat: 889, isNew: false, cover: 'images/covers/b005.svg',
      summary: '以智能体为主线组织人工智能知识体系，覆盖搜索、知识表示、机器学习、自然语言处理等核心领域。视野宏大，适合作为长期参考。',
      catalog: ['第一部分 人工智能基础', '第二部分 问题求解', '第三部分 知识、推理和规划', '第四部分 不确定知识与推理', '第五部分 机器学习', '第六部分 通信、感知与行动', '第七部分 结论']
    },
    {
      id: 'b006', title: '数据库系统概念', subtitle: '原书第 7 版', author: 'Abraham Silberschatz 等', translator: '杨冬青 等',
      publisher: '机械工业出版社', isbn: '9787111678274', category: '计算机', tags: ['数据库', 'SQL', '系统设计'],
      year: 2021, rating: 8.8, ratingCount: 721, total: 8, available: 5, location: '三楼自然科学区 A-08', callNo: 'TP311.13/S582',
      pages: 664, price: 119, heat: 654, isNew: true, cover: 'images/covers/b006.svg',
      summary: '从关系模型到事务处理，再到分布式数据库与大数据存储，系统讲解数据库的设计与实现。理论与工程实践并重，是数据库课程的经典读物。',
      catalog: ['第 1 章 引言', '第 2 章 关系模型介绍', '第 3 章 SQL 介绍', '第 4 章 中级 SQL', '第 5 章 高级 SQL', '第 6 章 形式化关系查询语言', '第 7 章 数据库设计和 E-R 模型', '第 8 章 关系数据库设计', '第 9 章 应用设计与开发', '第 10 章 存储和文件结构']
    },
    {
      id: 'b007', title: '活着', subtitle: '', author: '余华', translator: '',
      publisher: '北京十月文艺出版社', isbn: '9787530215593', category: '文学', tags: ['中国文学', '当代小说', '人生'],
      year: 2012, rating: 9.4, ratingCount: 5632, total: 15, available: 6, location: '二楼文学区 B-12', callNo: 'I247.57/Y755',
      pages: 191, price: 45, heat: 1203, isNew: false, cover: 'images/covers/b007.svg',
      summary: '福贵的一生经历了家庭的兴衰与时代的翻覆，却在一次次失去之后仍然活着。余华用极简的叙述写出生命的沉重与韧性。',
      catalog: ['中文版自序', '韩文版自序', '日文版自序', '英文版自序', '正文', '附录：我能否相信自己']
    },
    {
      id: 'b008', title: '百年孤独', subtitle: '', author: '加西亚·马尔克斯', translator: '范晔',
      publisher: '南海出版公司', isbn: '9787544253994', category: '文学', tags: ['外国文学', '魔幻现实主义', '诺奖作家'],
      year: 2011, rating: 9.2, ratingCount: 4821, total: 6, available: 0, location: '二楼文学区 B-15', callNo: 'I775.45/M087',
      pages: 360, price: 55, heat: 981, isNew: false, cover: 'images/covers/b008.svg',
      summary: '布恩迪亚家族七代人的命运在马孔多小镇上循环上演。孤独、记忆与时间交织成一部令人眩晕的家族史诗。',
      catalog: ['第一章', '第二章', '第三章', '第四章', '第五章', '第六章', '第七章', '第八章', '第九章', '第十章', '第十一章']
    },
    {
      id: 'b009', title: '平凡的世界', subtitle: '全三册', author: '路遥', translator: '',
      publisher: '北京十月文艺出版社', isbn: '9787530216781', category: '文学', tags: ['中国文学', '现实主义', '成长'],
      year: 2017, rating: 9.0, ratingCount: 3620, total: 18, available: 9, location: '二楼文学区 B-18', callNo: 'I247.57/L880',
      pages: 1216, price: 108, heat: 932, isNew: false, cover: 'images/covers/b009.svg',
      summary: '以孙少安、孙少平兄弟为中心，描绘普通人在大时代中的奋斗与尊严。它写的是黄土高原，也是每一代年轻人的青春。',
      catalog: ['第一部', '第二部', '第三部']
    },
    {
      id: 'b010', title: '围城', subtitle: '', author: '钱钟书', translator: '',
      publisher: '人民文学出版社', isbn: '9787020090006', category: '文学', tags: ['中国文学', '讽刺小说', '经典'],
      year: 1991, rating: 8.9, ratingCount: 2988, total: 10, available: 3, location: '二楼文学区 B-21', callNo: 'I246.57/Q276',
      pages: 359, price: 39, heat: 742, isNew: false, cover: 'images/covers/b010.svg',
      summary: '方鸿渐从海外归来，在爱情、婚姻与职业的“围城”之间进进出出。妙语连珠的背后，是对人性与世情的清醒洞察。',
      catalog: ['序', '第一章', '第二章', '第三章', '第四章', '第五章', '第六章', '第七章', '第八章', '第九章']
    },
    {
      id: 'b011', title: '人类简史', subtitle: '从动物到上帝', author: '尤瓦尔·赫拉利', translator: '林俊宏',
      publisher: '中信出版社', isbn: '9787508647357', category: '历史', tags: ['世界史', '文明', '人类学'],
      year: 2014, rating: 9.1, ratingCount: 4012, total: 12, available: 4, location: '二楼历史区 C-03', callNo: 'K02/H331',
      pages: 440, price: 68, heat: 1042, isNew: false, cover: 'images/covers/b011.svg',
      summary: '从认知革命、农业革命到科学革命，赫拉利用一条宏大的叙事线解释智人如何成为地球的主宰，也追问我们是否因此更幸福。',
      catalog: ['第一部分 认知革命', '第二部分 农业革命', '第三部分 人类的融合统一', '第四部分 科学革命', '后记：变成神的这种动物']
    },
    {
      id: 'b012', title: '万历十五年', subtitle: '', author: '黄仁宇', translator: '',
      publisher: '生活·读书·新知三联书店', isbn: '9787108009821', category: '历史', tags: ['明史', '制度', '大历史观'],
      year: 1997, rating: 9.0, ratingCount: 2331, total: 9, available: 2, location: '二楼历史区 C-05', callNo: 'K248.3/H912',
      pages: 320, price: 42, heat: 801, isNew: false, cover: 'images/covers/b012.svg',
      summary: '看似平淡的万历十五年，实则暗流涌动。黄仁宇以人物为经、制度为纬，呈现一个王朝如何在日常运转中走向困局。',
      catalog: ['第一章 万历皇帝', '第二章 首辅申时行', '第三章 世间已无张居正', '第四章 活着的祖宗', '第五章 海瑞——古怪的模范官僚', '第六章 戚继光——孤独的将领', '第七章 李贽——自相冲突的哲学家']
    },
    {
      id: 'b013', title: '明朝那些事儿', subtitle: '第壹部', author: '当年明月', translator: '',
      publisher: '浙江人民出版社', isbn: '9787213080722', category: '历史', tags: ['明史', '通俗历史', '幽默'],
      year: 2017, rating: 8.8, ratingCount: 5120, total: 20, available: 11, location: '二楼历史区 C-08', callNo: 'K248.09/D174',
      pages: 288, price: 45, heat: 1108, isNew: false, cover: 'images/covers/b013.svg',
      summary: '用小说般的笔法写明朝三百年，从朱元璋起兵讲到王朝落幕。历史不再是一串年份，而是一群有血有肉的人做出的选择。',
      catalog: ['引子', '第一章 童年', '第二章 灾难', '第三章 踏上征途', '第四章 就从这里起步', '第五章 储蓄资本', '第六章 霸业的开始', '第七章 可怕的对手', '第八章 可怕的陈友谅']
    },
    {
      id: 'b014', title: '考研数学复习全书', subtitle: '数学一', author: '李永乐考研数学团队', translator: '',
      publisher: '国家开放大学出版社', isbn: '9787304104285', category: '考研', tags: ['考研数学', '数学一', '复习全书'],
      year: 2025, rating: 9.2, ratingCount: 1880, total: 25, available: 13, location: '四楼考研专区 D-01', callNo: 'O13/L322',
      pages: 602, price: 89, heat: 1386, isNew: true, cover: 'images/covers/b014.svg',
      summary: '覆盖高等数学、线性代数、概率论与数理统计，知识点讲解与题型训练并重。适合基础阶段系统复习与强化阶段查漏补缺。',
      catalog: ['第一篇 高等数学', '第二篇 线性代数', '第三篇 概率论与数理统计', '附录 常用公式与结论']
    },
    {
      id: 'b015', title: '考研英语词汇闪过', subtitle: '2026 版', author: '考研英语研究组', translator: '',
      publisher: '世界图书出版公司', isbn: '9787519293260', category: '考研', tags: ['考研英语', '词汇', '高频'],
      year: 2025, rating: 8.7, ratingCount: 1260, total: 30, available: 18, location: '四楼考研专区 D-02', callNo: 'H313/K322',
      pages: 420, price: 49, heat: 1260, isNew: true, cover: 'images/covers/b015.svg',
      summary: '按真题词频划分单词层次，把有限的时间投入到最值得记的词汇上。配合语境例句与复习计划表，适合备考全程使用。',
      catalog: ['高频词 Part 1', '高频词 Part 2', '中频词', '低频词', '熟词僻义', '真题短语']
    },
    {
      id: 'b016', title: '线性代数辅导讲义', subtitle: '2026 考研', author: '李永乐', translator: '',
      publisher: '国家开放大学出版社', isbn: '9787304106081', category: '考研', tags: ['考研数学', '线性代数', '讲义'],
      year: 2025, rating: 9.0, ratingCount: 984, total: 18, available: 7, location: '四楼考研专区 D-03', callNo: 'O151.2/L322',
      pages: 246, price: 45, heat: 1054, isNew: true, cover: 'images/covers/b016.svg',
      summary: '以题型为线索梳理线性代数知识结构，行列式、矩阵、向量组与特征值层层递进。讲解克制，适合边看边做题。',
      catalog: ['第一章 行列式', '第二章 矩阵', '第三章 向量', '第四章 线性方程组', '第五章 特征值与特征向量', '第六章 二次型']
    },
    {
      id: 'b017', title: '经济学原理', subtitle: '第 8 版 · 微观经济学分册', author: 'N. 格里高利·曼昆', translator: '梁小民 / 梁砾',
      publisher: '北京大学出版社', isbn: '9787301312971', category: '经济管理', tags: ['经济学', '微观', '通识'],
      year: 2020, rating: 9.0, ratingCount: 1650, total: 11, available: 4, location: '三楼社科区 E-02', callNo: 'F0/M315',
      pages: 520, price: 78, heat: 776, isNew: false, cover: 'images/covers/b017.svg',
      summary: '用生活化的案例讲清供给、需求、市场与政策。曼昆的十条经济学原理，是理解世界如何运转的一套简洁框架。',
      catalog: ['第一篇 导言', '第二篇 市场如何运行', '第三篇 市场和福利', '第四篇 公共部门经济学', '第五篇 企业行为与产业组织', '第六篇 劳动市场经济学', '第七篇 深入研究的论题']
    },
    {
      id: 'b018', title: '国富论', subtitle: '', author: '亚当·斯密', translator: '郭大力 / 王亚南',
      publisher: '商务印书馆', isbn: '9787100109796', category: '经济管理', tags: ['经济学', '古典经济学', '思想史'],
      year: 2015, rating: 8.8, ratingCount: 892, total: 6, available: 2, location: '三楼社科区 E-03', callNo: 'F091.33/S709',
      pages: 1000, price: 98, heat: 511, isNew: false, cover: 'images/covers/b018.svg',
      summary: '现代经济学的奠基之作。分工、价格、资本与国家的角色，在这部两百多年前的著作中被第一次系统地讨论。',
      catalog: ['第一篇 论劳动生产力增进的原因', '第二篇 论资财的性质及其蓄积和用途', '第三篇 论不同国家中财富的不同发展', '第四篇 论政治经济学体系', '第五篇 论君主或国家的收入']
    },
    {
      id: 'b019', title: '管理学', subtitle: '第 13 版', author: '斯蒂芬·罗宾斯 / 玛丽·库尔特', translator: '刘刚 等',
      publisher: '中国人民大学出版社', isbn: '9787300289854', category: '经济管理', tags: ['管理学', '组织', '教材'],
      year: 2021, rating: 8.6, ratingCount: 712, total: 8, available: 5, location: '三楼社科区 E-05', callNo: 'C93/L936',
      pages: 612, price: 89, heat: 462, isNew: false, cover: 'images/covers/b019.svg',
      summary: '从计划、组织、领导到控制，完整呈现管理活动的基本逻辑。案例覆盖大量真实组织，适合课程学习与管理入门。',
      catalog: ['第 1 篇 管理导论', '第 2 篇 现代工作场所的管理', '第 3 篇 计划与决策', '第 4 篇 组织', '第 5 篇 领导', '第 6 篇 控制']
    },
    {
      id: 'b020', title: '设计中的设计', subtitle: '', author: '原研哉', translator: '朱锷',
      publisher: '山东人民出版社', isbn: '9787209041683', category: '艺术设计', tags: ['设计', '日本美学', '无印良品'],
      year: 2006, rating: 8.9, ratingCount: 1240, total: 7, available: 2, location: '四楼艺术区 F-01', callNo: 'J06/Y931',
      pages: 272, price: 58, heat: 612, isNew: false, cover: 'images/covers/b020.svg',
      summary: '设计不是把东西做得更花哨，而是重新发现日常。原研哉以“无印良品”等项目为例，谈空、白、自然与感知的设计哲学。',
      catalog: ['第一章 设计中的设计', '第二章 无印良品的起源', '第三章 信息与设计', '第四章 白', '第五章 家', '第六章 海报与书']
    },
    {
      id: 'b021', title: '艺术的故事', subtitle: '', author: 'E. H. 贡布里希', translator: '范景中',
      publisher: '广西美术出版社', isbn: '9787549413416', category: '艺术设计', tags: ['艺术史', '绘画', '经典入门'],
      year: 2015, rating: 9.6, ratingCount: 2160, total: 5, available: 1, location: '四楼艺术区 F-03', callNo: 'J110.9/G440',
      pages: 688, price: 280, heat: 718, isNew: false, cover: 'images/covers/b021.svg',
      summary: '从洞窟壁画到现代艺术，贡布里希用清晰而优雅的语言讲述艺术风格的演变。它让艺术史成为一场可以持续一生的旅行。',
      catalog: ['导论：论艺术和艺术家', '第一章 奇特的起源', '第二章 追求永恒的艺术', '第三章 伟大的觉醒', '第四章 美的王国', '第五章 世界的征服者', '第六章 权力与荣耀']
    },
    {
      id: 'b022', title: '美的历程', subtitle: '', author: '李泽厚', translator: '',
      publisher: '生活·读书·新知三联书店', isbn: '9787108030375', category: '艺术设计', tags: ['中国美学', '思想史', '文艺'],
      year: 2009, rating: 9.2, ratingCount: 1820, total: 8, available: 3, location: '四楼艺术区 F-04', callNo: 'B83/L332',
      pages: 253, price: 49, heat: 655, isNew: false, cover: 'images/covers/b022.svg',
      summary: '从远古图腾到明清文艺，李泽厚用“积淀”解释中国人的审美心理如何形成。文字凝练，是一部可以反复重读的美学地图。',
      catalog: ['一 龙飞凤舞', '二 青铜饕餮', '三 先秦理性精神', '四 楚汉浪漫主义', '五 魏晋风度', '六 佛陀世容', '七 盛唐之音', '八 韵外之致', '九 宋元山水意境', '十 明清文艺思潮']
    },
    {
      id: 'b023', title: '时间简史', subtitle: '从大爆炸到黑洞', author: '史蒂芬·霍金', translator: '许明贤 / 吴忠超',
      publisher: '湖南科学技术出版社', isbn: '9787535732309', category: '科普', tags: ['宇宙学', '物理', '黑洞'],
      year: 2010, rating: 9.1, ratingCount: 3210, total: 10, available: 4, location: '三楼自然科学区 G-02', callNo: 'P159-49/H966',
      pages: 210, price: 45, heat: 834, isNew: false, cover: 'images/covers/b023.svg',
      summary: '霍金用尽量少的公式讨论宇宙的起源、时间的箭头与黑洞的蒸发。它不保证你读懂全部，但一定会改变你看星空的方式。',
      catalog: ['第一章 我们的宇宙图像', '第二章 空间和时间', '第三章 膨胀的宇宙', '第四章 不确定性原理', '第五章 基本粒子和自然的力', '第六章 黑洞', '第七章 黑洞不是这么黑的', '第八章 宇宙的起源和命运', '第九章 时间箭头', '第十章 虫洞和时间旅行']
    },
    {
      id: 'b024', title: '三体', subtitle: '地球往事三部曲 · 第一部', author: '刘慈欣', translator: '',
      publisher: '重庆出版社', isbn: '9787536692930', category: '科普', tags: ['科幻', '中国科幻', '雨果奖'],
      year: 2008, rating: 9.3, ratingCount: 6850, total: 8, available: 0, location: '三楼自然科学区 G-04', callNo: 'I247.55/L597',
      pages: 302, price: 23, heat: 1520, isNew: false, cover: 'images/covers/b024.svg',
      summary: '一次秘密的星际通讯，让人类文明与三体文明相遇。刘慈欣以宏大的尺度重新提问：在宇宙中，文明之间能否共存？',
      catalog: ['第一章 科学边界', '第二章 台球', '第三章 射手和农场主', '第四章 三体、周文王、长夜', '第五章 叶文洁', '第六章 宇宙闪烁', '第七章 红岸之三', '第八章 三体问题', '第九章 审判日', '第十章 三体文明']
    },
    {
      id: 'b025', title: '银河帝国', subtitle: '基地', author: '艾萨克·阿西莫夫', translator: '叶李华',
      publisher: '江苏凤凰文艺出版社', isbn: '9787539962641', category: '科普', tags: ['科幻', '心理史学', '太空歌剧'],
      year: 2015, rating: 9.2, ratingCount: 2980, total: 7, available: 2, location: '三楼自然科学区 G-05', callNo: 'I712.45/A214',
      pages: 288, price: 35, heat: 906, isNew: false, cover: 'images/covers/b025.svg',
      summary: '当银河帝国走向衰亡，心理史学家谢顿用一门预测未来的科学，为文明留下火种。这是科幻史上最恢弘的系列之一。',
      catalog: ['第一篇 心理史学家', '第二篇 百科全书编者', '第三篇 市长', '第四篇 行商', '第五篇 商业王侯']
    },
    {
      id: 'b026', title: '苏东坡传', subtitle: '', author: '林语堂', translator: '张振玉',
      publisher: '湖南文艺出版社', isbn: '9787540485931', category: '历史', tags: ['传记', '宋代', '文人'],
      year: 2018, rating: 9.0, ratingCount: 1670, total: 9, available: 5, location: '二楼历史区 C-11', callNo: 'K825.6/L526',
      pages: 368, price: 52, heat: 722, isNew: false, cover: 'images/covers/b026.svg',
      summary: '林语堂笔下的苏东坡，是诗人、画家、政客，也是会做东坡肉的普通人。一个人如何在不断被贬谪的人生里，始终保有天真与热气。',
      catalog: ['卷一 童年与青年', '卷二 壮年', '卷三 老练', '卷四 流放岁月', '附录 年谱']
    },
    {
      id: 'b027', title: '被讨厌的勇气', subtitle: '“自我启发之父”阿德勒的哲学课', author: '岸见一郎 / 古贺史健', translator: '渠海霞',
      publisher: '机械工业出版社', isbn: '9787111495482', category: '心理', tags: ['阿德勒', '自我成长', '心理学'],
      year: 2015, rating: 8.8, ratingCount: 3650, total: 12, available: 5, location: '三楼社科区 H-06', callNo: 'B84-49/A741',
      pages: 230, price: 39, heat: 912, isNew: false, cover: 'images/covers/b027.svg',
      summary: '通过青年与哲人的对话，拆解“原因论”，转向“目的论”。课题分离、共同体感觉与甘于平凡的勇气，构成一套可以实践的生活哲学。',
      catalog: ['第一夜 我们的不幸是谁的错？', '第二夜 一切烦恼都来自人际关系', '第三夜 让干涉你生活的人见鬼去', '第四夜 要有被讨厌的勇气', '第五夜 认真的人生“活在当下”']
    },
    {
      id: 'b028', title: '心理学与生活', subtitle: '第 19 版', author: '理查德·格里格 / 菲利普·津巴多', translator: '王垒 等',
      publisher: '人民邮电出版社', isbn: '9787115409072', category: '心理', tags: ['心理学', '教材', '通识'],
      year: 2016, rating: 9.1, ratingCount: 1480, total: 10, available: 3, location: '三楼社科区 H-08', callNo: 'B84/G275',
      pages: 720, price: 128, heat: 690, isNew: false, cover: 'images/covers/b028.svg',
      summary: '把心理学的科学发现与日常生活连接起来。从感知、记忆到情绪与人际关系，帮助你用更可靠的方式理解自己。',
      catalog: ['第 1 章 生活中的心理学', '第 2 章 心理学的研究方法', '第 3 章 行为的生物学基础', '第 4 章 感觉', '第 5 章 知觉', '第 6 章 意识', '第 7 章 学习与行为分析', '第 8 章 记忆']
    },
    {
      id: 'b029', title: '非暴力沟通', subtitle: '', author: '马歇尔·卢森堡', translator: '阮胤华',
      publisher: '华夏出版社', isbn: '9787508087597', category: '心理', tags: ['沟通', '人际关系', '实践'],
      year: 2016, rating: 8.9, ratingCount: 2740, total: 9, available: 4, location: '三楼社科区 H-10', callNo: 'C912.11/L790',
      pages: 190, price: 35, heat: 810, isNew: false, cover: 'images/covers/b029.svg',
      summary: '观察、感受、需要、请求——四个步骤帮助我们把指责转化为连接。它不是在教说话技巧，而是在训练一种看见彼此的能力。',
      catalog: ['第一章 让爱融入生活', '第二章 是什么蒙蔽了爱', '第三章 区分观察和评论', '第四章 体会和表达感受', '第五章 感受的根源', '第六章 请求帮助', '第七章 用全身心倾听']
    },
    {
      id: 'b030', title: '霍乱时期的爱情', subtitle: '', author: '加西亚·马尔克斯', translator: '杨玲',
      publisher: '南海出版公司', isbn: '9787544259002', category: '文学', tags: ['外国文学', '爱情', '诺奖作家'],
      year: 2012, rating: 9.0, ratingCount: 3120, total: 8, available: 4, location: '二楼文学区 B-24', callNo: 'I775.45/M087',
      pages: 401, price: 59, heat: 878, isNew: false, cover: 'images/covers/b030.svg',
      summary: '一场跨越半个多世纪的等待与爱情。马尔克斯把爱情的种种形态写尽：忠贞、放荡、错过、重逢，以及衰老之后仍然炽热的心。',
      catalog: ['第一章', '第二章', '第三章', '第四章', '第五章', '第六章']
    }
  ];

  const notices = [
    { id: 'n1', type: '通知', title: '图书馆期末延长开放时间', date: '12-08', content: '12 月 15 日至 1 月 10 日，主馆开放时间延长至 23:00，考研专区 24 小时开放。', pinned: true },
    { id: 'n2', type: '新书', title: '本月新书上架：AI 与计算科学专题', date: '12-06', content: '三楼自然科学区新增 126 种人工智能与计算机类图书，欢迎借阅。' },
    { id: 'n3', type: '活动', title: '“共读一本书”读书分享会报名', date: '12-04', content: '本期共读《人类简史》，12 月 20 日 19:00，图书馆三楼研讨室。' },
    { id: 'n4', type: '提醒', title: '关于寒假前图书归还的提醒', date: '12-02', content: '寒假前借阅的图书请在 1 月 12 日前归还，可在线办理续借。' },
    { id: 'n5', type: '服务', title: '馆际互借服务恢复运行', date: '11-28', content: '本周起恢复与省内 12 所高校图书馆的馆际互借，单次最多申请 3 册。' }
  ];

  const seedReviews = [
    { id: 'r1', bookId: 'b001', user: '周予安', userId: '2023008', rating: 5, content: '读了三遍，每次都有新收获。CMU 这门课的教材确实名不虚传，配合实验一起做效果更好。', date: '2026-11-20', likes: 36, verified: true },
    { id: 'r2', bookId: 'b001', user: '陈屿', userId: '2024012', rating: 5, content: '不要被厚度吓到，从第 1 章慢慢读，真的能建立起对计算机系统的整体认识。', date: '2026-11-12', likes: 21, verified: true },
    { id: 'r3', bookId: 'b001', user: '林小满', userId: '2023021', rating: 4, content: '内容很好，但部分章节翻译有点绕，建议对照英文版阅读。', date: '2026-10-28', likes: 8, verified: true },
    { id: 'r4', bookId: 'b007', user: '沈知意', userId: '2023105', rating: 5, content: '合上书很久都缓不过来。余华没有渲染苦难，只是平静地讲述，反而更有力量。', date: '2026-11-25', likes: 52, verified: true },
    { id: 'r5', bookId: 'b007', user: '许南星', userId: '2024019', rating: 5, content: '“人是为活着本身而活着。”读完之后，对很多执念都释然了一些。', date: '2026-11-18', likes: 41, verified: true },
    { id: 'r6', bookId: 'b011', user: '顾清和', userId: '2022056', rating: 5, content: '视角很宏大，读完会重新审视很多习以为常的东西。适合搭配《枪炮、病菌与钢铁》一起读。', date: '2026-11-08', likes: 27, verified: true },
    { id: 'r7', bookId: 'b024', user: '江临', userId: '2023033', rating: 5, content: '第一次读科幻读到头皮发麻。黑暗森林之前的铺垫已经足够震撼，建议从第一部开始。', date: '2026-11-30', likes: 63, verified: true },
    { id: 'r8', bookId: 'b027', user: '温言', userId: '2024026', rating: 4, content: '对话体很好读，课题分离这个概念真的有用。不过有些观点需要辩证看待。', date: '2026-11-21', likes: 19, verified: true },
    { id: 'r9', bookId: 'b011', user: '林知夏', userId: '2024001', rating: 5, content: '读完之后再看身边的很多制度，会有一种“原来如此”的感觉。作者把几万年压缩进一本书，但并没有丢失细节。', date: '2026-11-16', likes: 12, verified: true },
    { id: 'r10', bookId: 'b003', user: '林知夏', userId: '2024001', rating: 4, content: '书里的很多原则看着简单，真正写代码时却很难坚持。适合在完成一个小项目之后重读。', date: '2026-10-30', likes: 7, verified: true }
  ];

  window.LIB_DATA = { categories, books, notices, seedReviews };
})();
