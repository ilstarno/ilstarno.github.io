import pathlib, subprocess, tempfile, time, re, io
from pypdf import PdfReader

def run(*args, ok=True):
    p = subprocess.run(['openssl', *args], capture_output=True)
    assert (p.returncode == 0) == ok, (args, p.stderr.decode())
    return p

def fixture():
    stream = b'BT /F1 14 Tf 30 90 Td (APPROVED) Tj ET\n'
    objects = [b'<< /Type /Catalog /Pages 2 0 R /AcroForm << /Fields [6 0 R] /SigFlags 3 >> >>',
        b'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 240 120] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R /Annots [6 0 R] >>',
        b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
        b'<< /Length '+str(len(stream)).encode()+b' >>\nstream\n'+stream+b'endstream',
        b'<< /Type /Annot /Subtype /Widget /FT /Sig /T (Approval) /Rect [0 0 0 0] /P 3 0 R /V 7 0 R >>',
        b'<< /Type /Sig /Filter /Adobe.PPKLite /SubFilter /adbe.pkcs7.detached /ByteRange [0000000000 0000000000 0000000000 0000000000] /Contents <'+b'0'*16384+b'> >>']
    data = b'%PDF-1.7\n%\xe2\xe3\xcf\xd3\n'
    offsets = [0]
    for i, obj in enumerate(objects, 1):
        offsets.append(len(data)); data += f'{i} 0 obj\n'.encode()+obj+b'\nendobj\n'
    xref = len(data)
    data += b'xref\n0 8\n0000000000 65535 f \n'+b''.join(f'{n:010d} 00000 n \n'.encode() for n in offsets[1:])
    data += f'trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode()
    a = data.index(b'/Contents <')+len(b'/Contents '); b = a+16386
    ranges = (0,a,b,len(data)-b)
    data = data.replace(b'0000000000 0000000000 0000000000 0000000000', ' '.join(f'{n:010d}' for n in ranges).encode(),1)
    return data, ranges

def main():
    print(run('version').stdout.decode().strip())
    with tempfile.TemporaryDirectory() as directory:
        import os
        old=os.getcwd(); os.chdir(directory)
        try:
            for name in ('root','other'):
                run('req','-x509','-newkey','ec','-pkeyopt','ec_paramgen_curve:P-256','-noenc','-keyout',name+'.key','-out',name+'.pem','-days','30','-subj','/CN='+name,'-addext','basicConstraints=critical,CA:TRUE','-addext','keyUsage=critical,keyCertSign,cRLSign')
            run('req','-new','-newkey','ec','-pkeyopt','ec_paramgen_curve:P-256','-noenc','-keyout','leaf.key','-out','leaf.csr','-subj','/CN=Synthetic signer')
            pathlib.Path('leaf.ext').write_text('basicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature\nextendedKeyUsage=emailProtection\n')
            run('x509','-req','-in','leaf.csr','-CA','root.pem','-CAkey','root.key','-CAcreateserial','-out','leaf.pem','-days','1','-extfile','leaf.ext')
            data, ranges=fixture(); _,a,b,n=ranges
            pathlib.Path('content.bin').write_bytes(data[:a]+data[b:])
            run('cms','-sign','-binary','-in','content.bin','-signer','leaf.pem','-inkey','leaf.key','-outform','DER','-out','signature.der','-md','sha256')
            der=pathlib.Path('signature.der').read_bytes(); assert len(der)<=8192
            pdf=data[:a+1]+der.hex().encode().ljust(16384,b'0')+data[b-1:]
            assert len(pdf)==len(data)
            reader=PdfReader(io.BytesIO(pdf),strict=True)
            sig=reader.get_fields()['Approval']['/V'].get_object()
            assert tuple(sig['/ByteRange'])==ranges and bytes(sig['/Contents'])[:len(der)]==der
            assert reader.pages[0].extract_text().strip()=='APPROVED'
            print('PDF bytes:',len(pdf),'ByteRange:',ranges,'covered:',a+n)
            pathlib.Path('content.bin').write_bytes(pdf[:a]+pdf[b:b+n])
            verify=['cms','-verify','-binary','-inform','DER','-in','signature.der','-content','content.bin','-out','verified.bin']
            trust=['-CAfile','root.pem','-no-CApath','-no-CAstore']
            cases=[('integrity only',['-noverify'],True),('right anchor',trust,True),('wrong anchor',['-CAfile','other.pem','-no-CApath','-no-CAstore'],False),('wrong purpose',trust+['-purpose','sslserver'],False),('after leaf expiration',trust+['-attime',str(int(time.time())+2*86400)],False)]
            for label,opts,ok in cases:
                run(*verify,*opts,ok=ok); print(label, 'accepted' if ok else 'rejected')
            tampered=pdf.replace(b'APPROVED',b'REJECTED',1)
            assert PdfReader(io.BytesIO(tampered),strict=True).pages[0].extract_text().strip()=='REJECTED'
            pathlib.Path('content.bin').write_bytes(tampered[:a]+tampered[b:b+n])
            run(*verify,'-noverify',ok=False); print('changed covered text rejected')
        finally: os.chdir(old)

if __name__=='__main__': main()
