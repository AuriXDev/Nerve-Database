const fs=require('node:fs');
const crypto=require('node:crypto');
const {signature,...data}=require('./catalog.json');
if(!crypto.verify(null,Buffer.from(JSON.stringify(data)),fs.readFileSync('catalog.pem'),Buffer.from(signature,'base64')))throw Error('Invalid signature');
if(data.schema!==1 || !data.mods.length)throw Error('Invalid schema');
for(const item of [...data.mods,data.android,...Object.values(data.launcher)].filter(Boolean)){
  if(!item.url.startsWith('https://github.com/AuriXDev/Nerve-Releases/releases/download/')||!/^[a-f0-9]{64}$/.test(item.sha256))throw Error('Invalid release');
}
console.log('Verified revision',data.revision);

const envelope=require('./mobile.json');
const payload=Buffer.from(envelope.payload,'base64');
if(!crypto.verify('sha256',payload,fs.readFileSync('mobile.pem'),Buffer.from(envelope.signature,'base64')))throw Error('Invalid mobile signature');
const mobile=JSON.parse(payload);
if(mobile.revision!==data.revision||JSON.stringify(mobile.pole)!==JSON.stringify(data.pole||{}))throw Error('Mobile feed mismatch');
