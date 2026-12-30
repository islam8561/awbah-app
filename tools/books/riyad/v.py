import json,re,collections,sys
sys.path.insert(0,'./')
from p import *
D='../../../docs/books/'
def nt(s):
    s=re.sub('[\u064b-\u0652\u0670\u0640\u200c-\u200f]','',s);s=re.sub('[أإآٱ]','ا',s).replace('ى','ي').replace('ؤ','و').replace('ئ','ي').replace('ة','ه').replace('ء','')
    return s
W=lambda s:re.findall('[\u0621-\u064a]+',nt(s))
def corp():
    c=collections.Counter()
    for f in ['bukhari','muslim','abudawud','tirmidhi','nasai','ibnmajah','malik','adabmufrad','nawawi','qudsi40','hadeethenc']:
        for ch in json.load(open(D+f+'.json',encoding='utf8'))['chapters']:
            for i in ch['items']:c.update(W(' '.join([i['t'],i.get('f') or '',i.get('s') or '']+(i.get('h') or []))))
    q=json.load(open('../../../www/data/quran.json',encoding='utf8'))
    c.update(W(json.dumps(q,ensure_ascii=False)));return c
if __name__=='__main__':
    c=corp();print('كلمات المرجع',len(c));u=collections.defaultdict(list);tot=0
    for k in order:
        t,ps=body(k)
        for x in [t]+ps:
            for m in re.finditer('[\u0621-\u0652\u0670]+',x):
                w=nt(m[0]);tot+=1
                if w and w not in c:u[w].append((k[14:],x[max(0,m.start()-25):m.end()+20]))
    print(tot,'كلمة، مش في المرجع:',len(u));json.dump(u,open('unk.json','w',encoding='utf8'),ensure_ascii=False)
    q=json.load(open('../../../www/data/quran.json',encoding='utf8'));print({a:(type(b).__name__,len(b)) for a,b in q.items()} if isinstance(q,dict) else type(q))
