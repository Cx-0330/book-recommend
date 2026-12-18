# -*- coding: utf-8 -*-
"""生成 30 本馆藏图书的本地 SVG 封面（无外部图片依赖）。"""
from pathlib import Path
from html import escape

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "images" / "covers"
OUT.mkdir(parents=True, exist_ok=True)

# id, title lines, author, category, variant
BOOKS = [
    ("b001", ["深入理解", "计算机系统"], "Randal E. Bryant", "计算机", 1),
    ("b002", ["算法导论"], "Thomas H. Cormen", "计算机", 2),
    ("b003", ["代码整洁之道"], "Robert C. Martin", "计算机", 3),
    ("b004", ["JavaScript", "高级程序设计"], "Matt Frisbie", "计算机", 4),
    ("b005", ["人工智能"], "Russell · Norvig", "计算机", 5),
    ("b006", ["数据库", "系统概念"], "Silberschatz", "计算机", 6),
    ("b007", ["活着"], "余华", "文学", 1),
    ("b008", ["百年孤独"], "加西亚·马尔克斯", "文学", 2),
    ("b009", ["平凡的", "世界"], "路遥", "文学", 3),
    ("b010", ["围城"], "钱钟书", "文学", 4),
    ("b011", ["人类简史"], "尤瓦尔·赫拉利", "历史", 1),
    ("b012", ["万历", "十五年"], "黄仁宇", "历史", 2),
    ("b013", ["明朝", "那些事儿"], "当年明月", "历史", 3),
    ("b014", ["考研数学", "复习全书"], "李永乐团队", "考研", 1),
    ("b015", ["考研英语", "词汇闪过"], "考研英语研究组", "考研", 2),
    ("b016", ["线性代数", "辅导讲义"], "李永乐", "考研", 3),
    ("b017", ["经济学原理"], "N. G. Mankiw", "经济管理", 1),
    ("b018", ["国富论"], "亚当·斯密", "经济管理", 2),
    ("b019", ["管理学"], "Stephen P. Robbins", "经济管理", 3),
    ("b020", ["设计中的", "设计"], "原研哉", "艺术设计", 1),
    ("b021", ["艺术的", "故事"], "E. H. 贡布里希", "艺术设计", 2),
    ("b022", ["美的历程"], "李泽厚", "艺术设计", 3),
    ("b023", ["时间简史"], "史蒂芬·霍金", "科普", 1),
    ("b024", ["三体"], "刘慈欣", "科普", 2),
    ("b025", ["银河帝国", "基地"], "艾萨克·阿西莫夫", "科普", 3),
    ("b026", ["苏东坡传"], "林语堂", "历史", 4),
    ("b027", ["被讨厌的", "勇气"], "岸见一郎", "心理", 1),
    ("b028", ["心理学", "与生活"], "Richard J. Gerrig", "心理", 2),
    ("b029", ["非暴力", "沟通"], "马歇尔·卢森堡", "心理", 3),
    ("b030", ["霍乱时期的", "爱情"], "加西亚·马尔克斯", "文学", 5),
]

PALETTES = {
    "计算机": [
        ("#071a2f", "#123b63", "#7cb8ff", "#d7e9ff"),
        ("#0c1d34", "#1d3557", "#7de1c3", "#e5fff7"),
        ("#111827", "#25324b", "#f0b45c", "#fff2d8"),
        ("#061b28", "#0f3b52", "#74d6f2", "#e2fbff"),
        ("#17122e", "#35276b", "#bca8ff", "#f1ebff"),
        ("#0d201d", "#1f443c", "#8fe0ba", "#e9fff3"),
    ],
    "文学": [
        ("#842f27", "#bd6047", "#f6ddba", "#fff8ec"),
        ("#5f1f2d", "#a44a5e", "#f1c6b8", "#fff4ef"),
        ("#7b4225", "#bd7e45", "#f4dfb2", "#fff9e9"),
        ("#3e4b3a", "#71805f", "#e6d5a8", "#fbf7e9"),
        ("#6b2a2b", "#a85552", "#f0cfb7", "#fff6ee"),
    ],
    "历史": [
        ("#12362d", "#2f6a55", "#e2c085", "#fbf3df"),
        ("#332b20", "#6f5b3f", "#e5c78f", "#fffbef"),
        ("#2a2322", "#5f4038", "#e8b887", "#fff4e7"),
        ("#243323", "#516746", "#dcc28c", "#fbf4df"),
    ],
    "考研": [
        ("#17347c", "#2f60c9", "#ffd46a", "#fff8df"),
        ("#163c59", "#26779a", "#ffd46a", "#fff8df"),
        ("#3a216e", "#6b47b8", "#ffd46a", "#fff8df"),
    ],
    "经济管理": [
        ("#2b2118", "#745536", "#e8c48d", "#fff8e9"),
        ("#1f2f27", "#48624f", "#dec998", "#fbf8ed"),
        ("#2c2425", "#755f56", "#e7c9a1", "#fff8ed"),
    ],
    "艺术设计": [
        ("#702d47", "#bc6880", "#ffd3c8", "#fff7f2"),
        ("#37283c", "#7c5c7a", "#f0c6d8", "#fff6fa"),
        ("#7b3f2b", "#c27957", "#f4d0a7", "#fff8ed"),
    ],
    "科普": [
        ("#062b33", "#146d77", "#a4eee1", "#effffb"),
        ("#0b1a3e", "#1c3c7b", "#a8c8ff", "#f2f7ff"),
        ("#201a36", "#51457e", "#e2c9ff", "#fbf5ff"),
    ],
    "心理": [
        ("#3b3469", "#7465bd", "#e4d7ff", "#fbf8ff"),
        ("#2e3a5e", "#5d74a8", "#d6e0ff", "#f7faff"),
        ("#4d2f4a", "#8e5d85", "#f6d3e6", "#fff7fc"),
    ],
}


