# 图片来源

首页插画：使用内置 ImageGen 生成，原始 PNG 保存在 `design/welcome.png`（不随网站发布）。按四角奶油色抠成透明底、裁掉留白后存为 `design/welcome-cutout.png`，网页使用缩到 880px 宽的 `assets/welcome.webp`。

完整提示词：

> Use case: illustration-story. Asset type: compact website header illustration for a child's personal game collection. Primary request: a friendly little orange tabby kitten and a white bunny with pink ears sitting together in a tiny sunny play garden, next to a coral toy train with two carriages and a small wooden cottage, with a single carrot and a few flowers. Style: beautiful tactile cut-paper children's picture book, softly textured gouache on warm cream paper, simple rounded silhouettes, gently irregular edges, restrained detail, no outlines. Palette warm apricot, tomato coral, butter yellow, sage green, cream. Composition: wide landscape 3:2, all subjects grouped as one compact vignette centrally with generous clean cream margins, friendly expressive faces, welcoming mood. Background uniform cream #fff9ef so it sits naturally on a cream webpage. Not a UI mockup, only illustration. No text, letters, numerals, logos or watermark.

游戏卡片使用真实游戏画面，在独立的临时浏览器会话中截图，裁成 4:3 并导出 800×600 JPG。以手机约 160px 的封面宽度检查主角和玩法是否容易辨认。《疯狂动物城》取朱迪与尼克并排的选角近景，《小火车接轨》取第二关列车进入弯道的瞬间，《桃桃茶屋》取草莓啵啵乳送到客人身边时的吧台。《小兔的胡萝卜探险》使用关卡棋盘。

## 2026-10-18 分类目录改版

设计定位：面向孩子的分类游戏书架。沿用暖奶油色背景、陶红色操作按钮、C 字标志、系统中文字体、现有绘本插画与真实游戏截图，不迁移框架。

改版前：三种宽泛标签筛选同一个混排网格，十个游戏的具体类型不易扫读。
改版后：经营生活、装扮养成、益智解谜、探索漫游、汽车改装五类直接展开。桌面提供固定在可视范围内的侧边目录，手机提供横向分类导航。单个游戏的分区使用横向卡片，多个游戏的分区自适应分栏。

DESIGN_VARIANCE: 4；MOTION_INTENSITY: 2；VISUAL_DENSITY: 5。游戏目录以稳定扫描为主，保留一致的游戏卡片结构；真实截图区分内容，分类标题与间距形成层次。仅在悬停和按下时给出轻量反馈，不添加自动播放或滚动动画。

圆角规则：卡片与弹窗 16px，按钮与导航 12px，截图内边 8px，辅助箭头和关闭按钮为圆形；已有品牌标志保留原造型。全页采用语义颜色变量，系统深色模式统一切换，不逐段反转主题。

保留页面地址、`#games` 锚点、原生游戏跳转、上次游玩的存储键、随机推荐和 `game_click` 统计协议。分类导航不触发游戏点击事件。

## 2026-10-25 游戏网格优化

现状审视：欢迎区、独立最近游玩横条和目录占据过多首屏空间；分类数量为 2、2、3、4、1 时，自动拉伸的卡片宽度不一致，手机单列也需要较长滚动。

设计定位：延续孩子熟悉的绘本配色与封面，把游戏选择作为页面主角。保留原生 CSS、品牌字标、字体、页面标题、说明元数据、全部游戏地址、分类名称和分类锚点。

欢迎区缩小插画，将最近游玩并入按钮旁；顶部横向分类栏取代侧栏。默认按上线时间从新到旧排列十二张统一卡片，类别显示在游戏标题上方；点击类别筛选，保留同样的顺序，数量和无障碍状态提示同步更新。分类选择保存在原有 URL 锚点中，可直接访问并通过前进、返回恢复。一个游戏也保留标准卡片宽度。

DESIGN_VARIANCE: 3；MOTION_INTENSITY: 2；VISUAL_DENSITY: 6。桌面四列、平板三列、手机双列，统一 16:9 封面比例；窄屏允许游戏名自然换行，低于 380px 隐去辅助介绍。卡片整体可点击，保留键盘焦点、跳转到游戏列表、原生推荐弹窗和减少动态效果支持。

