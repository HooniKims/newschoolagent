"""Build the portable parent-meeting slides with their fonts and artwork embedded."""
import base64
from pathlib import Path

source = Path(__file__).resolve().parent
public = source.parents[1] / 'public'
art = public / 'art'
html = (source / '발표.html').read_text()
assets = {
    'medium': art / 'Paperlogy-5Medium.woff2',
    'bold': art / 'Paperlogy-8ExtraBold.woff2',
    **{key: art / 'cardnews' / f'photo-{key}.webp' for key in ('gate', 'library', 'reading', 'club')},
}
for key, path in assets.items():
    mime = 'font/woff2' if path.suffix == '.woff2' else 'image/webp'
    data = base64.b64encode(path.read_bytes()).decode('ascii')
    html = html.replace('{{' + key + '}}', f'data:{mime};base64,{data}')
license_text = (art / 'OFL-license.txt').read_text()
html = html.replace('</head>', f'<script type="text/plain" id="font-license">{license_text}</script>\n</head>')
for name, venue in [('presentation', '강당'), ('presentation-revised', '체육관')]:
    (public / 'examples' / f'{name}.html').write_text(html.replace('{{venue}}', venue))

# Supply the same navigable design to the skill without carrying over meeting facts.
import re
from zipfile import ZIP_DEFLATED, ZipFile

starter = re.sub(r'<title>.*?</title>', '<title>총회 발표</title>', html)
def blank_slide(match):
    opening, image = match.group(1), match.group(2)
    return f'{opening}{image}<header>학교 이름</header><h2>안건 제목</h2><p>회의에서 확인한 설명</p></section>'
starter = re.sub(r'(<section(?: hidden)?>)(<div class="land".*?</div>).*?</section>',
                 blank_slide, starter, flags=re.DOTALL)
folder = public.parent / 'demo' / '학교 행사 실습'
asset = folder / '.agents' / 'skills' / 'presentation-site' / 'assets' / '발표틀.html'
asset.parent.mkdir(exist_ok=True)
asset.write_text(starter)
with ZipFile(public / 'practice.zip', 'w', ZIP_DEFLATED) as package:
    for path in sorted(folder.rglob('*')):
        if path.is_file() and path.name != '.DS_Store':
            package.write(path, path.relative_to(folder.parent))
