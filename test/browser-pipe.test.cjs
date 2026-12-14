'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const fs=require('node:fs');const os=require('node:os');const path=require('node:path');
const {ChromeBrowser}=require('../src/browser.cjs');
// A stand-in "Chrome" that speaks the DevTools pipe protocol on fd 3/4, so the
// transport is exercised on every Node version without a real browser.
const fake=`
const fs=require('node:fs');
const args=process.argv.slice(2);
const out=fs.createWriteStream(null,{fd:4});
const reply=m=>out.write(JSON.stringify(m)+'\\0');
let buf='';
fs.createReadStream(null,{fd:3,encoding:'utf8'}).on('data',c=>{
  buf+=c;
  for(let i=buf.indexOf('\\0');i>=0;i=buf.indexOf('\\0')){
    const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);
    if(m.method==='Target.getTargets')reply({id:m.id,result:{targetInfos:[{targetId:'T1',type:'page',url:'about:blank'}]}});
    else if(m.method==='Target.attachToTarget')reply({id:m.id,result:{sessionId:m.params.flatten?'S1':null}});
    else if(m.sessionId!=='S1')reply({id:m.id,error:{message:'page command without session'}});
    else if(m.method==='Runtime.evaluate')reply({id:m.id,sessionId:'S1',result:{result:{value:{args,echo:m.params.expression}}}});
    else reply({id:m.id,sessionId:'S1',result:{}});
  }
}).on('end',()=>process.exit(0));
`;
test('DevTools runs over a pipe: no TCP debugging port and no wildcard remote origins',{skip:process.platform==='win32',timeout:15000},async(t)=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gbridge-fake-chrome-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const exe=path.join(dir,'chrome');
 fs.writeFileSync(exe,'#!'+process.execPath+'\n'+fake,{mode:0o755});
 const old=process.env.GUEST_BRIDGE_CHROME;process.env.GUEST_BRIDGE_CHROME=exe;
 const browser=new ChromeBrowser({timeoutMs:5000});
 try{
  await browser.start();
  const value=await browser.evaluate('1+1');
  assert.equal(value.echo,'1+1');
  assert.ok(value.args.includes('--remote-debugging-pipe'));
  assert.ok(!value.args.some(a=>a.startsWith('--remote-debugging-port')));
  assert.ok(!value.args.some(a=>a.startsWith('--remote-allow-origins')));
 }finally{
  await browser.close();
  if(old===undefined)delete process.env.GUEST_BRIDGE_CHROME;else process.env.GUEST_BRIDGE_CHROME=old;
 }
 await assert.rejects(browser.cmd('Page.enable'),/not open/);
});
