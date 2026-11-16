import sys, os
SPT=[21]*17+[19]*7+[18]*6+[17]*5
def off(t,s): return (sum(SPT[:t-1])+s)*256
TYPES={0:'DEL',1:'SEQ',2:'PRG',3:'USR',4:'REL'}
def petname(b): return ''.join(chr(c) if 32<=c<127 else ('_' if c!=0xa0 else '') for c in b).rstrip()
def read_chain(d,t,s,limit=800):
    out=bytearray(); n=0
    while t and n<limit:
        o=off(t,s); nt,ns=d[o],d[o+1]
        if nt==0: out+=d[o+2:o+ns+1]
        else: out+=d[o+2:o+256]
        t,s=nt,ns; n+=1
    return bytes(out)
def directory(d):
    bam=off(18,0); name=petname(d[bam+0x90:bam+0xa0]); did=petname(d[bam+0xa2:bam+0xa7])
    free=sum(d[bam+4+4*(t-1)] for t in range(1,36) if t!=18)
    files=[]; t,s=18,1; seen=set()
    while t and (t,s) not in seen:
        seen.add((t,s)); o=off(t,s)
        for i in range(8):
            e=d[o+i*32:o+i*32+32]
            ft=e[2]
            if ft==0: continue
            files.append(dict(type=TYPES.get(ft&7,'?'),closed=bool(ft&0x80),t=e[3],s=e[4],name=petname(e[5:21]),blocks=e[30]|e[31]<<8))
        t,s=d[o],d[o+1]
    return name,did,free,files
if __name__=='__main__':
    d=open(sys.argv[1],'rb').read()
    name,did,free,files=directory(d)
    print(f'0 "{name}" {did}')
    for f in files:
        extra=''
        if f['type']=='PRG' and f['t']:
            data=read_chain(d,f['t'],f['s'])
            if len(data)>=2: extra=f' load=${data[0]|data[1]<<8:04X} len={len(data)-2}'
        print(f"{f['blocks']:<4} {f['name']!r:20} {f['type']}{'' if f['closed'] else '*'}{extra}")
    print(free,'blocks free')
    if len(sys.argv)>2:
        out=sys.argv[2]; os.makedirs(out,exist_ok=True)
        for f in files:
            if not f['t']: continue
            fn=f['name'].replace('/','_') or 'noname'
            open(os.path.join(out,fn+'.'+f['type'].lower()),'wb').write(read_chain(d,f['t'],f['s']))
