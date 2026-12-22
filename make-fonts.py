"""화면에 쓰는 글자만 담은 글꼴 조각(fonts/*.woff2)을 만든다. 문구를 바꾸면 다시 실행한다.
사용: python make-fonts.py <마루 부리 ttf 폴더>   (fonttools, brotli 필요)"""
import pathlib, sys
from fontTools import subset

root = pathlib.Path(__file__).resolve().parent
used = (root/'index.html').read_text(encoding='utf8') + (root/'desk.js').read_text(encoding='utf8')
text = ''.join(sorted({c for c in used if c.isprintable()} | set(map(chr, range(32, 127)))))
for src, name in [('MaruBuri-Regular', 'desk-regular'), ('MaruBuri-Bold', 'desk-bold')]:
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga']
    f = subset.load_font(str(pathlib.Path(sys.argv[1])/(src+'.ttf')), o)
    s = subset.Subsetter(o); s.populate(text=text); s.subset(f)
    for r in f['name'].names:  # 고친 글꼴에는 원래 이름을 쓰지 않는다(OFL 1.1).
        if r.nameID in (1, 3, 4, 6, 16): r.string = 'LakDesk-'+name.split('-')[1]
    subset.save_font(f, str(root/'fonts'/(name+'.woff2')), o)
    print(name, (root/'fonts'/(name+'.woff2')).stat().st_size)
