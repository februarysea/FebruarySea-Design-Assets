"""Package portable drawings and sprites, excluding worktrees and research inputs."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

base = Path(__file__).resolve().parents[1]
catalog = json.loads((base / 'assets/index.json').read_text(encoding='utf-8'))
expanded = [row for row in catalog if row.get('expanded')]
diagrams = [{k: row[k] for k in ('id','name','en','schematic')} for row in catalog if 'schematic' in row]
files = {'gallery/expansion.png','gallery/framework.png','examples/framework.svg','licenses/februarysea-site.txt','LICENSE','NOTICE'}
for row in expanded:
    files.add(row['file'])
    files.update(row['styles'].values())
files.update(row['schematic'] for row in diagrams)
sprites = json.loads((base / 'sprites/index.json').read_text(encoding='utf-8'))
files.add('sprites/index.json')
files.update('sprites/' + row['file'] for row in sprites['sheets'] + sprites['tiles'])
target = base / 'exports' / ('FebruarySea-' + str(len(expanded)) + '.zip')
target.parent.mkdir(exist_ok=True)
with ZipFile(target, 'w', compression=ZIP_DEFLATED, compresslevel=7) as archive:
    for name in sorted(files):
        archive.write(base / name, name)
    archive.writestr('index.json', json.dumps({'assets':expanded, 'research':diagrams},ensure_ascii=False,indent=2))
    archive.writestr('README.txt', '''FebruarySea  ·  设计资产扩充包

gallery/expansion.png   八类素材选览
assets/                 244 件矢量原稿
styles/                 六种通用画风，每种 244 件
styles/schematic/科研/  36 件科研图解，含此前的 6 件
examples/framework.svg  可编辑的框架样稿。路网与结果均为合成示例
gallery/framework.png   框架样稿预览
index.json              图形 ID 与文件路径
sprites/index.json      72 组动画的帧序、时长，以及 8 张地块的入口方向
sprites/sheets/         384 × 384 透明 PNG，4 × 4 排列，逐行读取，每格 96 × 96
sprites/tiles/          64 × 64 PNG，已裁齐，可直接拼接

人物为原创日常角色。两只猫的身体和不同角度按头像特征推绘。
使用时请保留适用的许可声明。网站衍生素材的许可副本见 licenses/。
''')
with ZipFile(target) as archive:
    assert len(set(archive.namelist())) == len(files) + 2
    assert archive.testzip() is None
    for key in ('assets','research'):
        for item in json.loads(archive.read('index.json'))[key]:
            for name in [item.get('file'),item.get('schematic'),*item.get('styles',{}).values()]:
                if name:
                    assert name in files
    print(target.name, len(archive.namelist()), 'files verified')
