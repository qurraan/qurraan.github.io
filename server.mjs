import http from 'node:http'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const mime={ico:'image/x-icon',xml:'application/xml; charset=utf-8',html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',mp3:'audio/mpeg',png:'image/png',svg:'image/svg+xml',txt:'text/plain'}
http.createServer((req,res)=>{
 const route=req.url.split('?')[0].slice(1)
 const path=/^(ar|fr|ur|id|tr|es|bn|ms|ru|it|zh|nl)\/?$/.test(route)?'index.html':route||'index.html'
 const entry=/^(ar|fr|ur|id|tr|es|bn|ms|ru|it|zh|nl)\/?$/.test(route)?route.slice(0,2)+'/index.html':path
 if(!/^(sitemap\.xml|audio\/\d{3}\.mp3|[\w-]+\.(html|css|js|svg|png|txt|ico))$/.test(path)||!fs.existsSync(entry)){
  res.writeHead(404);return res.end()
 }
 const size=fs.statSync(entry).size
 let start=0,end=size-1
 const range=req.headers.range
 res.setHeader('Content-Type',mime[path.split('.').pop()])
 res.setHeader('Accept-Ranges','bytes')
 if(range){
  const match=/^bytes=(\d*)-(\d*)$/.exec(range)
  if(match){
   start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))
   if(match[1]&&match[2])end=Math.min(end,Number(match[2]))
  }
  if(!match||start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
  res.statusCode=206
  res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)
 }
 res.setHeader('Content-Length',end-start+1)
 if(req.method==='HEAD')return res.end()
 const file=fs.createReadStream(entry,{start,end})
 res.on('close',()=>file.destroy())
 file.pipe(res)
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
