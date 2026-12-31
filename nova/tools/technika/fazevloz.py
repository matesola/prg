import json,re
L=open('/tmp/faze.txt').read().split('\n');f=L[0];q=json.loads(L[1]);q={k:v for k,v in q.items()}
p='/home/claude/prg/nova/src/obsluha.js';s=open(p).read()
s=re.sub(r"export const FAZE=.*",lambda m:"export const FAZE="+f.replace('"','').replace(' ',''),s)
s=re.sub(r"export const POSUN=.*",lambda m:"export const POSUN="+json.dumps(q).replace('"','').replace(' ',''),s);open(p,'w').write(s)
