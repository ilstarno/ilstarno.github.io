import os
import sqlite3
import subprocess
import sys
import tempfile
from pathlib import Path


def connect(path):
    db = sqlite3.connect(path, isolation_level=None)
    db.execute('PRAGMA synchronous=FULL')
    return db


def init(root):
    with connect(root / 'local.db') as db:
        db.execute('CREATE TABLE job (id TEXT PRIMARY KEY, state TEXT, epoch INTEGER)')
        db.execute("INSERT INTO job VALUES ('P42', 'intent', 1)")
    with connect(root / 'remote.db') as db:
        db.execute('CREATE TABLE effects (key TEXT PRIMARY KEY, payload TEXT NOT NULL)')


def effect(root, key, payload='document-A'):
    with connect(root / 'remote.db') as db:
        db.execute('BEGIN IMMEDIATE')
        row = db.execute('SELECT payload FROM effects WHERE key=?', (key,)).fetchone()
        if row is None:
            db.execute('INSERT INTO effects VALUES (?,?)', (key, payload))
            return 'created'
        if row[0] != payload:
            raise ValueError('conflicting payload')
        return 'existing'


def snapshot(root):
    with connect(root / 'local.db') as db:
        return db.execute('SELECT state, epoch FROM job').fetchone()


def count(root):
    with connect(root / 'remote.db') as db:
        return db.execute('SELECT count(*) FROM effects').fetchone()[0]


def complete(root, epoch):
    with connect(root / 'local.db') as db:
        return db.execute("UPDATE job SET state='completed' WHERE id='P42' AND epoch=? AND state='intent'", (epoch,)).rowcount


def scenario(crash_point, retry_key):
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        init(root)
        worker = subprocess.run([sys.executable, __file__, 'worker', tmp, crash_point])
        assert worker.returncode == 73
        before = snapshot(root)
        n = count(root)
        with connect(root / 'local.db') as db:
            assert db.execute("UPDATE job SET epoch=2 WHERE id='P42' AND epoch=1 AND state='intent'").rowcount == 1
        response = effect(root, retry_key)
        stale = complete(root, 1)
        current = complete(root, 2)
        after = count(root)
        try:
            effect(root, retry_key, 'document-B')
            raise AssertionError('conflict accepted')
        except ValueError:
            pass
        assert count(root) == after
        assert before == ('intent', 1) and stale == 0 and current == 1
        assert snapshot(root) == ('completed', 2)
        assert n == (crash_point == 'after')
        assert after == (2 if crash_point == 'after' and retry_key != 'P42' else 1)
        print(crash_point, retry_key, before, n, response, after, stale, current)


if __name__ == '__main__':
    if len(sys.argv) > 1:
        root = Path(sys.argv[2])
        if sys.argv[3] == 'after':
            effect(root, 'P42')
        os._exit(73)
    print('SQLite', sqlite3.sqlite_version)
    print('exit retry-key local-before remote-before response remote-after stale-writes current-writes')
    for point in ('before', 'after'):
        for key in ('P42', 'P42-retry'):
            scenario(point, key)
