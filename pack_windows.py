"""Build the Windows release locally with pinned MCP packages, without user data."""
from pathlib import Path
import subprocess
import zipfile

from rag.config import FILES, MODEL_DIR
from rag.model import valid

root = Path(__file__).resolve().parent
output = root / 'dist' / 'JinYi-Travel.zip'
output.parent.mkdir(exist_ok=True)
files = ['README.md','test_rag.py','test_portal.py','test_travel.py','test_services.py','.env.example','requirements.txt','start_services.bat',
         'main.py','heritage_api.py','local_mcp.py','parent_guard.cjs','mcp_config.json',
         'mcp_tools.py','rag_store.py','platform_services.py','regional_data.py','itinerary.py',
         'data/build_rag_db.py','data/heritage.jsonl','package.json','package-lock.json']
for name, digest in FILES.items():
    path = MODEL_DIR / Path(name).name
    if not valid(path, digest):
        raise RuntimeError("Run python -m rag.model before packaging")
    files.append(path.relative_to(root).as_posix())
files.extend(path.relative_to(root).as_posix() for path in (root / "rag").glob("*.py"))
files.append("rag/BGE-LICENSE")
node = Path(subprocess.check_output(['node','-p','process.execPath'],text=True).strip())
license_path = output.parent / 'NODE-LICENSE'
with zipfile.ZipFile(output,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=3) as z:
    for name in files:
        z.write(root/name,name)
    for folder in ('static','frontendNew','node_modules','data/supplement'):
        for p in (root/folder).rglob('*'):
            if p.is_file() and p.suffix not in ('.log','.db','.sqlite3') and p.name!='.env':
                z.write(p,p.relative_to(root))
    if license_path.exists():
        z.write(node,'runtime/node.exe')
        z.write(license_path,'runtime/LICENSE')
with zipfile.ZipFile(output) as z:
    assert not z.testzip()
    assert 'node_modules/12306-mcp/build/index.js' in z.namelist()
    assert 'node_modules/@modelcontextprotocol/server-sequential-thinking/package.json' in z.namelist()
    print(output,len(z.namelist()),output.stat().st_size,'Node included:', 'runtime/node.exe' in z.namelist())

