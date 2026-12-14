const Sprites = (() => {
  const {pen,ink,ivory,gold,cat,rng,buildings}=Art;
  const blue='#6b9af0',red='#fa6574',brown='#a85160',peach='#ffc193',taupe='#9389ae';
  function icon(canvas,name) {
    const p=pen(canvas,24,24),{box:b,line:l,oval:o,star}=p;
    function frame(x,y,w,h,c) {
      b(x,y,w,h,ink); b(x+1,y+1,w-2,h-2,c);
    }
    if(name==='pc'){
      frame(1,2,21,16,taupe);b(2,3,17,13,ivory);frame(3,4,15,11,'#48488e');
      b(5,5,11,1,blue);b(7,8,2,3,'white');b(13,8,2,3,'white');
      b(10,12,2,1,'#ffae8e');b(20,6,1,5,ink);
      frame(2,17,20,5,ivory);b(4,19,7,1,ink);b(17,19,3,1,red);
    } else if(name==='book'){
      frame(5,1,16,21,'#8b659d');frame(3,2,17,21,'#fb825d');b(5,3,2,18,'#ffd088');
      b(7,3,1,19,brown); b(8,4,10,1,'#ffc895');frame(9,6,9,7,ivory);
      b(11,8,5,1,ink);b(11,10,3,1,ink);b(4,19,15,3,ivory);b(4,20,15,1,taupe);
      b(14,18,3,5,red);for(let y=5;y<19;y+=4)b(2,y,4,1,ink);
    } else if(name==='album'){
      frame(2,4,16,17,blue);frame(6,2,16,18,ivory);b(8,4,12,11,'#9881cc');
      b(9,5,10,9,'#fbac95');o(15,9,3,3,'#fff69e');b(8,12,12,3,'#4f518f');
      for(let j=0;j<3;j++)b(9+j,10-j,2,3+j,'#4f518f');
      b(9,17,8,1,taupe);star(5,4,'#fff5ae',3);
    } else if(name==='bin'){
      frame(5,6,15,15,'#a3b7d7');frame(6,8,13,15,'#dce6fa');b(7,21,11,1,'#99a1c7');
      for(let i=0;i<3;i++){b(8+i*4,10,2,9,'#7a77a5');b(7+i*4,10,1,10,'white');}
      frame(3,4,19,4,ivory);frame(9,1,7,4,'#c9d5f3');b(4,5,17,1,'white');
    } else if(name==='disk'){
      frame(2,2,20,20,'#666ad0');frame(6,2,11,8,'#ced8f6');b(12,3,3,5,ink);
      frame(5,12,14,10,ivory);b(7,14,10,2,red);b(7,18,8,1,taupe);b(3,3,1,17,blue);
    } else if(name==='folder'){
      frame(1,4,10,5,gold);frame(1,7,22,14,gold);b(2,7,8,1,gold);
      b(3,9,18,2,ivory);b(2,12,20,1,'#e18547');b(15,16,5,2,'#fff3ae');
    } else if(name==='cat'){
      cat(p,9,18,12,true); b(6,14,3,1,brown);b(6,17,3,2,ivory);
    } else if(name==='sound'||name==='mute'){
      frame(2,9,9,8,ivory);
      for(let i=0;i<7;i++)b(6+i,9-i,2,8+2*i,ink);
      for(let i=0;i<6;i++)b(6+i,10-i,2,6+2*i,gold);
      if(name==='sound'){
        l(16,9,18,12,ink,2);l(18,12,16,15,ink,2);l(19,6,22,11,ink);l(22,11,19,18,ink);
      } else {l(15,9,21,15,brown,2);l(15,15,21,9,brown,2);}
    } else if(name==='full'){
      for(const x of [3,20])for(const y of [3,20]){
        b(x===3?3:14,y,8,2,ink);b(x,y===3?3:14,2,8,ink);
      }
    } else if(name==='power'){
      o(12,13,10,10,ink);o(12,13,8,8,red);o(12,13,5,5,ink);
      b(9,0,7,11,ink);b(11,1,3,9,ivory);
    } else if(name==='heart'){
      const lines=['01110001110','11111011111','11111111111','11111111111','01111111110','00111111100','00011111000','00001110000','00000100000'];
      for(const rim of [1,0]) lines.forEach((row,y)=>[...row].forEach((v,x)=>{
        if(v==='1')b(1+x*2-rim,3+y*2-rim,2+2*rim,2+2*rim,rim?ink:y<6?red:'#c53d65');
      }));
      b(5,5,4,2,'#fff5f2');b(3,7,2,2,'#fff5f2');
    } else if(name==='help'){
      frame(3,2,18,20,'#96c9ff');b(8,5,8,2,ink);b(14,7,3,4,ink);
      b(7,6,3,3,ink);b(11,10,4,2,ink);b(10,12,3,3,ink);b(10,17,3,2,ink);
    } else if(name==='clock'){
      o(12,12,11,11,ink);o(12,12,9,9,ivory);b(11,5,2,8,ink);l(11,12,16,15,red,2);
    } else if(name==='mail'){
      frame(1,5,22,15,ivory);l(2,6,12,14,ink);l(12,14,22,6,ink);
      b(10,11,5,5,brown);b(11,11,3,3,red);
    }
  }
  function person(p,x,y,t,mood,scale=1){
    const b=(i,j,w,h,c)=>p.box(x+i*scale,y+j*scale,w*scale,h*scale,c);
    const hair='#322342',hood='#f07456';
    const blink=t%41<2 || mood==='sleep';
    const breath=mood==='sleep'?0:Math.floor(t/10)%2;
    b(4,17,18,8,hair); b(2,20,22,8,hair); b(3,21,20,6,hood);
    b(5,18,16,6,'#b34d5b'); b(7,18,12,4,hood);
    b(9,19,8,3,peach); b(8,23,1,3,ivory); b(17,23,1,4,ivory);
    y-=breath*scale;
    b(6,1,13,19,hair); b(3,3,19,14,hair); b(2,6,21,8,hair);
    b(8,-1,3,3,hair); b(6,-2,3,2,hair); b(11,-1,2,3,hair); b(13,-2,2,2,hair);
    b(5,9,16,9,hair); b(7,15,13,4,hair);
    b(6,9,14,8,peach);b(8,16,10,2,peach);b(4,12,2,3,peach);
    b(8,8,4,3,peach);b(17,7,2,3,peach);b(8,9,9,1,hair);
    b(6,9,2,4,hair);b(14,8,2,3,hair);b(19,8,2,3,hair);
    b(5,5,4,1,'#6a435e'); b(9,4,5,1,'#6a435e');b(17,5,2,1,'#6a435e');
    for(let i of [9,16]){
      b(i,12,2,blink?1:3,ink); b(i-1,15,3,1,'#f28379');
      if(mood==='sad') b(i-1,11,4,1,brown);
    }
    b(13,16,2,1,ink);
    if(mood==='happy'){b(12,15,4,1,ink);b(13,16,2,1,red);}
    if(mood==='sad') b(13,15,2,1,brown);
  }
  function scene(canvas,kind,time,t,mood='fine'){
    const p=pen(canvas,256,76),{box:b,oval:o,grad,line:l,star}=p;
    const random=rng(76),night=time===2;
    const wood=night?'#96526b':'#c47762', floor=night?'#463461':'#965466';
    const paint=night?'#56437a':time===0?'#f3b786':'#8da2cb';
    function frame(x,y,w,h,color) {
      b(x,y,w,h,ink);b(x+2,y+2,w-4,h-4,color);
    }
    function sky(){
      grad(0,55,night?['#2b2865','#5e51a1','#df779e']:time===0?['#86b7e4','#ffd3b7','#ffae88']:['#6d85ce','#e3a2c8','#ffca88']);
      for(let i=0;i<37;i++)b(random(256),random(35),1,1,ivory);
      o(192,18,11,11,night?'#fff9cd':'#ffefad');
      if(night)o(188,16,9,9,'#4d438f');
      else for(let x of [12,87,142,230])Art.cloud(p,x,10+random(19),4+random(5),['#fff2d5','#ffd0b9'],random);
      buildings(p,56,10,32,['#8269a1','#9a79a5','#71629d'],['#ffb277','#f8c6a9'],46);
      buildings(p,63,9,24,['#50477e','#463667'],['#ffd78b','#b285aa'],684);
    }
    function room(){
      b(0,0,256,76,paint);b(0,55,256,22,floor);b(0,53,256,4,ink);
      for(let x=0;x<256;x+=16)b(x,0,1,55,'#392a5715');
      for(let y=60;y<76;y+=7)b(0,y,256,1,'#241e463d');
    }
    function windowPane(x,y,w,h){
      p.ctx.save();p.ctx.beginPath();p.ctx.rect(x,y,w,h);p.ctx.clip();sky();p.ctx.restore();
      for(const dx of [x-2,x+w/2,x+w])b(dx,y-1,2,h+3,ink);
      for(const dy of [y-2,y+h])b(x-2,dy,w+4,2,ink);
      b(x-5,y+h+2,w+11,2,ivory);
      b(x-8,y-3,9,h+6,'#805683');b(x-5,y-2,3,h+4,'#af7291');
    }
    function plant(x,y,s=1){
      const leaves=['#35315b','#507183','#9db0a5'];
      for(let j=-2;j<=2;j++){
        let yy=y-15+Math.abs(j)*3;
        l(x,y,x+j*4*s,yy,ink,s);
        o(x+j*4*s,yy,2*s,4*s,leaves[(j+2)%3]);
      }
      frame(x-5*s,y,11*s,9*s,'#e78568');b(x-6*s,y,13*s,2*s,ivory);
    }
    function mug(x,y){
      frame(x+6,y+1,6,6,ivory);frame(x,y,9,9,'#faa86b');b(x+2,y+1,5,1,ivory);
      for(let i=0;i<3;i++)b(x+4+Math.round(Math.sin(i+t*.35)),y-2-i*2,1,1,'#ffecd9');
    }
    function table(x,y,w){
      b(x,y,w,5,ink);b(x+1,y+1,w-2,2,wood);
      for(const dx of [x+2,x+w-7])b(dx,y+5,5,25,ink);
    }
    if(kind==='bed'){
      room();windowPane(148,3,84,37);plant(237,48);
      frame(56,4,30,23,ivory);b(60,8,22,15,'#8e77a6');o(74,13,4,4,gold);b(60,18,22,5,'#494272');
      b(97,9,12,13,ivory);b(97,9,12,3,red);b(102,14,2,6,ink);
      frame(16,27,10,45,wood);frame(21,46,137,24,ivory);frame(25,37,45,21,ivory);
      o(49,47,21,7,'#ffddbd');person(p,42,30,t,'sleep');
      b(27,50,132,18,ink);b(28,51,129,15,'#7375bb');
      b(61,46,84,7,ink);b(63,44,75,2,ink);b(66,46,73,14,'#a1a7e0');
      b(72,57,84,9,'#7466a6');b(63,46,7,20,'#ffdcc4');b(70,47,3,19,'#e3948a');
      for(let i=78;i<154;i+=14)star(i,54+(i%4)*3,ivory,1);
      b(24,68,134,3,ink);b(27,70,5,5,ink);b(151,70,5,5,ink);
      table(167,58,53);frame(177,45,28,13,'#433059');b(179,44,6,2,red);
      for(let x of [181,186,194,199]){
        b(x,48,4,7,'#ff765e');b(x+1,49,2,5,ink);
      }
      if(t%8>3){b(191,50,1,1,red);b(191,53,1,1,red);}
      for(let i=0;i<3;i++){
        let x=71+i*7, y=32-i*7-Math.floor(t/6)%3;
        b(x,y,5,1,ivory);l(x+4,y,x,y+4,ivory);b(x,y+4,5,1,ivory);
      }
    } else if(kind==='office' || kind==='desk'){
      room();windowPane(12,0,75,39);
      frame(182,4,59,28,wood);
      for(let i=0;i<5;i++){let x=187+i*10,y=8+random(10);b(x,y,8,10,i%2?gold:ivory);b(x+3,y,2,2,red);}
      frame(84,40,34,33,'#6d618e');person(p,84,18,t,mood,2);
      table(30,63,195);plant(40,54);mug(68,54);
      frame(141,22,46,35,'#d2bfd3');b(144,25,37,27,'#353165');
      for(let i=0;i<6;i++)b(147,28+i*3,random(19)+4,1,i%2?blue:ivory);
      if(t%6>2)b(146,47,3,2,red);
      b(156,57,17,6,ink);frame(120,58,32,5,ivory);
      if(kind==='office'){
        for(let i=0;i<7;i++)b(192+random(5),60-i*3,24,3,i%2?ivory:taupe);
        frame(201,31,13,11,ivory);b(205,34,3,5,red);
      } else cat(p,206,61,t,true);
    } else if(kind==='train'){
      sky();
      for(let x=0;x<256;x+=83){
        b(x,0,9,60,'#3b3567');b(x+2,0,4,60,'#9691bf');
        b(x,17,85,2,ink);b(x+10,7,1,12,ivory);b(x+12,7,1,12,ivory);
      }
      b(0,0,256,7,ink);b(0,2,256,3,'#d2bbc7');b(0,42,256,34,ink);b(0,45,256,18,'#9e668b');
      for(let i=0;i<7;i++) {
        const x=9+i*36+(Math.floor(t/8)%2);
        b(x,4,2,13,ink);frame(x-4,16,11,7,ivory);
      }
      for(let x of [10,40,68,158,190,222]){
        o(x,45,11,12,ink);o(x,66,15,16,'#3e365d');
        b(x-8,47,10,6,brown);
      }
      person(p,93,18+Math.floor(t/8)%2,t,mood,2);b(127,54,14,21,ink);b(129,56,10,15,blue);
      b(177,5,4,71,'#dee2ff');b(180,5,2,71,'#70648a');
    } else if(kind==='food'){
      sky();b(0,55,256,21,'#52416a');frame(30,3,188,69,wood);frame(40,19,166,42,'#ffcb89');
      for(let x=22;x<=220;x+=12){b(x,0,12,13,(x/12|0)%2?'#ea6557':'#ffdea7');o(x+5,13,6,4,(x/12|0)%2?'#db5959':'#ffd39b');}
      for(let x of [38,199]){
        b(x,17,2,8,ink);o(x,31,8,11,ink);o(x,31,7,9,red);
        for(let j=26;j<40;j+=4)b(x-6,j,13,1,'#f8ae6a');
      }
      for(let i=0;i<6;i++){frame(60+14*i,22,11,19,ivory);b(64+14*i,26,3,8,brown);}
      person(p,147,28,t,'happy');table(36,54,168);
      for(let x of [65,101,146,181]){o(x,51,8,3,ink);b(x-5,51,11,3,ivory);o(x,50,6,1,'#f6a552');}
      for(let x of [51,89,120,170]){b(x,64,18,5,ink);b(x+3,69,3,7,ink);b(x+12,69,3,7,ink);}
      cat(p,230,69,t,true);
    } else if(kind==='phone'){
      room();windowPane(150,4,80,40);table(18,60,192);mug(37,51);plant(219,49);
      frame(74,1,56,84,'#d9c8cf');frame(77,5,50,70,'#777bcc');b(96,3,12,2,ink);
      for(let i=0;i<3;i++){
        let x=i%2?94:81,y=12+i*15;
        b(x,y,28,10,i%2?gold:ivory);b(x+(i%2?25:1),y+9,2,3,i%2?gold:ivory);
        b(x+3,y+3,20,1,brown);b(x+3,y+6,10,1,brown);
      }
      for(let i=0;i<3;i++)b(83+4*i,61-(Math.floor(t/4)%3===i?2:0),2,2,ivory);
      b(130,47,7,30,peach);b(126,43,9,9,peach);b(134,55,8,21,peach);
      b(67,41,7,35,peach);b(62,51,7,25,peach);b(55,64,8,12,peach);
      cat(p,178,58,t,true);
    } else {
      sky();b(0,58,256,18,'#574269');b(0,57,256,4,ink);b(0,59,256,1,'#c08691');
      for(let x=0;x<256;x+=21)b(x,37,2,21,ink);
      b(0,37,256,2,ink);b(0,48,256,1,ink);
      for(let i=0;i<5;i++)b(5+i*13,67+random(5),8,1,'#ab6e82');
      person(p,99,32,t,mood);cat(p,137,60,t,true);
      if(kind==='band') {
        frame(54,39,30,22,'#9c5867');o(68,50,9,9,ink);o(68,50,6,6,'#654a75');
        person(p,154,32,t,'happy');o(160,55,7,6,gold);o(160,54,3,3,ink);l(162,53,182,43,wood,3);
        for(let i=0;i<3;i++){let y=22+Math.floor(Math.sin(t/4+i)*2);b(139+i*17,y,1,6,ink);b(137+i*17,y+5,3,2,ink);}
      }
    }
    if(night)b(0,0,256,76,'#31308320');
  }
  return {icon,scene,person};
})();
