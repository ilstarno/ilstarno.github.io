import tempfile, subprocess, pathlib

with tempfile.TemporaryDirectory() as d:
    p = pathlib.Path(d)
    def run(*a):
        return subprocess.run(['openssl', *a], cwd=d, stdout=subprocess.DEVNULL,
                              stderr=subprocess.DEVNULL).returncode

    assert run('req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-subj',
               '/CN=Editorial test only', '-days', '1', '-keyout', 'key.pem',
               '-out', 'cert.pem') == 0
    base = b'An artificial message for detached CMS verification.\n'
    (p / 'content').write_bytes(base)
    assert run('cms', '-sign', '-binary', '-in', 'content', '-signer',
               'cert.pem', '-inkey', 'key.pem', '-outform', 'DER',
               '-out', 'sig.der', '-md', 'sha256') == 0
    for label, data, trust in [
        ('original, integrity only', base, False),
        ('modified content, integrity only', base.replace(b'artificial', b'illustrative'), False),
        ('appended content, integrity only', base + b'Additional text\n', False),
        ('original, explicitly trusted test cert', base, True),
    ]:
        (p / 'candidate').write_bytes(data)
        args = ['cms', '-verify', '-binary', '-inform', 'DER', '-in', 'sig.der',
                '-content', 'candidate', '-out', 'verified']
        args += ['-CAfile', 'cert.pem', '-purpose', 'any'] if trust else ['-noverify']
        print(label, run(*args) == 0)
