import sys,json;sys.path.insert(0,'./')
from api import api
t=[x for x in json.load(open('riyad_titles.json')) if x.startswith('رياض الصالحين/') or x=='رياض الصالحين'];import os
o=json.load(open('riyad.json',encoding='utf8')) if os.path.exists('riyad.json') else {}
t=[x for x in t if x not in o]
for i in range(0,len(t),20):
    j=api(action='query',prop='revisions',rvprop='content',rvslots='main',titles='|'.join(t[i:i+20]))
    for p in j['query']['pages']:
        if 'revisions' in p:o[p['title']]=p['revisions'][0]['slots']['main']['content']
    print(len(o),flush=True);json.dump(o,open('riyad.json','w',encoding='utf8'),ensure_ascii=False)
json.dump(o,open('riyad.json','w',encoding='utf8'),ensure_ascii=False)
j=api(action='query',list='search',srsearch='"لمواسم العام من الوظائف"',srlimit=8,srprop='size');print([(x['title'],x['size']) for x in j['query']['search']])
