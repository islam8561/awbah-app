import json,re,collections,sys
B='./';P='رياض الصالحين/'
o=json.load(open(B+'riyad.json',encoding='utf8'))
red={k:re.match(r'\s*#(?:تحويل|REDIRECT)\s*\[\[([^\]|]*)',v,re.I) for k,v in o.items()}
nx=lambda s:(lambda m:m and m[1].strip())(re.search(r'\|\s*(?:تالي|لاحق)\s*=\s*\[\[([^|\]]*)',s))
order=[];c=P+'الصفحة الأولى'
while c:
    while red.get(c):c=red[c][1].strip()
    if c not in o or c in order:break
    order.append(c);c=nx(o[c])
order.remove(P+'الفهرس')
def head(s):
    i=s.find('{{ترويسة');i=i if i>=0 else s.find('{{مركزية');d=0;j=i
    if i<0:return s
    while j<len(s):
        if s[j:j+2]=='{{':d+=1;j+=2;continue
        if s[j:j+2]=='}}':
            d-=1;j+=2
            if d==0:break
            continue
        j+=1
    return s[:i]+s[j:]
def body(k):
    s=head(o[k]).replace('{{صل}}','ﷺ')
    s=re.sub(r'\{\{أبيات\|(.*?)\}\}',lambda m:'\n\n'+'\n\n'.join(x.replace('\\\\',' … ').strip() for x in m[1].strip().split('\n'))+'\n\n',s,flags=re.S)
    s=re.sub(r'\{\{[^{}]*\}\}','',s);s=re.sub(r'\[\[تصنيف:[^\]]*\]\]','',s);s=re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]',r'\1',s)
    m=re.search(r"<div[^>]*xml:lang=\"ar\">(.*?)</div>",s,re.S);t='';
    if m:t=m[1];s=s[:m.start()]+s[m.end():]
    s=re.sub(r'<br ?/?>','\n\n',s);s=re.sub(r'<ref[^>]*>.*?</ref>','',s,flags=re.S);s=re.sub(r'</?[a-zA-Z][^>]*>','',s).replace("'''",'').replace("''",'')
    t=re.sub(r'<[^>]*>|\'\'+','',t);return re.sub(r'\s+',' ',t).strip(),[re.sub(r'\s+',' ',x).strip() for x in re.split(r'\n\s*\n|\n(?=\s*\d{1,4}\s*[-ـ])',s) if re.sub(r'[\s.،:]','',x)]
if __name__=='__main__':
    rows=[(k,)+body(k) for k in order]
    al='\n'.join(t+'\n'+'\n'.join(p) for _,t,p in rows)
    print(len(rows),len(al));print('رموز غريبة',collections.Counter(re.findall(r'[^\u0621-\u0652\u0670\u0671ﷺ\s\d.,،؛:؟!(){}"«»\-ـ]',al)).most_common(40))
    print('بلا عنوان',[(k,p[:1]) for k,t,p in rows if not t][:12]);print('فاضية',[(k,t[:20]) for k,t,p in rows if not p])
    print(collections.Counter(len(x)//400 for _,_,p in rows for x in p))
    n=[int(m[1]) for _,_,p in rows for x in p for m in [re.match(r'(\d{1,4})\s*[-ـ]',x)] if m]
    print(len(n),n[:3],n[-1],[(a,b) for a,b in zip(n,n[1:]) if b!=a+1])
    mid=[(k,x[max(0,m.start()-40):m.end()+20]) for k,_,p in rows for x in p for m in re.finditer(r'(?<!^)(?<![\d،,(] )(?<!\d)\b(\d{2,4})\s*[-ـ]\s*(?=و?عن|[ا-ي])',x)];print('أرقام في النص',len(mid));[print('  ',q) for q in mid[:15]]