def wrap_author(name: str) -> str:
    return escape(name)


def pattern(cat: str, accent: str, accent2: str):
    if cat == "计算机":
        return f'''
  <g opacity=".55" stroke="{accent}" fill="none" stroke-width="1">
    <path d="M300 30 L300 120 L360 120 L360 210 L410 210" />
    <path d="M250 50 L250 160 L210 160 L210 250 L160 250" />
    <path d="M310 360 L360 360 L360 430 L410 430" />
    <circle cx="300" cy="120" r="4" fill="{accent}" />
    <circle cx="360" cy="210" r="4" fill="{accent}" />
    <circle cx="210" cy="250" r="4" fill="{accent}" />
    <circle cx="360" cy="430" r="4" fill="{accent}" />
  </g>
  <g opacity=".22" fill="none" stroke="{accent2}" stroke-width="1">
    <rect x="292" y="36" width="16" height="16" rx="2" />
    <rect x="284" y="44" width="32" height="32" rx="4" />
    <path d="M312 70 h18 v18 h-18 z" />
  </g>'''
    if cat == "文学":
        return f'''
  <circle cx="330" cy="150" r="96" fill="{accent2}" opacity=".10" />
  <circle cx="330" cy="150" r="68" fill="none" stroke="{accent}" stroke-width="1.2" opacity=".55" />
  <circle cx="330" cy="150" r="4" fill="{accent}" opacity=".9" />
  <g opacity=".38" stroke="{accent2}" stroke-width="1">
    <path d="M40 455 C120 430 190 480 270 450 S380 470 400 440" fill="none" />
    <path d="M40 470 C120 445 190 495 270 465 S380 485 400 455" fill="none" />
  </g>
  <path d="M70 110 q25 -42 50 0" fill="none" stroke="{accent}" opacity=".35" />'''
    if cat == "历史":
        return f'''
  <g opacity=".32" fill="none" stroke="{accent}" stroke-width="1">
    <path d="M0 410 L80 330 L150 390 L235 290 L330 400 L420 320" />
    <path d="M0 440 L90 370 L170 425 L260 340 L350 430 L420 380" opacity=".55" />
  </g>
  <rect x="30" y="30" width="360" height="500" fill="none" stroke="{accent}" opacity=".26" />
  <circle cx="74" cy="94" r="24" fill="none" stroke="{accent}" opacity=".38" />
  <path d="M62 94 h24 M74 82 v24" stroke="{accent}" opacity=".38" />'''
    if cat == "考研":
        return f'''
  <g opacity=".18" stroke="{accent2}" stroke-width="1">
    <path d="M0 90 H420 M0 170 H420 M0 250 H420 M0 330 H420 M0 410 H420 M0 490 H420" />
    <path d="M70 0 V560 M150 0 V560 M230 0 V560 M310 0 V560 M390 0 V560" />
  </g>
  <text x="330" y="510" font-family="Arial Black, Arial" font-size="150" font-weight="900" fill="{accent}" opacity=".14">KY</text>
  <path d="M300 95 L390 95 M345 50 V140" stroke="{accent}" stroke-width="2" opacity=".7" />'''
    if cat == "经济管理":
        return f'''
  <g opacity=".22" fill="none" stroke="{accent}" stroke-width="1">
    <circle cx="345" cy="150" r="120" /><circle cx="345" cy="150" r="92" />
    <circle cx="345" cy="150" r="64" /><circle cx="345" cy="150" r="36" />
  </g>
  <path d="M35 470 H385" stroke="{accent}" opacity=".45" />
  <path d="M35 490 H250" stroke="{accent}" opacity=".24" />'''
    if cat == "艺术设计":
        return f'''
  <g opacity=".35" fill="none" stroke="{accent}" stroke-width="1.2">
    <path d="M260 440 V250 A80 80 0 0 1 420 250 V440" />
    <path d="M282 440 V255 A58 58 0 0 1 398 255 V440" />
    <path d="M304 440 V260 A36 36 0 0 1 376 260 V440" />
  </g>
  <circle cx="115" cy="112" r="44" fill="{accent}" opacity=".16" />
  <path d="M42 455 H380" stroke="{accent}" opacity=".42" />'''
    if cat == "科普":
        return f'''
  <g fill="none" stroke="{accent}" opacity=".4">
    <ellipse cx="322" cy="158" rx="120" ry="42" transform="rotate(-24 322 158)" />
    <ellipse cx="322" cy="158" rx="94" ry="32" transform="rotate(28 322 158)" opacity=".7" />
    <circle cx="322" cy="158" r="35" fill="{accent}" opacity=".16" />
  </g>
  <g fill="{accent2}" opacity=".6">
    <circle cx="90" cy="85" r="2" /><circle cx="180" cy="55" r="1.4" />
    <circle cx="370" cy="70" r="2.2" /><circle cx="60" cy="215" r="1.4" />
    <circle cx="250" cy="390" r="1.8" /><circle cx="390" cy="300" r="1.4" />
  </g>'''
    # 心理
    return f'''
  <g fill="none" stroke="{accent}" opacity=".35" stroke-width="1.2">
    <path d="M250 430 C180 350 270 300 330 340 C400 385 410 270 360 240 C300 205 300 120 370 100" />
    <path d="M220 470 C150 390 240 330 300 370 C355 407 390 330 340 290" opacity=".55" />
  </g>
  <circle cx="90" cy="120" r="46" fill="{accent}" opacity=".12" />
  <circle cx="120" cy="95" r="20" fill="{accent}" opacity=".16" />'''


