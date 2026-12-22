import json,sys,os
from playwright.sync_api import sync_playwright
OUT='shots/'; os.makedirs(OUT,exist_ok=True)
STUB="""window.__said=[];class U{constructor(t){this.text=t}};window.SpeechSynthesisUtterance=U;Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'en-GB',name:'Female',localService:true},{lang:'en-GB',name:'Male',localService:true}],cancel(){this.u=null},speak(u){window.__said.push([u.voice&&u.voice.name,u.text]);this.u=u;setTimeout(()=>{if(this.u===u)u.onend()},u.text.length*20)}}});"""
def new(b,seed=None,w=390,h=844,dark=False):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=True,color_scheme='dark' if dark else 'light',permissions=['microphone']); p=c.new_page(); p.errs=[]
    p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('console',lambda m:p.errs.append(m.text) if m.type=='error' and 'favicon' not in m.text else None)
    p.clock.install(); p.add_init_script(STUB)
    if seed: p.add_init_script("if(!localStorage.daraja)localStorage.daraja="+json.dumps(json.dumps(seed)))
    p.goto('http://localhost:8123/'); p.wait_for_selector('main'); return p
D=lambda p:json.loads(p.evaluate('localStorage.daraja'))
def shot(p,n): p.screenshot(path=OUT+n+'.png'); w=p.evaluate("()=>{const r=[];document.querySelectorAll('#app *').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>innerWidth+1||b.left<-1)&&!e.closest('svg'))r.push(e.className+':'+(e.textContent||'').slice(0,30))});return r.slice(0,3)}"); 
def over(p,n):
    w=p.evaluate("()=>{const r=[];document.querySelectorAll('#app *').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>innerWidth+1||b.left<-1)&&!e.closest('svg'))r.push(e.tagName+'.'+e.className+':'+(e.textContent||'').slice(0,30))});return r.slice(0,3)}")
    if w: print('  OVERFLOW',n,w)
    p.screenshot(path=OUT+n+'.png')
SEED={'v':1,'name':'Ali','date':'2027-02-02','target':7,'level':'B2','seen':{},'results':[],'mode':1}
ANS="async()=>{const m=await import('/js/build.js');const e=JSON.parse(localStorage.daraja).exam;const r={};for(const p of e.sections[e.si].parts)for(const g of p.groups||[])for(const i of g.items)r[i.n]=m.answerText(m.ITEMS.get(i.id));return r}"
def fill(p,skip=lambda n:False):
    a=p.evaluate(ANS); parts=p.locator('.ps button').count() or 1
    for i in range(parts):
        if parts>1: p.locator('.ps button').nth(i).click()
        if p.locator('[data-tab="1"]').count(): p.locator('[data-tab="1"]').click()
        ns=p.evaluate("[...document.querySelectorAll('.ns button')].map(b=>b.dataset.go)")
        for n in ns:
            if skip(int(n)): continue
            g=p.locator(f'input.gap[data-n="{n}"]')
            if g.count(): g.fill(a[n])
            else: p.locator(f'button[data-n="{n}"]').filter(has=p.locator(f'xpath=self::*[@data-v={json.dumps(a[n],ensure_ascii=False)}]')).first.click()
