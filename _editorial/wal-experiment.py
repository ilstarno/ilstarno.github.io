import os, sqlite3, struct, subprocess, sys, tempfile
from pathlib import Path

def state(db):
    with sqlite3.connect(db) as c:
        return c.execute('SELECT id FROM events ORDER BY id').fetchall(), c.execute('PRAGMA integrity_check').fetchone()[0]

def child(db, phase):
    c=sqlite3.connect(db, isolation_level=None)
    assert c.execute('PRAGMA journal_mode=WAL').fetchone()[0]=='wal'
    c.execute('PRAGMA synchronous=FULL')
    c.execute('PRAGMA wal_autocheckpoint=0')
    c.execute('CREATE TABLE events(id INTEGER PRIMARY KEY)')
    c.execute('PRAGMA wal_checkpoint(TRUNCATE)')
    c.execute('BEGIN'); c.execute('INSERT INTO events VALUES (1)'); c.execute('COMMIT')
    c.execute('BEGIN'); c.execute('INSERT INTO events VALUES (2)')
    if phase=='committed': c.execute('COMMIT')
    os._exit(0)

if len(sys.argv)>1:
    child(sys.argv[1],sys.argv[2])
else:
    print('SQLite',sqlite3.sqlite_version)
    with tempfile.TemporaryDirectory() as td:
        for phase in ('uncommitted','committed'):
            db=Path(td)/f'{phase}.db'
            subprocess.run([sys.executable,__file__,str(db),phase],check=True)
            raw=Path(str(db)+'-wal').read_bytes(); main=db.read_bytes()
            page=struct.unpack_from('>I',raw,8)[0]; size=page+24
            frames=[struct.unpack_from('>II',raw,i) for i in range(32,len(raw)-size+1,size)]
            print(phase,'page',page,'WAL bytes',len(raw),'frames (page,commit size)',frames,'recovered',state(db))
            if phase=='committed':
                for cut in (32,32+size,len(raw)-1,len(raw)):
                    copy=Path(td)/f'cut{cut}.db'; copy.write_bytes(main); Path(str(copy)+'-wal').write_bytes(raw[:cut]); print('prefix',cut,'recovered',state(copy))
        db=Path(td)/'snapshot.db'; w=sqlite3.connect(db,isolation_level=None); r=sqlite3.connect(db,isolation_level=None)
        w.execute('PRAGMA journal_mode=WAL'); w.execute('PRAGMA wal_autocheckpoint=0'); w.execute('CREATE TABLE events(id INTEGER PRIMARY KEY)'); w.execute('PRAGMA wal_checkpoint(TRUNCATE)'); w.execute('INSERT INTO events VALUES(1)')
        r.execute('BEGIN'); print('reader before',r.execute('SELECT id FROM events').fetchall()); w.execute('INSERT INTO events VALUES(2)'); print('reader after writer commit',r.execute('SELECT id FROM events').fetchall()); print('passive checkpoint pinned',w.execute('PRAGMA wal_checkpoint(PASSIVE)').fetchone()); r.execute('COMMIT'); print('passive checkpoint released',w.execute('PRAGMA wal_checkpoint(PASSIVE)').fetchone()); print('reader fresh',r.execute('SELECT id FROM events').fetchall()); r.close(); w.close()