def svg(book_id, lines, author, cat, variant):
    bg, bg2, accent, paper = PALETTES[cat][(variant - 1) % len(PALETTES[cat])]
    title_size = 64 if max(len(x) for x in lines) <= 4 else 50
    if any(a.isascii() for a in "".join(lines)):
        title_size = min(title_size, 43)
    line_gap = title_size + 12
    total_h = (len(lines) - 1) * line_gap + title_size
    start_y = 300 - total_h / 2 + title_size * 0.72
    if len(lines) == 1:
        start_y = 300
    title_svg = ""
    for i, line in enumerate(lines):
        title_svg += (
            f'<text x="46" y="{start_y + i * line_gap:.0f}" '
            f'font-family="Noto Serif CJK SC, Source Han Serif SC, SimSun, serif" '
            f'font-size="{title_size}" font-weight="700" letter-spacing="1" fill="{paper}">{escape(line)}</text>\n'
        )
    cat_num = {"计算机": "01", "文学": "02", "历史": "03", "考研": "04",
               "经济管理": "05", "艺术设计": "06", "科普": "07", "心理": "08"}[cat]
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="420" height="560" viewBox="0 0 420 560" role="img" aria-label="{escape(lines[0])}封面">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{bg}"/><stop offset="1" stop-color="{bg2}"/>
    </linearGradient>
    <linearGradient id="spine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".36"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
    </linearGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".035"/></feComponentTransfer></filter>
  </defs>
  <rect width="420" height="560" fill="url(#bg)"/>
  {pattern(cat, accent, paper)}
  <rect width="18" height="560" fill="url(#spine)"/>
  <g opacity=".62">
    <text x="46" y="58" font-family="Arial, Helvetica, sans-serif" font-size="10" letter-spacing="4" fill="{accent}">SGU LIBRARY</text>
    <text x="46" y="78" font-family="Noto Sans CJK SC, Microsoft YaHei, sans-serif" font-size="10" letter-spacing="2" fill="{paper}" opacity=".7">{cat_num} / {escape(cat)}</text>
  </g>
  <line x1="46" y1="96" x2="374" y2="96" stroke="{accent}" opacity=".32"/>
  {title_svg}
  <line x1="46" y1="416" x2="120" y2="416" stroke="{accent}" stroke-width="2"/>
  <text x="46" y="448" font-family="Noto Sans CJK SC, Microsoft YaHei, sans-serif" font-size="16" letter-spacing="1" fill="{paper}" opacity=".88">{wrap_author(author)}</text>
  <text x="46" y="510" font-family="Arial, Helvetica, sans-serif" font-size="9" letter-spacing="3" fill="{paper}" opacity=".42">HECHUAN UNIVERSITY OF SCIENCE</text>
  <g transform="translate(340 496)" opacity=".55">
    <rect width="44" height="28" fill="none" stroke="{accent}"/>
    <path d="M5 6 v16 M9 6 v16 M14 6 v10 M18 6 v16 M23 6 v16 M27 6 v10 M32 6 v16 M37 6 v16" stroke="{accent}" stroke-width="1.3"/>
  </g>
  <rect width="420" height="560" fill="#fff" filter="url(#grain)" opacity=".08"/>
</svg>
'''


for item in BOOKS:
    book_id, lines, author, cat, variant = item
    (OUT / f"{book_id}.svg").write_text(svg(*item), encoding="utf-8")
print(f"generated {len(BOOKS)} covers -> {OUT}")
