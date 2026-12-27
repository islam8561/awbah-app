# python3 prep.py <فولدر> — الشرح في README.md
import json,io,re,unicodedata,sys,os,glob,random,collections,numpy as np,onnxruntime as ort,av,difflib
from multiprocessing import Pool
REPO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');os.chdir(sys.argv[1])
V={int(k):v for k,v in json.load(open('vocab.json')).items()}
def sess(th=1):
    o=ort.SessionOptions();o.intra_op_num_threads=th;return ort.InferenceSession('m.onnx',o,providers=['CPUExecutionProvider'])
def dec(b):
    c=av.open(io.BytesIO(b));r=av.AudioResampler('flt','mono',16000);o=[]
    for f in c.decode(audio=0):
        for g in r.resample(f):o.append(g.to_ndarray()[0])
    return np.concatenate(o).astype(np.float32)
def run(s,x):
    return s.run(None,{'audio_signal':x[None],'length':np.array([len(x)],np.int64)})[0][0]
def greedy(lp):
    """كلمات ومعها بداية ونهاية كل كلمة بالإطارات"""
    ids=lp.argmax(-1);W=[];p=-1
    for t,i in enumerate(ids):
        if i!=p and i!=1024:
            s=V[int(i)]
            if s.startswith('▁') or not W:W.append([s.lstrip('▁'),t,t])
            else:W[-1][0]+=s;W[-1][2]=t
        elif i==p and i!=1024 and W:W[-1][2]=t
        p=i
    return [w for w in W if norm(w[0])]
def norm(s):
    s=unicodedata.normalize('NFC',s)
    s=re.sub('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]','',s)
    s=re.sub('[أإآٱا]','ا',s);s=s.replace('ى','ي').replace('ة','ه').replace('ؤ','و').replace('ئ','ي').replace('ء','')
    return re.sub('[^\u0621-\u064a]','',s)
def sim(a,b):return max(difflib.SequenceMatcher(None,p,q,autojunk=False).ratio() for p in a.split('|') for q in b.split('|'))
def align(E,H):
    """محاذاة كلمات المتوقَّع بالمسموع: يرجّع لكل كلمة متوقَّعة أقرب كلمة مسموعة ودرجة الشبه"""
    n,m=len(E),len(H);D=np.zeros((n+1,m+1));D[:,0]=np.arange(n+1);D[0,:]=np.arange(m+1)*.7;B={}
    S=[[max(sim(e,h),0) for h in H] for e in E]
    for i in range(1,n+1):
        for j in range(1,m+1):
            c=[(D[i-1,j-1]+(1-S[i-1][j-1])*1.4,'m'),(D[i-1,j]+1,'d'),(D[i,j-1]+.7,'i')];D[i,j],B[i,j]=min(c)
    i,j=n,m;R=[None]*n;X=[]
    while i and j:
        k=B[i,j]
        if k=='m':R[i-1]=(H[j-1],S[i-1][j-1],j-1);i-=1;j-=1
        elif k=='d':i-=1
        else:X.append(j-1);j-=1
    return R,X
S=None
def ini():
    global S;S=sess(1)
A=json.load(open(REPO+'/www/data/quran.json',encoding='utf8'))['t'];G={};s=0
for i,t in enumerate(A):
    a=int(t.split('\xa0')[-1]);s+=a==1;G[s,a]=i
def f(w):return '|'.join(dict.fromkeys([norm(w),norm(w.replace('ٰ','ا')),norm(w.replace('ٰ','ا').replace('ۥ','و').replace('ۦ','ي').replace('ۧ','ي'))]))
def exp(s,a):return [f(w) for w in A[G[s,a]].split() if norm(w)]
F=1280
def job(a):
    kind,name,parts,E=a;x=np.concatenate([np.concatenate([dec(b),np.zeros(3000,np.float32)]) for b in parts]);x.tofile(f'pcm/{name}.f32');out=[dict(n=name,k=kind,E=E)]
    H=greedy(run(S,x[:16000*30]));N=[norm(h[0]) for h in H];w=[e for _,_,e in E];R,_=align([e for e in w][:len(N)+5],N);random.seed(name)
    ok=[i for i in range(2,len(R)-2) if all(R[i+d] and R[i+d][1]>=.8 for d in(-1,0,1)) and len(w[i].split('|')[0])>=2]
    st=lambda i:max(0,H[R[i][2]][1]-1)*F
    for n,i in enumerate(random.sample(ok,min(3,len(ok)))):
        a,b=st(i),st(i+1)
        if b<=a:continue
        np.concatenate([x[:a],x[b:]]).tofile(f'pcm/{name}-d{n}.f32');out.append(dict(n=f'{name}-d{n}',k='del',E=E,j=i,at=a/16))
        c=[q for q in ok if sim(w[q],w[i])<.4]
        if c:
            q=random.choice(c);np.concatenate([x[:a],x[st(q):st(q+1)],x[b:]]).tofile(f'pcm/{name}-s{n}.f32');out.append(dict(n=f'{name}-s{n}',k='swap',E=E,j=i,at=a/16))
    return out
if __name__=='__main__':
    os.makedirs('pcm',exist_ok=True);J=[];by={}
    for p in sorted(glob.glob('ea/*.mp3')):
        rc=os.path.basename(p).split('_')[0];s,a=int(p[-10:-7]),int(p[-7:-4])
        if a:by.setdefault((rc,s),[]).append((a,p))
    for (rc,s),L in by.items():
        g=[]
        def fl():
            if g:J.append(('ea',f'{rc}{s}-{g[0][0]}',[open(p,'rb').read() for _,p in g],[[s,a,i] for a,_ in g for i in exp(s,a)]))
        for a,p in L:
            if g and (a!=g[-1][0]+1 or len(g)>=5):fl();g=[]
            g.append((a,p))
        fl()
    with Pool(4,ini) as p:O=[o for l in p.map(job,J,chunksize=2) for o in l]
    json.dump(O,open('pcm/list.json','w'),ensure_ascii=False);print(collections.Counter(o['k'] for o in O))
