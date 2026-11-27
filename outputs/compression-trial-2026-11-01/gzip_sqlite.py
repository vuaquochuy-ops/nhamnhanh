"""Read-only local gzip SQLite VFS; never connects to a server."""
import collections
import gzip
import os
import apsw
import indexed_gzip


class GzipFile:
    def __init__(self, path, capacity=32):
        self.stream = indexed_gzip.IndexedGzipFile(path, spacing=1024*1024)
        self.stream.build_full_index()
        self.stream.seek(0, 2)
        self.size = self.stream.tell()
        self.cache = collections.OrderedDict()
        self.capacity = capacity

    def xRead(self, amount, offset):
        block_size = 4*1024*1024
        chunks = []
        while amount:
            start = offset // block_size * block_size
            if start not in self.cache:
                self.stream.seek(start)
                self.cache[start] = self.stream.read(block_size)
                # Bound RAM on the user's Mac. This may make random integrity
                # checks slower, but avoids swapping a whole database to disk.
                while len(self.cache) > self.capacity:
                    self.cache.popitem(last=False)
            self.cache.move_to_end(start)
            part = self.cache[start][offset-start:offset-start+amount]
            if not part:
                chunks.append(bytes(amount))
                break
            chunks.append(part)
            amount -= len(part)
            offset += len(part)
        return b''.join(chunks)

    def xFileSize(self): return self.size
    def xClose(self): self.stream.close()
    def xLock(self, level): pass
    def xUnlock(self, level): pass
    def xCheckReservedLock(self): return False
    def xFileControl(self, op, ptr): return False
    def xSectorSize(self): return 4096
    def xDeviceCharacteristics(self): return apsw.SQLITE_IOCAP_IMMUTABLE
    def xWrite(self, data, offset): raise apsw.ReadOnlyError('immutable trial source')
    def xTruncate(self, size): raise apsw.ReadOnlyError('immutable trial source')
    def xSync(self, flags): pass


class GzipVFS(apsw.VFS):
    def __init__(self, path, name='trial-gzip', capacity=32):
        super().__init__(name, '')
        self.path = os.path.realpath(path)
        self.capacity = capacity

    def xOpen(self, name, flags):
        if not flags[0] & apsw.SQLITE_OPEN_MAIN_DB:
            raise apsw.CantOpenError('only main database allowed')
        flags[1] = apsw.SQLITE_OPEN_READONLY
        self.handle = GzipFile(self.path, self.capacity)
        return self.handle


def open_gzip(path, capacity=32):
    vfs = GzipVFS(path, capacity=capacity)
    db = apsw.Connection('file:'+str(path)+'?immutable=1',
                         flags=apsw.SQLITE_OPEN_READONLY|apsw.SQLITE_OPEN_URI,
                         vfs='trial-gzip')
    db.execute('PRAGMA query_only=ON; PRAGMA cache_size=-16384; PRAGMA temp_store=MEMORY')
    return vfs, db
