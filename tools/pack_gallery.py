"""Make a self-contained gallery from the files already staged for Pages."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
site = root / '.site'
archive = site / 'exports' / 'FebruarySea-Design-Assets.zip'
with ZipFile(archive, 'w', compression=ZIP_DEFLATED, compresslevel=5) as bundle:
    for path in sorted(site.rglob('*')):
        name = path.relative_to(site).as_posix()
        if not path.is_file() or name.startswith(('exports/', '.')):
            continue
        # Legacy API stills duplicate the gallery's motion set and are only needed online.
        if path.parent == site / 'assets' and name != 'assets/index.json':
            continue
        if name == 'gallery/library.js':
            # Only the offline build embeds original image bytes for file URLs.
            path = root / name
        if name == 'index.html':
            html = path.read_text(encoding='utf-8')
            for filename in ('FebruarySea-Design-Assets.zip', 'FebruarySea-244.zip'):
                html = html.replace('href="exports/' + filename + '"', 'href="https://jichunhou.me/FebruarySea-Design-Assets/exports/' + filename + '"')
            bundle.writestr(name, html)
        else:
            bundle.write(path, name)
with ZipFile(archive) as bundle:
    if bundle.testzip() is not None:
        raise ValueError('Offline gallery ZIP verification failed')
    print(archive.name, len(bundle.namelist()), 'files verified')
