"""Спрос на темы: топ выдачи YouTube по запросам Q (просмотры, название, возраст, длина). python3 tools/yt_demand.py"""
import subprocess,re,json,sys,urllib.parse as u
from concurrent.futures import ThreadPoolExecutor as P
Q=["что будет с телом если","врач рассказал shorts","судмедэксперт рассказал","что происходит после смерти тело","медицина факты шокирующие","оземпик последствия","вейп легкие","микропластик в организме","энергетики сердце","порно мозг","тестостерон у мужчин","рак у молодых признаки","инсульт признаки","клиническая смерть","сонный паралич","что будет если не спать","паразиты в организме врач","болезнь 2026 вирус"]
def num(s):
    m=re.search(r'([\d.,\s\xa0]+)\s*(тыс|млн|млрд)?',s or '');
    if not m: return 0
    try:v=float(re.sub(r'[\s\xa0]','',m[1]).replace(',','.')) 
    except: return 0
    return v*{'тыс':1e3,'млн':1e6,'млрд':1e9}.get(m[2],1)
def go(q):
    h=subprocess.run(['curl','-sL','--max-time','30','-H','Accept-Language: ru','-H','User-Agent: Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36','https://www.youtube.com/results?hl=ru&gl=KZ&search_query='+u.quote(q)],capture_output=True,text=True).stdout
    m=re.search(r'var ytInitialData = (\{.*?\});</script>',h,re.S)
    if not m: return q,len(h),[]
    d=json.loads(m[1]);R=[]
    def w(x):
        if isinstance(x,dict):
            if 'videoRenderer' in x:
                v=x['videoRenderer'];R.append((num(v.get('viewCountText',{}).get('simpleText','')),v['title']['runs'][0]['text'],v.get('publishedTimeText',{}).get('simpleText',''),v.get('lengthText',{}).get('simpleText','')))
            if 'shortsLockupViewModel' in x:
                o=x['shortsLockupViewModel'].get('overlayMetadata',{});R.append((num(o.get('secondaryText',{}).get('content','')),o.get('primaryText',{}).get('content',''),'','SHORT'))
            for y in x.values(): w(y)
        elif isinstance(x,list):
            for y in x: w(y)
    w(d);return q,len(h),sorted(set(R),reverse=True)[:7]
with P(5) as p:
    for q,n,r in p.map(go,Q):
        print('##',q,n); [print('  %.0fk'%(a/1e3),b[:95],'|',c,l) for a,b,c,l in r]
