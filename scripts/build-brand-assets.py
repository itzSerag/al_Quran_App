"""Build the original shared vector brand and Play Store graphics."""
import json
import pathlib
from PIL import Image, ImageDraw, ImageFont
from font_raster import WordFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/brand'
STORE = ROOT / 'release/store-assets'
WORK = ROOT / '.cache/brand'
MARK = json.loads((OUT / 'mark.json').read_text())
for folder in (OUT, STORE, WORK): folder.mkdir(parents=True, exist_ok=True)


def render(name, size=1024, surface=False, background=False, scale=.8, monochrome=False):
    factor=4; n=size*factor; unit=n/100*scale; offset=(n-100*unit)/2
    image=Image.new('RGBA',(n,n),MARK['background'] if background else (0,0,0,0))
    draw=ImageDraw.Draw(image)
    def point(x,y): return (offset+x*unit,offset+y*unit)
    if surface: draw.rounded_rectangle((offset,offset,offset+100*unit,offset+100*unit),radius=24*unit,fill=MARK['background'])
    for item in MARK['paths']:
        paths=[];points=[];current=(0,0)
        for command in item['commands']:
            op,*v=command
            if op=='M':
                if points: paths.append(points)
                current=tuple(v);points=[point(*current)]
            elif op=='L': current=tuple(v);points.append(point(*current))
            elif op=='C':
                x0,y0=current;x1,y1,x2,y2,x3,y3=v
                for step in range(1,65):
                    t=step/64;u=1-t
                    points.append(point(u**3*x0+3*u*u*t*x1+3*u*t*t*x2+t**3*x3,u**3*y0+3*u*u*t*y1+3*u*t*t*y2+t**3*y3))
                current=(x3,y3)
            elif op=='Z': points.append(points[0])
        if points: paths.append(points)
        for points in paths:
            if item['fill']!='none': draw.polygon(points,fill='white' if monochrome else item['fill'])
            if 'stroke' in item: draw.line(points,fill=(0,0,0,0) if monochrome else item['stroke'],width=round(item['strokeWidth']*unit),joint='curve')
    return image.resize((size,size),Image.Resampling.LANCZOS)



render('icon',background=True,scale=.91).save(OUT/'icon.png')
render('adaptive-foreground',scale=.79).save(OUT/'adaptive-foreground.png')
render('monochrome',scale=.79,monochrome=True).save(OUT/'monochrome.png')
render('splash',surface=True,scale=.94).save(OUT/'splash.png')
render('play-icon',size=512,background=True,scale=.91).save(STORE/'icon-512.png')
Image.open(STORE/'icon-512.png').resize((64,64),Image.Resampling.LANCZOS).save(OUT/'favicon.png')

# Preserve the editable vector source used by both native SVG and build output.
paths=[]
for item in MARK['paths']:
    d=' '.join(' '.join(map(str,cmd)) for cmd in item['commands'])
    style=f'fill="{item["fill"]}"'
    if 'stroke' in item:style+=f' stroke="{item["stroke"]}" stroke-width="{item["strokeWidth"]}" stroke-linecap="round"'
    paths.append(f'<path d="{d}" {style}/>')
(OUT/'mark.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="'+MARK['background']+'"/>'+''.join(paths)+'</svg>')

feature=Image.new('RGB',(1024,500),MARK['background'])
feature_mark=render('feature-mark',size=350,scale=.95)
feature.paste(feature_mark,(54,73),feature_mark.getchannel('A'))
font=ROOT/'assets/fonts/NotoNaskhArabic-Regular.ttf'
def arabic(text,size,y,color):
    glyph=WordFont(font,size).render(text)['image']
    assert glyph.width<=510
    ink=Image.new('RGB',glyph.size,color)
    feature.paste(ink,(948-glyph.width,y),glyph)
arabic('القرآن الكريم',88,125,MARK['ivory'])
arabic('قراءة وتفسير بلا اتصال',38,246,MARK['ivory'])
draw=ImageDraw.Draw(feature)
draw.line((540,323,948,323),fill=MARK['gold'],width=2)
draw.text((540,350),'604 pages  /  Hafs  /  Tafsir',font=ImageFont.truetype(str(ROOT/'node_modules/@expo-google-fonts/amiri/400Regular/Amiri_400Regular.ttf'),27),fill=MARK['gold'])
feature.save(STORE/'feature-1024x500.png')
print('Built launcher, transparent adaptive/monochrome icons, splash, favicon, 512px store icon and 1024x500 feature graphic.')
