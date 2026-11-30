import { mkdir, cp, readFile, writeFile } from 'node:fs/promises';

const code = process.env.GOATCOUNTER_CODE?.trim() || '';
if (code && !/^[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/.test(code)) throw Error('GOATCOUNTER_CODE must be the site code only.');
await mkdir('_site', {recursive:true});
for (const file of ['index.html','eleven-layers-black.svg','assets','gallery','idea-studio','developer']) {
  await cp(file,'_site/'+file,{recursive:true});
}
await writeFile('_site/developer/config.json',JSON.stringify({
  instagramConnected: process.env.INSTAGRAM_CONNECTED === 'true',
  analytics: code ? 'https://'+code+'.goatcounter.com' : null
}));
if (code) {
  for (const file of ['_site/index.html','_site/idea-studio/index.html']) {
    let html=await readFile(file,'utf8');
    html=html.replace(/class="contact-tile (wa|ig|mail|phone)"/g,(tag,key)=>{
      const channel={wa:'WhatsApp',ig:'Instagram',mail:'Email',phone:'Phone'}[key];
      return tag+' data-goatcounter-click="contact-'+channel.toLowerCase()+'" data-goatcounter-title="'+channel+' contact tap"';
    });
    await writeFile(file,html.replace('</head>','<script async data-goatcounter="https://'+code+'.goatcounter.com/count" src="https://gc.zgo.at/count.js"></script></head>'));
  }
}
