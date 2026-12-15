#!/usr/bin/env node
'use strict';
const readline=require('node:readline');
const { handle,handlePersonal }=require('./protocol.cjs');
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
const personal=process.env.GUEST_BRIDGE_PERSONAL==='1';
require('./auto-add.cjs').startPeriodicDiscovery();
rl.on('line',async line=>{
  let r;try{r=JSON.parse(line)}catch{process.stdout.write(JSON.stringify({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}})+'\n');return}
  try{
    const reply=personal?await handlePersonal(r):await handle(r);
    if(reply)process.stdout.write(JSON.stringify(reply)+'\n');
  }
  catch(e){process.stderr.write('Bridge handler error: '+e.message+'\n')}
});
