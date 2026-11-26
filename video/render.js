const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 await p.goto('file://'+__dirname+'/video.html');await p.evaluate(()=>document.fonts.ready);
 const fps=30,D=25;require('fs').mkdirSync(__dirname+'/frames',{recursive:true});
 for(let f=0;f<fps*D;f++){await p.evaluate(t=>render(t),f/fps);
  await p.screenshot({path:`${__dirname}/frames/${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});}
 await b.close();
})();