统计事件、最近游玩的存储键、随机推荐和原生跳转保持原协议。浅色和深色使用同一套语义颜色变量，分类筛选不发送游戏点击事件。

## 2026-11-22 剪纸书架改版

现状审视：可可主要看图和颜色找游戏。原卡片在手机上封面只有约 165×93px，文字区比图还高；6 种卡片颜色只在封面加载前当底色；封面一半是海报画面、一半是满屏小字的界面截图；首页最有个性的剪纸插画只有 210px，窄屏直接隐藏；深色模式下插画是一块奶油色方块。

设计定位：剪纸绘本风的儿童游戏书架。一处大胆：首页插画放大成主角，剪纸质感延伸到分类图标；其余保持安静。

- 配色：从插画取色，每个分类一组纸色——全部 杏橙 #f49846、经营生活 番茄珊瑚 #eb754e、装扮养成 兔耳粉 #f2a0a6、益智解谜 黄油 #f5c84c、探索漫游 鼠尾草绿 #9fb36a、汽车改装 天空蓝 #86b4d6。卡片底色、分类按钮选中态和推荐弹窗都跟随分类；文字用同色相加深的版本，浅色和深色模式下对比度都不低于 4.5:1。
- 按钮：「帮我选一个」和「就玩这个」用黄油色按钮，底边一道硬阴影，按下时下沉，像压下一张纸片；按钮上的骰子图标说明「随机」。
- 图标：分类图标是内联 SVG 剪纸小图（小房子、奶茶杯、蝴蝶结、放大镜、热气球、小汽车），平涂两到三色，底边一道硬阴影，没有描边。
- 字体：标题、分类、按钮用资源圆体 Bold 子集，游戏介绍保留系统字体。
- 卡片：4:3 封面占卡片大部分面积；分类小标签只在「全部」中显示，筛选后隐藏；手机隐藏介绍。
- 宽度不超过 767px 且高度不超过 740px 时，猫兔插画放在推荐按钮右侧，最近游玩另起一行。分类数量保留给读屏软件，375×667 首屏可读到第一排的两个游戏名。
- 手机横屏高度不超过 480px、宽度在 540–950px 时，标题、推荐按钮与插画并排，游戏使用四列。
- 去掉的模板化细节：全大写 `COCO’S PLAYROOM`、标题里单独标红的「怎么玩？」、链接和按钮后的 ↗ 与 →、「13 个游戏 · 5 种玩法」计数行、弹窗的「今天的小惊喜」小标题。

DESIGN_VARIANCE: 5；MOTION_INTENSITY: 2；VISUAL_DENSITY: 5。保留页面地址、`#games` 与分类锚点、原生跳转、上次游玩的存储键、随机推荐和 `game_click` 统计协议。

## 2026-12-12 手机入口与互动体验

- 手机竖屏把猫兔插画放在推荐按钮右侧。分类用三列两行展示，包含「全部」和五个分类。平板与横屏尽量同排展示。
- 「互动体验」用蓝色纸风车，收录上海陆家嘴、圆明园·上下天光、紫禁城·中轴九阙与流光跑车工作室。
- 卡片文字区的爱心和打开链接是两个独立控件。空心表示可以收藏，实心表示已经收藏。页头的「我的收藏」显示数量。
- 橘猫是小屋的标志。首页沿用猫兔原画，标题下加画笔线。花园随四季更换小装饰，圣诞节前后换成冬青，正月初一至十五挂灯笼。
- 暖白卡片使用 4:3 完整封面，推荐弹窗也保持原始构图。爱心和「新」贴纸都在图下方。分类按钮用淡彩底色，当前选择用陶红色。
- 猫眨眼、兔耳轻动。点收藏时爱心和星星一起弹出，抽选时骰子转一下。系统选择减少动态效果时，插画静止，操作直接显示结果。
- 390×844 的手机首屏应能看全四张卡片。分类栏下方保留焦点框的空间，深色和减少动态效果偏好继续生效。
