// Static server with byte-range support, for the QA checks: node serve.js REPO_ROOT (port 8770)
const http=require('http'),fs=require('fs'),path=require('path'),R=process.argv[2],T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp4':'video/mp4','.vtt':'text/vtt','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
http.createServer((q,s)=>{let f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';if(!f.startsWith(R)||!fs.existsSync(f)){s.writeHead(404);return s.end()}
const n=fs.statSync(f).size,h={'Content-Type':T[path.extname(f)]||'application/octet-stream','Accept-Ranges':'bytes'},m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');
let a=0,b=n-1;if(m){a=+m[1];if(m[2])b=+m[2];h['Content-Range']=`bytes ${a}-${b}/${n}`}h['Content-Length']=b-a+1;s.writeHead(m?206:200,h);const r=fs.createReadStream(f,{start:a,end:b});r.pipe(s);s.on('close',()=>r.destroy())}).listen(8770,'127.0.0.1')
