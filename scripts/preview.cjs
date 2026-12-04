const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const base = path.resolve(__dirname, '../_site');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png'};
http.createServer((req,res) => {
    let file;
    try { file = path.resolve(base, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname)); }
    catch { res.writeHead(400).end(); return; }
    if (file !== base && !file.startsWith(base + path.sep)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
        if (!new URL(req.url, 'http://localhost').pathname.endsWith('/')) { res.writeHead(301,{Location:new URL(req.url,'http://localhost').pathname+'/'}).end(); return; }
        file = path.join(file,'index.html');
    }
    fs.readFile(file,(err,data) => { if(err){res.writeHead(404).end('Not found');return;} res.writeHead(200,{'Content-Type':types[path.extname(file)] || 'application/octet-stream'}).end(data); });
}).listen(Number(process.env.PORT || 8086), '127.0.0.1', () => console.log('Built site: http://127.0.0.1:'+(process.env.PORT || 8086)));
