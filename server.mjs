import http from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {existsSync,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(new URL('./dist/',import.meta.url)));
const dataDir=fileURLToPath(new URL('./data/',import.meta.url));
const dbFile=resolve(dataDir,'demo-data.json');
const port=Number(process.env.PORT||8080),host=process.env.HOST||'127.0.0.1';
const allowed=new Set(['projects','inventory','leads','customers','bookings','installments','payments','accounts','invoices','enquiries','commissions','marketing','construction','documents','team']);
const seed={
 projects:[],inventory:[],leads:[],customers:[],bookings:[],installments:[],payments:[],accounts:[],invoices:[],enquiries:[],commissions:[],marketing:[],construction:[],documents:[],team:[]
};
await mkdir(dataDir,{recursive:true});
if(!existsSync(dbFile))await writeFile(dbFile,JSON.stringify(seed,null,2));
let db=JSON.parse(await readFile(dbFile,'utf8'));
async function persist(){await writeFile(dbFile,JSON.stringify(db,null,2))}
function send(res,status,obj,type='application/json'){res.writeHead(status,{'Content-Type':type,'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'});res.end(type==='application/json'?JSON.stringify(obj):obj)}
async function body(req){let s='';for await(const c of req)s+=c;if(s.length>2e6)throw Error('Payload too large');return s?JSON.parse(s):{}}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.glb':'model/gltf-binary','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'};
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,PUT,POST,DELETE,OPTIONS','Access-Control-Allow-Headers':'Content-Type'});return res.end()}
  if(url.pathname==='/api/health')return send(res,200,{ok:true,app:'VISTA Estate Demo API',mode:'local-demo'});
  if(url.pathname==='/api/data'&&req.method==='GET')return send(res,200,db);
  const m=url.pathname.match(/^\/api\/data\/([a-z]+)$/);
  if(m&&allowed.has(m[1])){
   const key=m[1];
   if(req.method==='GET')return send(res,200,db[key]||[]);
   if(req.method==='PUT'){
    const val=await body(req);if(!Array.isArray(val))return send(res,400,{error:'Expected an array of records'});
    db[key]=val;await persist();return send(res,200,{ok:true,count:val.length,collection:key});
   }
   if(req.method==='POST'){
    const val=await body(req);if(!val.id)val.id=key.slice(0,3).toUpperCase()+'-'+Date.now().toString().slice(-6);
    db[key]=[val,...(db[key]||[])];
    if(key==='enquiries'){
     const lead={id:'WEB-'+Date.now().toString().slice(-6),name:val.name||'Website enquiry',phone:val.phone||'',source:'Website',interest:val.interest||'General enquiry',stage:'New',assigned:'Unassigned',message:val.message||''};
     db.leads=[lead,...(db.leads||[])];
    }
    await persist();return send(res,201,val);
   }
  }
  let path=decodeURIComponent(url.pathname);if(path==='/')path='/index.html';
  const file=resolve(root,'.'+path);
  if(file!==root&&!file.startsWith(root+sep))return send(res,403,'Forbidden','text/plain');
  let target=file;if(statSync(target).isDirectory())target=resolve(target,'index.html');
  const content=await readFile(target);return send(res,200,content,types[extname(target)]||'application/octet-stream');
 }catch(e){send(res, e.code==='ENOENT'?404:400,{error:e.message||'Request failed'})}
}).listen(port,host,()=>console.log(`VISTA Estate demo running at http://${host}:${port}`));
