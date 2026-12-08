# makefun-soccer-game

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/kjp0410/makefun-soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/kjp0410/makefun-soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Pocket Pitch Cup is an original top-down 7v7 browser soccer game: Crimson Comets vs Azure Waves in a 3-minute cup final on a fully marked pitch with animated crowd stands. Move with WASD or the arrow keys, sprint on Shift with a draining stamina meter, play ground passes that lead your teammates with J, and hold K to charge rising shots. Teammates make off-ball runs into space, opponents press the carrier, the goalkeeper tracks the ball line, dives at close shots and parries what he can, and goals trigger a banner, confetti and a bouncing crowd before kickoff resets. Kick-ins, corners and goal kicks keep the match flowing to the full-time result screen. Plain hand-written JavaScript modules, one job each, with WebAudio bleeps generated in code — no libraries, no build step, no network requests.

## Run it

```sh
node -e "const http=require('http'),fs=require('fs'),path=require('path');const root=path.join(process.cwd(),'game');const types={'.html':'text/html','.js':'text/javascript'};http.createServer((req,res)=>{let p=decodeURIComponent(new URL(req.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);if(!f.startsWith(root)){res.writeHead(403).end();return;}fs.readFile(f,(e,d)=>{if(e){res.writeHead(404).end();return;}res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});res.end(d);});}).listen(8080,()=>console.log('http://localhost:8080'))"
# then open http://localhost:8080 in desktop Chrome and press Enter to kick off
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=4s3d9qw1&utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
