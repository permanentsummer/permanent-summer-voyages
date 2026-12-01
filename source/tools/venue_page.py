#!/usr/bin/env python3
"""Build a PSV venue page: photos -> R2 (venues/<slug>/NN.webp + cover-600.webp) -> docs/venues/<slug>/index.html.
Usage: venue_page.py spec.json   (spec: slug,title,area,country,facts[[v,label]],vibes[],lead,sections[[h,p]],photos[paths],crops{path:[l,t,r,b]})"""
import json, sys, re, io, html, os
from PIL import Image
import boto3
REPO=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
TPL=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'venue_template.html')).read()
MEDIA='https://media.permanentsummervoyages.com/venues/'
def r2():
    e=dict(l.strip().split('=',1) for l in open(os.path.expanduser('~/.r2/creds.env')) if '=' in l)
    return boto3.client('s3',endpoint_url=e['R2_ENDPOINT'],aws_access_key_id=e['R2_ACCESS_KEY_ID'],aws_secret_access_key=e['R2_SECRET_ACCESS_KEY'],region_name='auto'),e['R2_BUCKET']
def webp(im,maxw,q=82):
    im=im.convert('RGB'); 
    if im.width>maxw: im=im.resize((maxw,round(im.height*maxw/im.width)),Image.LANCZOS)
    b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6); return b.getvalue()
def main(spec):
    s=json.load(open(spec)); slug=s['slug']; e=html.escape
    s3,bk=r2()
    # clear old objects for this slug
    old=s3.list_objects_v2(Bucket=bk,Prefix=f'venues/{slug}/').get('Contents',[])
    if old: s3.delete_objects(Bucket=bk,Delete={'Objects':[{'Key':o['Key']} for o in old]})
    n=0; seen=[]
    for i,p in enumerate(s['photos']):
        if n>=30: break
        im=Image.open(p)
        if p in s.get('crops',{}): im=im.crop(tuple(s['crops'][p]))
        g=im.convert('L').resize((17,16)); px=list(g.getdata()); h=[px[r*17+c]<px[r*17+c+1] for r in range(16) for c in range(16)]
        if any(sum(a!=b for a,b in zip(h,x))<40 for x in seen): print('skip duplicate',p,file=sys.stderr); continue
        seen.append(h)
        n+=1
        s3.put_object(Bucket=bk,Key=f'venues/{slug}/{n:02d}.webp',Body=webp(im,1600),ContentType='image/webp',CacheControl='public, max-age=31536000, immutable')
        if n==1:
            c=im.convert('RGB'); w,h=c.size; tw=min(w,h*1.6); th=tw/1.6
            c=c.crop((int((w-tw)/2),int((h-th)/2),int((w+tw)/2),int((h+th)/2)))
            s3.put_object(Bucket=bk,Key=f'venues/{slug}/cover-600.webp',Body=webp(c,600,80),ContentType='image/webp',CacheControl='public, max-age=31536000, immutable')
    t=TPL; old='portugal-lisbon-area-pine-forest-hotel-and-glamping'; T=e(s['title'])
    t=re.sub(r'<title>.*?</title>',f'<title>{T} | Permanent Summer Voyages</title>',t)
    t=re.sub(r'<meta name="description" content="[^"]*">',f'<meta name="description" content="{T}, {e(s["area"])} · {e(s["country"])}. Venue proposal by Permanent Summer Voyages.">',t)
    t=re.sub(r'<div class="ph"><img src="[^"]*" alt="[^"]*"',f'<div class="ph"><img src="{MEDIA}{slug}/01.webp" alt="{T}"',t)
    t=re.sub(r'<div class="crumbs">[^<]*</div>',f'<div class="crumbs">Venue proposal / {e(s["area"])} · {e(s["country"])}</div>',t)
    t=re.sub(r'<h1 class="display">[^<]*</h1>',f'<h1 class="display">{T}</h1>',t)
    facts=''.join(f'<div><b>{e(str(v))}</b><small>{e(l)}</small></div>' for v,l in s['facts'])
    t=re.sub(r'<div class="vfacts">.*?</div></div>\n',f'<div class="vfacts">{facts}</div>\n',t,flags=re.S)
    vib=''.join(f'<span>{e(v)}</span>' for v in s['vibes'])
    t=re.sub(r'(<div class="vibes"[^>]*>).*?(</div>)',lambda m:m.group(1)+vib+m.group(2),t,count=1)
    secs=''.join(f'<div><h3>{e(h)}</h3><p>{e(p)}</p></div>' for h,p in s['sections'])
    t=re.sub(r'<div class="vabout">.*?</div></div>\n',f'<div class="vabout"><p class="lead">{e(s["lead"])}</p>{secs}</div>\n',t,flags=re.S)
    g=''.join(f'<a href="{MEDIA}{slug}/{k:02d}.webp" data-i="{k-2}"><img src="{MEDIA}{slug}/{k:02d}.webp" alt="{T} — photo {k-1}" loading="{"eager" if k<5 else "lazy"}" decoding="async"></a>' for k in range(2,n+1))
    t=re.sub(r'<div class="vgal">.*?</div>\n',f'<div class="vgal">{g}</div>\n',t,flags=re.S)
    assert old not in t, 'template leftover'
    for bad in s.get('forbid',[]): assert bad.lower() not in t.lower(), f'real name leaked: {bad}'
    os.makedirs(f'{REPO}/docs/venues/{slug}',exist_ok=True)
    open(f'{REPO}/docs/venues/{slug}/index.html','w').write(t)
    print(json.dumps({'slug':slug,'photos':n,'vp':f'https://permanentsummervoyages.com/venues/{slug}/','vi':list(range(1,n+1)),'vt':s['title']}))
if __name__=='__main__': main(sys.argv[1])