def submit(p): p.locator('[data-x=submit]').click(); p.locator('.sheet [data-s="1"]').click()
def full(b):
    p=new(b,SEED); over(p,'home'); p.click('text=Start'); over(p,'ready'); p.click('text=Start test'); p.clock.run_for(20000); over(p,'listening1')
    fill(p,lambda n:n%4==0); over(p,'listening4')
    for k in range(400):
        if p.locator('text=Next section').count(): break
        p.clock.run_for(10000)
    said=p.evaluate('window.__said'); print('listening finished by itself after',k*10,'s of phone time; lines spoken',len(said),'voices',{s[0] for s in said}); over(p,'next')
    p.click('text=Start Reading'); over(p,'reading'); p.evaluate("()=>{const s=document.querySelector('.passage p span').firstChild,r=document.createRange();r.setStart(s,10);r.setEnd(s,60);getSelection().removeAllRanges();getSelection().addRange(r)}"); p.wait_for_timeout(50); p.locator('.hlb').click(); assert p.locator('.passage mark').count()==1; over(p,'reading_hl')
    for i in range(3):
        p.locator('.ps button').nth(i).click(); p.locator('[data-tab="1"]').click(); over(p,f'readingq{i+1}'); 
    fill(p,lambda n:n%5==0); p.locator('[data-x=submit]').click(); over(p,'submit'); p.mouse.click(200,20)
    # leave and come back
    p.locator('[data-x=quit]').click(); over(p,'quit'); p.locator('.sheet [data-s="1"]').click(); over(p,'home_resume'); p.reload(); p.wait_for_selector('main'); p.click('text=Resume'); submit(p)
    p.click('text=Start Writing'); over(p,'writing1'); p.fill('.wr','The chart shows data. '*40); p.locator('[data-pi="1"]').click(); over(p,'writing2'); p.fill('.wr','I agree with this view. '*55); assert '275 words' in p.inner_text('#wc'); submit(p)
    p.click('text=Start Speaking'); p.wait_for_timeout(300)
    for k in range(300):
        if p.locator('.huge,.ctr').count() or p.locator('text=Practice estimate').count(): break
        if k==1: over(p,'speaking1')
        if p.locator('.cue').count() and not getattr(full,'c',0): full.c=1; over(p,'speaking2')
        p.clock.run_for(5000); p.wait_for_timeout(30)
    over(p,'report'); d=D(p); r=d['results'][0]; print('speaking took',k*5,'s;', [(s['k'],s.get('raw'),s.get('max'),s['band'],len(s.get('recs',[]))) for s in r['sections']])
    p.click('.row:has-text("Writing")'); over(p,'self_writing'); 
    for i in range(4): p.locator('main section .seg').nth(i).locator('button').nth(2+i%2).click()
    p.locator('[data-do="st:1"]').click(); over(p,'self_guide'); p.click('text=Save'); p.click('.row:has-text("Speaking")')
    for i in range(4): p.locator('main section .seg').nth(i).locator('button').nth(3).click()
    over(p,'self_speaking'); p.click('text=Save'); over(p,'report2'); print('overall',p.inner_text('.huge')); p.click('text=Review mistakes'); over(p,'review'); p.click('text=Next'); p.click('.btn.s'); over(p,'review_text'); p.locator('[data-do=shut]').click(); 
    p.locator('.ib').first.click(); p.locator('.ib').first.click(); p.locator('[data-do="tab:results"]').click(); over(p,'results'); print('errors',p.errs); return D(p)
