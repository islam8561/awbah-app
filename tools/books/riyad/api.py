import json,subprocess,urllib.parse,time,re,sys
def api(**k):
    """طلب واحد في المرة، وبيحترم retry-after زي ما الموقع بيقول"""
    k.update(format='json',formatversion='2',maxlag='5')
    u='https://ar.wikisource.org/w/api.php?'+urllib.parse.urlencode(k)
    for i in range(12):
        r=subprocess.run(['curl','-sS','-m','40','-i','--http1.1','--compressed','-A','book-text-fetch/1.0',u],capture_output=True,text=True)
        i0=r.stdout.find('\n{');h,b=(r.stdout[:i0],r.stdout[i0:]) if i0>=0 else (r.stdout,'')
        try:
            j=json.loads(b)
            if 'error' not in j:time.sleep(5);return j
        except Exception:pass
        m=re.search(r'(?im)^retry-after:\s*(\d+)',h);w=int(m[1])+2 if m else 30;print('.. wait',w,flush=True);time.sleep(w)
    raise SystemExit(r.stdout[-400:])
