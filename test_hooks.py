from pathlib import Path
import runpy

root = Path(__file__).parent
plugin = runpy.run_path(str(root / '__init__.py'))
begin, verify = plugin['begin'], plugin['verify']
text = (root/'desktop/plugin.js').read_text(encoding='utf8').split('const note = `')[1].split('`')[0]
def check(sid, **kw):
    return verify(session_id=sid, changed_paths=['file.py'], **kw)
assert not check('a')
begin('a', text)
assert not check('b') and check('a')['action']=='continue' and not check('a')
begin('a',text); begin('a','normal'); assert not check('a')
begin('a',text); assert not check('a',attempt=1)
begin('a',text,'parent'); assert not check('a')
begin('a',text); assert not verify(session_id='a',changed_paths=[])
print('Hooks: opt-in, isolation, reset, child exclusion and pass limit passed')