def rest(b,d):
    p=new(b); over(p,'welcome'); p.fill('[data-f=name]','Ali'); p.fill('[data-f=date]','2027-02-02'); p.click('text=Continue'); over(p,'placeintro'); p.locator('[data-do=place]').click(); p.wait_for_selector('.xh'); over(p,'place1'); n=0
    while not p.locator('.steps').count():
        if p.locator('[data-do=pheard]').count(): over(p,'placesound'); p.locator('[data-do=pheard]').click(); continue
        if p.locator('[data-do=pplay]').count() and n%2: p.locator('[data-do=pplay]').click(); p.clock.run_for(9000)
        ok=p.evaluate("async()=>{const d=JSON.parse(localStorage.daraja).place;const m=await import('/data/placement.js');const q=document.querySelector('main h2').textContent.replace('_____','___');const c=[...document.querySelectorAll('main p')].map(x=>x.textContent);const it=m.BANK.find(i=>i.q===q&&(i.s!=='R'||c.includes(i.t))&&(!i.o||[...document.querySelectorAll('.opt')].every(o=>i.o.includes(o.textContent))));return [it.lv,it.o?it.o[0]:it.a[0],!!it.o]}")
        if ok[0] in('A1','A2','B1'):
            if ok[2]: p.locator('.opt').filter(has_text=ok[1]).locator(f'xpath=self::*[normalize-space()={json.dumps(ok[1],ensure_ascii=False)}]').first.click()
            else: p.fill('#pt',ok[1])
            p.click('#pn')
        else: p.locator('[data-do=pdk]').click()
        n+=1
    over(p,'placeresult'); print('level test: person who knows up to B1 ->',p.inner_text('.huge'),'after',n,'questions',p.errs)
    p=new(b,{**d,'mode':1}); p.locator('[data-do="tab:practice"]').click(); over(p,'practice'); 
    for k in ['Listening','Reading','Language']:
        p.locator(f'[data-do="lvp:{k}"]').last.click(); over(p,'drill_'+k)
        while p.locator('#dc').count():
            if p.locator('#di').count(): p.fill('#di','x')
            else: p.locator('.opt,.ltr button').first.click()
            p.click('#dc'); 
            if k=='Reading' and not getattr(rest,'f',0): rest.f=1; over(p,'drill_fb')
            p.click('#dc')
        p.click('text=Done')
    p.locator('[data-do=words]').last.click(); p.click('.wc'); over(p,'words')
    for i in range(12): 
        if p.locator('[data-do=wshow].btn').count(): p.locator('[data-do=wshow].btn').click()
        p.locator('[data-do=wyes]').click()
    p.click('text=Done'); over(p,'practice2')
    p.locator('[data-do=mist]').click(); over(p,'mistakes'); p.locator('.ib').first.click(); p.locator('[data-do="tab:home"]').click(); 
    for k in ['Reading','Listening','Writing','Speaking']:
        p.locator(f'[data-do="section:{k}"]').click(); over(p,'section_'+k)
        for t in range(p.locator('[data-do^="type:"]').count()):
            p.locator('[data-do^="type:"]').nth(t).click(); 
            if k=='Reading' and t==2: over(p,'type_head')
            if k=='Reading' and t==3: over(p,'type_info')
            p.locator('.ib').first.click()
        p.locator('.ib').first.click()
    p.locator('[data-do=levels]').click(); over(p,'levels'); p.locator('[data-do="lv:A2"]').click(); p.click('text=Continue'); p.locator('[data-do="mode:0"]').click(); over(p,'home_level'); print('errors',p.errs)
    for lv in ['A1','A2','B1','B2','C1','C2']:
        p=new(b,{**SEED,'level':lv,'mode':0}); p.click('.hero .btn'); p.click('text=Start test')
        while not p.locator('text=Practice estimate').count():
            if p.locator('[data-x=next]').count(): p.locator('[data-x=next]').click(); p.wait_for_timeout(60); continue
            if p.locator('.wr').count(): p.fill('.wr','word '*50); submit(p)
            elif p.locator('.cue,.exam h2.ttl').count() and p.inner_text('.xh h1')=='Speaking': p.clock.run_for(4000); p.wait_for_timeout(20)
            else: fill(p); submit(p)
        print(lv,'level test all correct ->',p.inner_text('.huge'),p.errs); 
        if lv=='A1': over(p,'report_level')
    p=new(b,{**d,'lang':'ar'}); over(p,'ar_home'); 
    for a in ['practice','results']: p.locator(f'[data-do="tab:{a}"]').click(); over(p,'ar_'+a)
    p.locator('.row').first.click(); over(p,'ar_report'); p.locator('.ib').first.click(); p.locator('[data-do="tab:home"]').click(); p.locator('[data-do=settings]').click(); p.wait_for_timeout(100); over(p,'ar_settings'); p.locator('.ib').first.click(); p.locator('[data-do="section:Reading"]').click(); over(p,'ar_section'); print('arabic',p.errs)
    p=new(b,d,dark=True); over(p,'dark_home'); p.locator('[data-do=settings]').click(); over(p,'dark_settings'); p.locator('.ib').first.click(); p.locator('[data-do="section:Writing"]').click(); p.locator('[data-do="ready:Writing:1"]').click(); p.click('text=Start test'); over(p,'dark_writing'); print('dark',p.errs)
    p=new(b,d,w=320,h=640); over(p,'small_home'); p.locator('[data-do="section:Reading"]').click(); p.locator('[data-do="ready:Reading"]').click(); p.click('text=Start test'); p.locator('[data-tab="1"]').click(); over(p,'small_reading'); print('small',p.errs)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']); d=full(b); rest(b,d)
