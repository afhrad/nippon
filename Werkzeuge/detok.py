import sys
T="DATEQULDALDXLDYSTASTXSTYTAXTAYTXATYATXSTSXPLAPHAPLPPHPADCSBCINCDECINXDEXINYDEYANDORAEORCMPCPXCPYBITBCCBCSBEQBNEBMIBPLBVCBVSJMPJSRASLLSRROLRORCLCCLDCLICLVSECSEDSEINOPRTSRTIBRKORG???RUNLOALOCCUTIFZIFNENDELS"
TOK={0x80+i:T[i*3:i*3+3] for i in range(len(T)//3)}
def detok(data):
    out=[]
    for line in data[2:].split(b'\r'):
        lab=b'';i=0
        while i<len(line) and line[i]<0x80: i+=1
        lab=line[:i].decode('latin1')
        if i<len(line):
            op=TOK.get(line[i],f'<{line[i]:02X}>'); rest=line[i+1:].decode('latin1')
            out.append(f'{lab:<16}{op} {rest}'.rstrip())
        else:
            out.append(lab if lab.startswith(';') else lab)
    return '\n'.join(out)
if __name__=='__main__':
    print(detok(open(sys.argv[1],'rb').read()))
