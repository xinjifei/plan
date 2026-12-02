import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join,normalize} from 'node:path';

const root=join(process.cwd(),'main');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.ttf':'font/ttf'};
createServer(async (req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(pathname==='/api/progress'){
    res.writeHead(200,{'content-type':'application/json; charset=utf-8'});
    res.end('{}');return;
  }
  const relative=pathname==='/'?'index-v2.html':pathname.slice(1);
  const file=normalize(join(root,relative));
  if(!file.startsWith(root)){res.writeHead(403);res.end();return}
  try {
    const body=await readFile(file);
    res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});
    res.end(body);
  } catch {res.writeHead(404);res.end('Not found')}
}).listen(8765,'127.0.0.1',()=>console.log('http://127.0.0.1:8765/'));
