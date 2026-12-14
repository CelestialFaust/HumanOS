// All the scenery, sprites and lettering are drawn on integer pixel grids.
const Art = (() => {
  const ink = '#201c44', ivory = '#fff1d2', gold = '#ffbd55';
  function rng(seed) {
    return n => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor(seed / 4294967296 * n);
    };
  }
  function pen(canvas, w, h) {
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width=w; canvas.height=h;
    }
    const ctx=canvas.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    ctx.clearRect(0,0,w,h);
    function box(x,y,width,height,color) {
      ctx.fillStyle=color;
      ctx.fillRect(Math.round(x),Math.round(y),Math.round(width),Math.round(height));
    }
    function line(x,y,xx,yy,c,t=1) {
      const steps=Math.max(1,Math.ceil(Math.abs(xx-x)),Math.ceil(Math.abs(yy-y)));
      for(let i=0;i<=steps;i++) box(x+(xx-x)*i/steps,y+(yy-y)*i/steps,t,t,c);
    }
    function oval(x,y,rx,ry,c) {
      for(let j=-ry;j<=ry;j++){
        const len=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)));
        box(x-len,y+j,2*len+1,1,c);
      }
    }
    function grad(top,bottom,colors) {
      const g=ctx.createLinearGradient(0,top,0,bottom);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      box(0,top,w,bottom-top,g);
    }
    function star(x,y,c,r=2) {
      box(x-r,y,2*r+1,1,c); box(x,y-r,1,2*r+1,c);
      if(r>2) box(x-1,y-1,3,3,c);
    }
    return {ctx,box,line,oval,grad,star,w,h};
  }
  function cloud(p,x,y,s,colors,random) {
    const {box,oval}=p;
    const dots=[];
    for(let j=0;j<11;j++){
      let dx=(j-5)*s/3;
      let r=Math.max(1,Math.floor(s*(0.25+random(45)/100)*(1-Math.abs(j-5)/9)));
      dots.push([Math.round(dx),r]);
    }
    colors.forEach((c,i)=>{
      for(const [d,r] of dots) oval(x+d,y+i*2,r+Math.floor(s/6),r,c);
      box(x-s*2,y+i*2,s*4,Math.ceil(s/2),c);
    });
    for(let j=0;j<8;j++) box(x-2*s+random(4*s),y+random(s)+1,random(s)+1,1,colors[random(colors.length)]);
  }
  function buildings(p,y,min,max,colors,lit,seed) {
    const {box,w}=p, random=rng(seed);
    for(let x=-10;x<w;){
      let width=6+random(Math.round(max/2)), height=min+random(max-min);
      let roof=y-height, color=colors[random(colors.length)];
      box(x,roof,width,height,color);
      if(random(2)) box(x+2,roof-3,Math.max(2,width/3),3,color);
      if(random(4)===0) box(x+3,roof-8,1,9,color);
      if(width>12) box(x+width-3,roof,3,height,'#271d5230');
      let dx=2+random(3), dy=3+random(3);
      for(let i=x+2;i<x+width-2;i+=dx)
        for(let j=roof+3;j<y-1;j+=dy)
          if(!random(3)) box(i,j,dx-1,1+random(2),lit[random(lit.length)]);
      x+=width-1;
    }
  }
  function tower(p,x,y,height,color,light) {
    const {box,line}=p;
    line(x,y-height,x-10,y,color,2); line(x,y-height,x+10,y,color,2);
    for(let i=1;i<=8;i++){
      const h=y-height+i*height/8;
      line(x-i,h,x+i,h,color);
      line(x-i,h,x+i+1,h+height/8,color);
      line(x+i,h,x-i-1,h+height/8,color);
    }
    box(x-6,y-height+15,13,4,color); box(x-3,y-height+4,7,4,color);
    box(x,y-height-16,1,18,color); box(x,y-height-16,1,2,light);
  }
  function wires(p,x1,y1,x2,y2,sag,c) {
    for(let i=x1;i<=x2;i++){
      const v=(i-x1)/(x2-x1);
      p.box(i,y1+(y2-y1)*v+4*sag*v*(1-v),1,1,c);
    }
  }
  function skyline(canvas,night=false) {
    const el=canvas.parentElement;
    const h=Math.max(260,Math.round(el.clientHeight/Math.max(2,Math.round(el.clientHeight/330))));
    const w=Math.max(180,Math.round(h*el.clientWidth/el.clientHeight));
    const p=pen(canvas,w,h), {box,line,oval,grad,star}=p, random=rng(777);
    const horizon=Math.round(h*.64), sx=Math.floor(w*.795), sy=Math.floor(h*.397);
    grad(0,horizon,night?['#191841','#393475','#5654ac','#997cd2','#dd94b1']:
      ['#343178','#6454b0','#aa79cd','#ed8fbc','#ffab8c','#ffda92']);
    for(let i=0;i<w*.35;i++){
      let x=random(w), y=random(h*.34);
      if(i%14===1) star(x,y,'#fff5da',1+random(2));
      else box(x,y,1,1,'#ffedd99a');
    }
    for(let i=0;i<30;i++){
      let x=random(w),y=h*.29+random(h*.29);
      box(x,y,random(w*.14)+1,1,'#ffcaaf38');
    }
    const radius=Math.round(h*.095);
    oval(sx,sy,radius+6,radius+6,'#ffdb9220');
    oval(sx,sy,radius+2,radius+2,'#ffe29538');
    oval(sx,sy,radius,radius,night?'#fff4d8':'#fff4b4');
    if(night) {
      oval(sx-8,sy-6,radius-4,radius-4,'#7970ba');
    } else for(let y=sy+6;y<sy+radius;y+=6) box(sx-radius,y,2*radius+1,y>sy+17?2:1,'#ffa68f');
    for(let j=0;j<24;j++){
      const x=random(w), y=random(h*.42)+Math.floor(h*.09);
      if(Math.abs(x-sx)<radius+12 && Math.abs(y-sy)<radius+6)continue;
      const cols=night?['#9c83ca','#635ba8','#504b96']:y<h*.28?['#ec95cb','#a876c7','#906abe']:['#ffe4ae','#ffa4a6','#ec93b4'];
      cloud(p,x,y,4+random(14),cols,random);
    }
    for(let i=0;i<32;i++){
      let x=random(w),y=h*.48+random(h*.135);
      box(x,y,random(w*.12)+3,1+random(2),night?'#e2a9ca':'#ffe0a6');
    }
    for(let j=0;j<2;j++){
      let a=random(10);
      for(let x=0;x<w;x++){
        if(x%3===0)a=Math.max(1,Math.min(13,a+random(5)-2));
        let height=Math.floor(17+Math.sin(x*.032+j)*6+Math.cos(x*.081)*4+a)-j*9;
        box(x,horizon-height,1,height,j?'#aa6a9b':'#cc7ca3');
      }
    }
    buildings(p,horizon+1,8,37,['#ad6fa4','#b973a3','#975e99'],['#ffac93','#db89ad'],187);
    tower(p,Math.floor(w*.215),horizon,Math.floor(h*.32),'#6a508e','#ffdb94');
    buildings(p,horizon+4,5,24,['#72518d','#825489','#905c9a'],['#ffbc82','#d783ab'],9);
    const water=horizon+4;
    grad(water,h,['#fa9aab','#9468b1','#504888','#303060']);
    for(let j=0;j<500;j++) {
      let y=random(h*.26), x=sx+(random(2)?1:-1)*random(14+y*.7);
      box(x,water+y,random(13)+1,1,random(3)?'#ffe39877':'#ffb288aa');
    }
    for(let i=0;i<260;i++)box(random(w),water+random(h*.235),1+random(w*.05),1,'#44377655');
    // A commuter bridge crosses the bay.
    const bridge=water+Math.round(h*.066);
    box(0,bridge,w,3,'#55417a');
    for(let x=0;x<w;x+=36) {
      box(x,bridge,4,18,'#55417a'); box(x,bridge-4,1,5,'#55417a');
      box(x,bridge-5,2,1,'#ffe596');
    }
    for(let x=0;x<w;x+=1+random(7))box(x,bridge-1,1+random(2),1,random(2)?'#ffe586':'#ff7c84');
    buildings(p,h+12,45,Math.round(h*.26),['#362e64','#443875','#49366d'],['#f9af7a','#66508b','#87639d','#ef97a5'],210);
    const dark='#211e47', purple='#322859';
    function roof(x,y,width) {
      box(x,y,width,h-y,dark);
      box(x-2,y,width+4,3,'#211c45');box(x-2,y,width+4,1,'#995788');
      box(x+3,y+5,width-6,2,purple);
      for(let i=x+4;i<x+width-6;i+=9)
        for(let j=y+10;j<h;j+=13){
          box(i,j,6,8,purple);
          if(!random(3)) box(i+1,j+1,4,5,random(3)?'#ee8c82':'#ffce85');
        }
    }
    let y=Math.floor(h*.68);
    roof(0,y,Math.floor(w*.135));
    roof(Math.floor(w*.11),y+27,Math.floor(w*.1));
    for(let i=0;i<3;i++){
      let x=7+i*19;
      box(x,y-9,16,9,dark);box(x+2,y-8,12,5,purple);
      for(let j=0;j<3;j++) box(x+4,y-7+j*2,8,1,dark);
    }
    const rx=Math.round(w*.735), ry=Math.round(h*.835);
    roof(rx,ry,w-rx);
    for(let x=rx+3;x<w;x+=15)box(x,ry-10,1,10,dark);
    box(rx+3,ry-10,w-rx,1,dark);box(rx+3,ry-6,w-rx,1,dark);
    const px=Math.round(w*.917), py=Math.round(h*.212);
    box(px,py-13,5,h-py+13,dark);box(px,py-13,1,h-py+13,'#6b4976');
    for(const [dy,len] of [[0,18],[9,12],[32,15],[40,8]]){
      box(px-len,py+dy,len*2,2,dark);
      for(let k=-1;k<=1;k++){
        let x=px+k*(len-3);
        box(x,py+dy-4,2,5,dark);box(x-1,py+dy-3,4,1,dark);
      }
    }
    box(px-8,py+18,8,13,dark);box(px+4,py+48,6,9,dark);
    for(let i=0;i<3;i++){
      let x=px+(i-1)*14;
      wires(p,x-Math.round(w*.88),-25-i*9,x,py-3,42+i*10,dark);
      wires(p,x,py-3,w+50,py-54+i*11,8,dark);
    }
    wires(p,px-13,py+29,w+14,py+44,8,dark);
    wires(p,px-9,py+10,w+38,py+48,17,dark);
    if(w>360) {
      for(let i=0;i<4;i++){
        let x=Math.round(w*.73)+i*9+random(9), yy=Math.round(h*.26)+random(12);
        line(x-3,yy-2,x,yy,dark);line(x,yy,x+3,yy-2,dark);
      }
    }
    const bx=rx+Math.round(w*.066);
    box(bx,ry-14,32,14,dark);box(bx+1,ry-13,30,1,'#996092');
    for(let i=0;i<4;i++)box(bx+4,ry-10+i*2,23,1,'#493965');
    return {x:(bx+16)/w,y:(ry-14)/h};
  }
  function cat(p,x,y,t,white=false) {
    const {box,oval,line}=p, coat=white?'#ffcf8c':'#211d42', eyes=white?ink:'#ffda73';
    const d=Math.floor(t/12)%2;
    line(x+5,y-5,x+11,y-4+d,coat,3);line(x+11,y-4+d,x+14,y-7+d*2,coat,2);
    oval(x,y-4,7,4,coat); box(x-7,y-10,10,8,coat);
    box(x-7,y-12,2,3,coat); box(x,y-12,3,3,coat);
    box(x-7,y-13,1,1,coat); box(x+2,y-13,1,1,coat);
    box(x-6,y-8,2,1+(t%35>2?1:0),eyes);box(x-2,y-8,2,1+(t%35>2?1:0),eyes);
    box(x-4,y-5,2,1,'#ef9999'); box(x-3,y-2,3,2,ivory);
  }
  const glyphs={
    H:['1100011','1100011','1100011','1111111','1100011','1100011','1100011'],
    u:['000000','000000','110011','110011','110011','110011','011111'],
    m:['000000000','000000000','111111110','110111011','110111011','110111011','110111011'],
    a:['000000','000000','011110','000011','011111','110011','011111'],
    n:['000000','000000','111110','110011','110011','110011','110011'],
    O:['0111110','1100011','1100011','1100011','1100011','1100011','0111110'],
    S:['011111','110000','110000','011110','000011','000011','111110']
  };
  function logo(p,x,y,scale) {
    const {box}=p;
    let tiles=[];
    for (const letter of 'HumanOS') {
      const rows=glyphs[letter];
      rows.forEach((row,j)=>[...row].forEach((bit,i)=>{
        if(bit==='1')tiles.push([x+i*scale+Math.floor((7-j)*.5),y+j*scale,letter==='O'||letter==='S',j]);
      }));
      x+=(rows[0].length+1)*scale;
    }
    for(const [i,j] of tiles)box(i-1,j-1,scale+4,scale+5,ink);
    for(const [i,j] of tiles)box(i-1,j-1,scale+2,scale+2,ink);
    for(const [i,j,yellow,r] of tiles) box(i,j,scale,scale,yellow?(r<4?'#ffec89':'#ffb34d'):(r<5?'#fffcee':'#cbe2ff'));
  }
  function computer(p,x,y,t) {
    const {box,line,oval}=p;
    const v=Math.floor(t/6)%2;
    const dark='#242047', side='#968db8', light='#fff0c7';
    oval(x+22,y+49,25,3,'#42337766');
    // Feet and a loop of cable.
    line(x+30,y+31,x+44,y+33,dark,2);line(x+44,y+33,x+48,y+26,dark,2);
    box(x+47,y+22,4,5,dark);box(x+46,y+21,2,2,dark);box(x+50,y+21,2,2,dark);
    for(let k=0;k<2;k++) {
      const dx=x+10+k*17, dy=y+41+(k?1:-1)*v;
      box(dx,dy-6,5,10,dark);box(dx-5,dy+1,12,6,dark);
      box(dx-4,dy+1,9,4,'#fa704d');box(dx-3,dy+1,4,1,light);
      box(dx-6,dy+4,13,2,dark);box(dx-5,dy+4,11,1,light);
    }
    y-=v;
    box(x+3,y+1,37,36,dark);box(x+1,y+3,41,32,dark);
    box(x+3,y+3,37,31,side);box(x+4,y+2,32,32,light);
    box(x+4,y+3,30,2,'#fff9e9');box(x+2,y+5,2,25,'#ffe3b1');
    box(x+7,y+6,26,23,dark);box(x+5,y+8,30,19,dark);
    box(x+7,y+8,25,18,'#39396e');box(x+8,y+9,23,16,'#5168aa');
    box(x+9,y+9,12,1,'#8daaea');box(x+9,y+10,3,1,'#8daaea');
    for(let i=0;i<3;i++)box(x+37,y+10+i*3,3,1,'#514975');
    const blink=t%43<3;
    for(const dx of [13,23]) {
      box(x+dx,y+14,3,blink?1:5,'#fff6ce');
      box(x+dx-2,y+20,4,1,'#ff9aa2');
    }
    box(x+17,y+20,1,1,ivory);box(x+18,y+21,3,1,ivory);box(x+21,y+20,1,1,ivory);
    box(x+5,y+32,30,7,dark);box(x+6,y+32,28,5,'#f2c596');
    box(x+9,y+34,8,1,dark);box(x+26,y+33,5,2,'#ff654a');
    // Waving hand.
    line(x+5,y+29,x-4,y+25-v*2,dark,3);box(x-8,y+18-2*v,7,9,dark);
    box(x-7,y+19-2*v,5,6,light);box(x-7,y+16-2*v,2,5,dark);
    box(x-4,y+16-2*v,2,5,dark);box(x-2,y+21-2*v,3,3,dark);
    box(x-6,y+17-2*v,1,5,light);box(x-3,y+17-2*v,1,5,light);
    box(x-2,y+22-2*v,2,1,light);
  }
  function splash(canvas,t) {
    const p=pen(canvas,264,78),{box,grad,star}=p, random=rng(22);
    grad(0,78,['#403aa4','#697ae0','#91b6ed','#fec0ad']);
    for(let i=0;i<50;i++)box(random(264),random(54),1,1,'#e1eeff88');
    for(const [x,y,size] of [[2,65,15],[32,74,17],[106,80,16],[164,75,11],[244,69,23],[270,40,14]]){
      cloud(p,x,y,size,['#fff2d4','#ffccbc','#caafd9'],random);
    }
    [ [13,13],[57,10],[245,12],[200,60],[72,62],[167,13],[184,45],[112,10] ].forEach(([x,y],i)=>star(x,y,i%2?ivory:'#ffdf7c',2+Number((i+Math.floor(t/6))%4===0)));
    computer(p,20,14,t);
    logo(p,81,20,3);
  }
  // New drawing functions below share the same small palette.
  return {pen, rng, skyline, splash, cat, computer, ink, ivory, gold, buildings, cloud, logo};
})();
