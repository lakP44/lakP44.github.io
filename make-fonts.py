"""화면에 쓰는 글자만 담은 Hahmlet 가변 글꼴(fonts/hahmlet.woff2)을 만든다. 문구를 바꾸면 다시 실행한다.
사용: python make-fonts.py <Hahmlet[wght].ttf 경로 또는 폴더>   (fonttools, brotli 필요)"""
import pathlib, sys
from fontTools import subset

root = pathlib.Path(__file__).resolve().parent
source = pathlib.Path(sys.argv[1])
if source.is_dir():
    source = source / 'Hahmlet[wght].ttf'

used = (root / 'index.html').read_text(encoding='utf8') + (root / 'desk.js').read_text(encoding='utf8')
text = ''.join(sorted({c for c in used if c.isprintable()} | set(map(chr, range(32, 127)))))

options = subset.Options()
options.flavor = 'woff2'
options.layout_features = ['kern', 'liga']
options.name_IDs = ['*']
options.name_legacy = True
font = subset.load_font(str(source), options)
subsetter = subset.Subsetter(options)
subsetter.populate(text=text)
subsetter.subset(font)
out = root / 'fonts' / 'hahmlet.woff2'
subset.save_font(font, str(out), options)
print('hahmlet', out.stat().st_size)
