# pečení nátěrů A330, A350, A380: b330.py klíč...
import sys;sys.path.insert(0,__file__.rsplit('/',2)[0]);import siroke_natery as N,numpy as np,os
A='a330/Models/Liveries/';L={
'333-cisty':A+'A333RR/White.png','333-TSC':A+'A333RR/TSC.png','333-ACA':A+'A333RR/ACA.png','333-THY':A+'A333RR/THY.png','333-DLH':'liv/A330/Liveries/A333RR/DLH-2018.png','333-SWR':'liv/A330/Liveries/A333RR/SWR.png','333-KAL':A+'A333PW/KAL.png','333-DAL':A+'A333PW/DAL.png','333-AAR':A+'A333PW/AAR.png','333-CES':A+'A333RR/CES.png','333-QTR':A+'A333GE/QTR.png','333-CAL':A+'A333GE/CAL.png','333-SAS':A+'A333RR/SAS.png','333-ETD':A+'A333RR/ETD.png','333-CCA':A+'A333RR/CCA.png',
'332-cisty':A+'A332RR/White.png','332-TSC':A+'A332RR/TSC.png','332-CHH':A+'A332RR/CHH.png','332-KAL':A+'A332PW/KAL.png','332-CES':A+'A332RR/CES.png','332-DAL':A+'A332PW/DAL.png','332-QTR':A+'A332GE/QTR.png','332-MSR':A+'A332RR/MSR.png',
'359-QTR':'liv/A350/QTR.png','359-CAL':'liv/A350/CAL.png','359-DAL':'liv/A350/DAL.png','359-FIN':'liv/A350/FIN.png','359-AFR':'liv/A350/AFR.png','359-THY':'liv/A350/THY.png','359-cisty':'a350/Models/Liveries/FWW-YB.png','359-SIA':'liv/A350/SIA.png',
'388-cisty':'a380/Models/Liveries/blank.png','388-UAE':'a380/Models/Liveries/A6-EDA.png','388-ETD':'a380/Models/Liveries/ETD.png','388-DLH':'a380/Models/Liveries/D-AIMB.png','388-SIA':'a380/Models/Liveries/9V-SKA.png'}
L.update({'35K-'+a:'liv/A350/'+a+'.png' for a in('QTR','CAL','DAL','FIN','AFR','THY')})
if __name__=='__main__':
    for k,f in L.items():
        if len(sys.argv)>1 and not any(k.startswith(a) or k.endswith(a) for a in sys.argv[1:]):continue
        if not os.path.exists('/tmp/wb/'+f):print('není',f);continue
        o=N.pec(k[:3],{'*':f});np.save(f'/tmp/wb/o/{k}.npy',o.astype(np.uint8));N._t.clear();print(k,end=' ',flush=True)
