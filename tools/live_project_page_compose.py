from PIL import Image, ImageDraw, ImageFont
P='/tmp/claude-0/s/146247611265/scratchpad/live-pics/'; im=Image.open(P+'long-390.png').convert('RGB'); im.paste(Image.open(P+'top-390.png').convert('RGB'),(0,0)); print(im.size)
import glob
f=[x for x in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'DejaVuSans-Bold.ttf' in x][0]
F=ImageFont.truetype(f,34); H=ImageFont.truetype(f,30)
# cut points (css px) fall in the empty space between sections
cuts=[(0,910),(910,1496),(1496,2548)]; heads=['Top of the page','…continues','…continues to the end']
nums={1:82,2:168,3:241,4:372,5:442,6:601,7:700,8:848,9:927,10:1064,11:1325,12:1517,13:2331}
gap=150; cw=780; W=3*(cw+gap)+40; HH=max(b-a for a,b in cuts)*2+120
out=Image.new('RGB',(W,HH),(255,255,255)); d=ImageDraw.Draw(out)
for i,(a,b) in enumerate(cuts):
    x=gap+i*(cw+gap); out.paste(im.crop((0,a*2,cw,b*2)),(x,90)); d.rectangle([x-1,89,x+cw,90+(b-a)*2],outline=(205,205,205),width=2); d.text((x,28),heads[i],font=H,fill=(70,70,70))
    for n,y in nums.items():
        if a<=y<b:
            cy=90+(y-a)*2; d.ellipse([x-92,cy-31,x-30,cy+31],fill=(75,62,134)); t=str(n); w=d.textlength(t,font=F); d.text((x-61-w/2,cy-21),t,font=F,fill='white')
out.save('/home/user/Claude-code-Paint-Trade-HQ/evidence/crew-project-page-today-numbered.png',optimize=True); print(out.size)
