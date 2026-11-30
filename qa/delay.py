import json,collections,statistics as S
obs=collections.defaultdict(list);gnd=collections.defaultdict(int)
T0=None;T1=None
for line in open('/tmp/tele41.jsonl'):
    try:r=json.loads(line)
    except:continue
    d=r.get('d')
    if not d:continue
    now=d['now'];T0=T0 or now;T1=now
    for a in d['ac']:
        if a.get('c') in('C0',) or a.get('t')=='TWR':continue
        to=round(now-(a.get('s') or 0),1);L=obs[a['h']]
        if not L or to>L[-1][0]+.15:L.append((to,a.get('alt')=='g'))
        if a.get('alt')=='g':gnd[a['h']]+=1
print('záznam',round((T1-T0)/60,1),'min,',len(obs),'objektů')
iv=[];ivg=[]
for h,L in obs.items():
    for a,b in zip(L,L[1:]):
        (ivg if a[1] else iv).append(b[0]-a[0])
q=lambda a,p:sorted(a)[int(len(a)*p)] if a else None
print('interval vzduch med/p90/p99',q(iv,.5),q(iv,.9),q(iv,.99),'n',len(iv))
print('interval zem med/p90/p99',q(ivg,.5),q(ivg,.9),q(ivg,.99),'n',len(ivg))
# simulace: pro zpoždění D jaký podíl času je kreslen interpolací (mezi známými body) a jak dlouhé jsou extrapolace
for D in [0,5,10,12,15,20,30,60]:
    tot=interp=0;ex=[];exg=[]
    for h,L in obs.items():
        if len(L)<3:continue
        t=L[0][0]+D;end=L[-1][0]
        while t<end-1:
            T=t-D+0  # render time = (simulated now t) - D ; data available up to now t
            known=[o for o in L if o[0]<=t]
            if known and T>=L[0][0]:
                tot+=1;last=known[-1][0]
                if T<=last:interp+=1
                else:
                    e=T-last;g=known[-1][1];(exg if g else ex).append(e)
            t+=1
    print(f'D={D:>2}s interpolace {100*interp/max(1,tot):5.1f} %  extrapolace p90 vzduch {q(ex,.9)} zem {q(exg,.9)}')
