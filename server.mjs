import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.dirname(fileURLToPath(import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'};
http.createServer(async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('X-Content-Type-Options','nosniff');
  try{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return;}
    let target=path.resolve(root,'.'+pathname);
    if(!target.startsWith(root+path.sep)&&target!==root){res.writeHead(403).end();return;}
    if(pathname==='/access_atlas'||pathname==='/') target=path.join(root,'index.html');
    if(!(await stat(target)).isFile()) throw Error();
    res.setHeader('Content-Type',types[path.extname(target)]||'application/octet-stream');
    res.writeHead(200).end(req.method==='HEAD'?undefined:await readFile(target));
  }catch{res.writeHead(404).end('Not found');}
}).listen(process.env.PORT||8080,'127.0.0.1',()=>console.log('Access Atlas: http://127.0.0.1:'+(process.env.PORT||8080)));
