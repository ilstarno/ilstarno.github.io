import ctypes
import mmap
import os
import platform
import re
import resource
import tempfile
import time

PAGE = os.sysconf('SC_PAGE_SIZE')
SIZE = 64 * 1024 * 1024
PAGES = SIZE // PAGE
LIBC = ctypes.CDLL(None, use_errno=True)
LIBC.mincore.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_void_p]
LIBC.mincore.restype = ctypes.c_int
HEADER = re.compile(r'^([0-9a-f]+)-([0-9a-f]+) ')
FIELDS = ('Size', 'Rss', 'Pss', 'Private_Dirty')


def address(mapping):
    return ctypes.addressof(ctypes.c_char.from_buffer(mapping))


def snapshot(mapping):
    base = address(mapping)
    vector = (ctypes.c_ubyte * PAGES)()
    if LIBC.mincore(base, SIZE, vector):
        raise OSError(ctypes.get_errno(), 'mincore')
    values = {}
    active = False
    with open('/proc/self/smaps') as stream:
        for line in stream:
            match = HEADER.match(line)
            if match:
                if active:
                    break
                active = int(match[1], 16) <= base < int(match[2], 16)
            elif active and ':' in line:
                key, value = line.split(':', 1)
                if key in FIELDS:
                    values[key] = int(value.split()[0])
    assert values['Size'] == SIZE // 1024, values
    return tuple(values[key] for key in FIELDS) + (sum(v & 1 for v in vector),)


def report(label, mapping):
    print(label, *snapshot(mapping), sep=' | ')


def scan(label, mapping):
    before = resource.getrusage(resource.RUSAGE_SELF)
    start = time.perf_counter_ns()
    checksum = sum(mapping[i] for i in range(0, SIZE, PAGE))
    elapsed = time.perf_counter_ns() - start
    after = resource.getrusage(resource.RUSAGE_SELF)
    assert checksum == 7 * PAGES
    print(f'{label}: checksum={checksum}, minor={after.ru_minflt-before.ru_minflt}, major={after.ru_majflt-before.ru_majflt}, ns={elapsed}')


print(platform.system(), platform.release(), platform.machine(), platform.python_version(), 'page', PAGE)
print('label | Size KiB | RSS KiB | PSS KiB | Private_Dirty KiB | mincore pages')
with mmap.mmap(-1, SIZE, flags=mmap.MAP_PRIVATE | mmap.MAP_ANONYMOUS) as a:
    a.madvise(mmap.MADV_NOHUGEPAGE)
    report('anonymous untouched', a)
    for i in range(0, 1024 * PAGE, PAGE):
        a[i] = 1
    report('anonymous 1024 writes', a)
    a.madvise(mmap.MADV_DONTNEED)
    report('anonymous discarded', a)
    assert a[0] == 0

with tempfile.TemporaryFile() as f:
    for _ in range(SIZE // (1024 * 1024)):
        f.write(b'\x07' * (1024 * 1024))
    f.flush()
    os.fsync(f.fileno())
    with mmap.mmap(f.fileno(), SIZE, access=mmap.ACCESS_COPY) as a, mmap.mmap(f.fileno(), SIZE, access=mmap.ACCESS_COPY) as b:
        a.madvise(mmap.MADV_NOHUGEPAGE)
        b.madvise(mmap.MADV_NOHUGEPAGE)
        report('file A untouched', a)
        scan('A first scan', a)
        report('file A scanned', a)
        scan('A repeat scan', a)
        scan('B first scan', b)
        report('file A both scanned', a)
        report('file B both scanned', b)
        for i in range(0, 1024 * PAGE, PAGE):
            b[i] = 9
        report('file A after B writes', a)
        report('file B after B writes', b)
        assert a[0] == 7 and b[0] == 9
        f.seek(0)
        assert f.read(1) == b'\x07'
print('All assertions passed.')
