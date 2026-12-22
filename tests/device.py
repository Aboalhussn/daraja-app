# Installs the APK on a virtual phone and uses it by touch.
import subprocess as S,re,time,os,sys
os.makedirs('shots',exist_ok=True); n=0
def adb(*a,b=False): r=S.run(['adb',*a],capture_output=True); return r.stdout if b else r.stdout.decode(errors='ignore')+r.stderr.decode(errors='ignore')
def tree():
    for _ in range(6):
        adb('shell','uiautomator','dump','/sdcard/u.xml'); x=adb('shell','cat','/sdcard/u.xml')
        if '<node' in x: return x
        time.sleep(2)
    return ''
def nodes():
    import html
    return [(html.unescape(m[1] or m[2]),*map(int,m[3:7])) for m in (re.match(r'.*?text="([^"]*)".*?content-desc="([^"]*)".*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',t) and [None,*re.match(r'.*?text="([^"]*)".*?content-desc="([^"]*)".*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',t).groups()] for t in re.findall(r'<node[^>]*>',tree())) if m]
def shot(k):
    global n; n+=1; open(f'shots/{n:02d}-{k}.png','wb').write(adb('exec-out','screencap','-p',b=True))
def tap(t,exact=True,wait=2.0,must=True):
    for _ in range(8):
        c=[x for x in nodes() if (x[0]==t if exact else t in x[0]) and x[3]>x[1]]
        if c:
            x=c[-1]; adb('shell','input','tap',str((x[1]+x[3])//2),str((x[2]+x[4])//2)); time.sleep(wait); return True
        time.sleep(2)
    print('NOT FOUND',t,[x[0] for x in nodes() if x[0]][:40]); shot('missing')
    if must: print(adb('logcat','-d','-t','200')); sys.exit(1)
def texts(): return [x[0] for x in nodes() if x[0].strip()]
def alive(w):
    if not adb('shell','pidof','com.aboalhussn.daraja').strip(): print('APP CLOSED at',w); print('\n'.join(l for l in adb('logcat','-d').splitlines() if 'AndroidRuntime' in l)); shot('closed'); sys.exit(1)
print(adb('install','-r','daraja.apk')); adb('logcat','-c'); adb('shell','am','start','-W','-n','com.aboalhussn.daraja/.MainActivity'); time.sleep(12)
shot('start'); print('first screen:',texts()); tap('Continue'); shot('level-test'); tap('Start'); shot('question'); print('question:',texts()[:8]); tap('I don’t know'); adb('shell','input','keyevent','4'); time.sleep(2); shot('after-back'); print('after back:',texts()[:6])
tap('Choose my level myself'); tap('B1',False); tap('Continue'); shot('home'); print('home:',texts()); tap('Settings'); time.sleep(3); alive('settings'); shot('settings'); print('settings:',texts())
tap('Play'); time.sleep(10); print('voices:',[t for t in texts() if 'en' in t or 'No English' in t]); tap('العربية'); shot('arabic'); tap('English'); tap('Back')
tap('Listening',False); shot('section'); tap('Part 1',False); shot('ready'); tap('Start test'); time.sleep(10); shot('listening'); print('listening:',texts()[:8]); time.sleep(50); shot('listening2'); print('later:',texts()[6:9]); time.sleep(45); print('later2:',texts()[6:9]); adb('shell','input','keyevent','4'); time.sleep(2); shot('leave'); tap('Leave')
tap('Speaking',False); tap('Part 1',False); tap('Start test'); time.sleep(4); shot('mic'); print('mic:',texts()[:8])
for a in ('While using the app','Only this time'):
    if tap(a,must=False): break
time.sleep(12); shot('speaking'); print('speaking:',texts()[:8])
adb('shell','input','keyevent','4'); time.sleep(2); tap('Leave')
for i in range(6):  # ask for voices while the speech engine is still starting
    adb('shell','am','force-stop','com.google.android.tts'); adb('shell','am','force-stop','com.aboalhussn.daraja'); adb('shell','am','start','-W','-n','com.aboalhussn.daraja/.MainActivity'); tap('Settings',wait=.1); time.sleep(5); alive(f'cold start {i+1}'); print('cold start',i+1,[t for t in texts() if 'en-' in t or 'No English' in t])
log=adb('logcat','-d'); bad=[l for l in log.splitlines() if 'Process: com.aboalhussn.daraja' in l or ('Capacitor/Console' in l and ' E ' in l) or ('chromium' in l and 'Uncaught' in l)]
print('ERRORS:',bad[:20]); print('\n'.join([l for l in log.splitlines() if 'TextToSpeech' in l or 'SystemBars' in l][:12])); sys.exit(1 if any('Process:' in b or 'Uncaught' in b for b in bad) else 0)
