"""화면에 쓰는 글자만 담은 웹 글꼴(fonts/hahmlet.woff2, fonts/manrope.woff2)을 만든다. 문구를 바꾸면 다시 실행한다.
사용: python make-fonts.py <Hahmlet[wght].ttf 또는 폴더> <Manrope[wght].ttf 또는 폴더>   (fonttools, brotli 필요)"""
import pathlib, sys
from fontTools import subset

if len(sys.argv) < 3:
    raise SystemExit(__doc__)

root = pathlib.Path(__file__).resolve().parent
used = (root / 'index.html').read_text(encoding='utf8') + (root / 'desk.js').read_text(encoding='utf8')
text = ''.join(sorted({c for c in used if c.isprintable()} | set(map(chr, range(32, 127)))))

jobs = [
    (sys.argv[1], 'Hahmlet[wght].ttf', 'hahmlet.woff2'),
    (sys.argv[2], 'Manrope[wght].ttf', 'manrope.woff2'),
]

for given, default_name, out_name in jobs:
    source = pathlib.Path(given)
    if source.is_dir():
        source = source / default_name
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = ['kern', 'liga']
    options.name_IDs = ['*']
    options.name_legacy = True
    font = subset.load_font(str(source), options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=text)
    subsetter.subset(font)
    out = root / 'fonts' / out_name
    subset.save_font(font, str(out), options)
    print(out_name, out.stat().st_size)
