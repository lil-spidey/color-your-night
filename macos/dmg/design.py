"""Draw the Finder layout, iconsets and offline guide at build time."""
from pathlib import Path
import random, sys
from PIL import Image, ImageDraw, ImageFont

out = Path(sys.argv[1])
gold, paper, cyan = '#ffe174', '#fff8e7', '#80e7fa'
S = 2
def canvas(w,h,bg):
    global img,d
    img=Image.new('RGB',(w*S,h*S),bg)
    d=ImageDraw.Draw(img)
def coords(a): return tuple(round(v*S) for v in a)
def box(a,color,r=0): d.rounded_rectangle(coords(a),radius=r*S,fill=color)
def poly(a,color): d.polygon(coords(a),fill=color)
def circle(x,y,r,color): d.ellipse(coords((x-r,y-r,x+r,y+r)),fill=color)
def text(x,y,s,n,c=paper,i=None):
    family='STHeiti Medium' if i is None else 'Avenir Next'
    font=ImageFont.truetype('/System/Library/Fonts/'+family+'.ttc',n*S,index=i or 0)
    d.text(coords((x,y)),s,fill=c,font=font,anchor='lm')
def night():
    canvas(800,510,'#101831')
    poly([0,0,800,0,800,161,0,161],'#1d3376')
    poly([0,0,500,0,270,161,0,161],'#192960')
    poly([0,0,350,0,0,100],'#223b8a')
    rng=random.Random(27)
    for _ in range(74):
        circle(rng.randint(355,797),rng.randint(4,98),rng.choice([.4,.6,1]),'#a0cbff')
    circle(637,70,51,gold)
    poly([0,123,800,97,800,166,0,166],'#101831')
    for j in range(95):
        y=rng.randrange(105,161)
        x=rng.randrange(480,805)
        box((x,y,x+rng.randrange(5,50),y+.65),'#304885')
    for j in range(16):
        w=45-j*2+rng.randint(-8,8)
        x=637+rng.randint(-10,10)
        box((x-w,105+j*3,x+w,106+j*3),gold if j<6 else '#c5a769')
    text(42,58,'月 行 水 上',40)
    text(43,103,'color your night',25,cyan,9)
night()
for x,x2 in [(32,280),(294,768)]:
    box((x,169,x2,383),'#24365f',16)
    poly([x+18,197,x+24,197,x+20,211,x+14,211],gold)
text(66,204,'屏保  /  双击安装',17)
text(329,204,'桌面时钟  /  拖至应用程序',17)
poly([490,276,551,276,548,265,575,279,544,294,550,282,488,282],cyan)
text(42,425,'两个版本可独立安装',18)
text(42,461,'macOS 14+    /    Apple silicon + Intel    /    未经 Apple 公证',13,'#afc5eb')
img.save(out/'layout@2x.png')
img.resize((800,510),Image.Resampling.LANCZOS).save(out/'layout.png')
for kind in ['app','saver']:
    canvas(512,512,'#101937')
    box((40,40,472,472),'#23449e' if kind=='app' else '#155866',100)
    circle(272,208,124,gold)
    if kind=='app': circle(214,165,109,'#23449e')
    poly([40,295,472,264,472,472,40,472],'#111e45')
    for j in range(8):
        w=84-j*8
        x=268+(-1)**j*13
        poly([x-w,303+j*15,x+w,294+j*15,x+w-9,301+j*15,x-w+8,310+j*15],gold if j<3 else cyan)
    mask=Image.new('L',img.size)
    ImageDraw.Draw(mask).rounded_rectangle(coords((40,40,472,472)),radius=200,fill=255)
    img.putalpha(mask)
    folder=out/(kind+'.iconset')
    folder.mkdir(exist_ok=True)
    for n in [16,32,128,256,512]:
        for k in [1,2]:
            img.resize((n*k,n*k),Image.Resampling.LANCZOS).save(folder/f"icon_{n}x{n}{'@2x' if k==2 else ''}.png")
night()
page=Image.new('RGB',(1600,2120),'#101831')
page.paste(img.crop((0,0,1600,330)))
img=page
d=ImageDraw.Draw(img)
sections=[
('01   安装屏保',['双击「月行水上.saver」，按系统提示为当前用户安装。','macOS 26 进入「系统设置 → 墙纸 → 屏幕保护程序 → 自定义」，','在「其他」中选择「月行水上」。旧版系统可搜索「屏幕保护程序」。','在「锁定屏幕」中设置闲置启动时间，让显示器稍后再关闭。']),
('02   安装桌面时钟',['将「月行水上.app」拖入 Applications，复制完成后推出磁盘映像。','从「应用程序」启动。F 全屏，Esc 退出全屏，D 调暗，T 演示转场。']),
('03   关于系统安全提示',['本包使用本地临时签名，未经 Apple 公证。请先确认下载来源。','若系统拦截，可在「系统设置 → 隐私与安全性」查看具体原因。','仅在确认可信且系统提供「仍要打开」时选择该项。屏保仍可能被拒绝。','若提示损坏或恶意软件，请停止安装。无需关闭系统安全保护。']),
('04   卸载',['先切换至其他屏保。访达按 Shift + Command + G，前往','~/Library/Screen Savers/ ，只移除「月行水上.saver」。','桌面时钟退出后，从「应用程序」中移除「月行水上」。'])]
y=202
for title,lines in sections:
    text(45,y,title,22,gold)
    y+=41
    for line in lines:
        text(45,y,line,17)
        y+=30
    y+=35
text(45,1014,'COLOR YOUR NIGHT     /     macOS 14+     /     UNIVERSAL',13,cyan,0)
canvas(800,1060,'#101831')
text(45,65,'Astronomy Engine   /   MIT License',24,gold,0)
for j,line in enumerate(Path('THIRD_PARTY_NOTICES.md').read_text().split('```text')[1].split('```')[0].splitlines()):
    text(45,112+j*31,line,15,paper,5)
page.save(out/'安装与卸载.pdf',save_all=True,append_images=[img],resolution=180,quality=94)
