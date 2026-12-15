import {crew,ease,bump,clamp,mix,FLOW,END,GROUP,performanceFor} from './roster.js';
const ink='#102c40',cream='#fff9e7',gold='#ffbd37',jade='#157059',white='#fffef5';
const tau=Math.PI*2;
const symbols={
 pause:'M-6 -10 V10 M6 -10 V10',up:'M-10 5 L0 -5 L10 5',down:'M-10 -5 L0 5 L10 -5',
 prev:'M5 -10 L-5 0 L5 10',next:'M-5 -10 L5 0 L-5 10',close:'M-8 -8 L8 8 M8 -8 L-8 8',
 check:'M-11 0 L-4 7 L11 -9', back:'M-1 -9 L-11 1 L-1 11 M-10 1 H12',
 bolt:'M1 -14 L-10 2 H-1 L-4 14 L11 -4 H2 L7 -14 Z',
 eye:'M-14 0 Q0 -18 14 0 Q0 18 -14 0 Z M-4.5 0 A4.5 4.5 0 1 0 4.5 0 A4.5 4.5 0 1 0 -4.5 0 Z',
 acorn:'M-9 -2 Q-8 9 0 13 Q8 9 9 -2 Z M-11 -2 Q-11 -10 0 -10 Q11 -10 11 -2 Z M0 -10 L2 -14',
 trail:'M-10 11 C-17 -2 6 4 1 -6 Q0 -10 -6 -9 M6 -12 L12 -11 L11 -5 M12 -11 L5 -4',
 sound:'M-12 -4 H-7 L0 -10 V10 L-7 4 H-12 Z M5 -5 Q10 0 5 5 M9 -9 Q18 0 9 9',
 mute:'M-13 -4 H-8 L-1 -10 V10 L-8 4 H-13 Z M5 -4 L13 4 M13 -4 L5 4',
 game:'M-6 -8 Q-12 -8 -13 -2 L-15 6 Q-15 13 -9 9 L-5 5 H5 L9 9 Q15 13 15 6 L13 -2 Q12 -8 6 -8 Z M-10 -1 H-4 M-7 -4 V2 M5 0 H5.2 M9 -3 H9.2',
 spin:'M-10 -6 Q-19 -1 -11 4 Q0 10 11 4 Q19 -1 10 -6 M-2 3 L3 6 L-2 11',
 skip:'M-10 -9 L2 0 L-10 9 Z M8 -9 V9'
};
const paths={};
export function layout(w,h) {
 const phone=w/h<1.19, W=phone?440:1600,H=900;
 const k=Math.min(w/W,h/H),dx=(w-k*W)/2,dy=(h-k*H)/2;
 return {phone,k,dx,dy,W,H};
}
export function brush(c){
 function box(x,y,w,h,r,col,stroke,n=4){
  c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fillStyle=col;c.fill();
  if(stroke){c.lineWidth=n;c.strokeStyle=stroke;c.stroke()}
 }
 function dot(x,y,r,col,border,width){box(x,y,r*2,r*2,r,col,border,width)}
 function line(x,y,x2,y2,col,n){
   c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=n;c.stroke();
 }
 function label(s,x,y,size,col=ink,weight=0,border,thick,max=3000,align='center'){
   c.font=weight?weight+' '+size+'px Nunito':size+'px Lilita';c.textAlign=align;c.textBaseline='middle';
   if(border){c.lineWidth=thick;c.strokeStyle=border;c.strokeText(s,x,y,max)}
   c.fillStyle=col;c.fillText(s,x,y,max);
 }
 function words(s,x,y,width,size,spacing){
   c.font='750 '+size+'px Nunito';let rows=[],row='';
   for(let a of s.split(' ')){
    if(row&&c.measureText(row+' '+a).width>width){rows.push(row);row=''}
    row+=row?' '+a:a;
   }rows.push(row);
   rows.forEach((l,i)=>label(l,x,y+(i-(rows.length-1)/2)*spacing,size,'#334951',750));
 }
 function icon(id,x,y,size,color,n=2.7){
   c.save();c.translate(x,y);c.scale(size/28,size/28);
   if(id==='paw'){
     c.fillStyle=color;
     for(let [x,y,w,h,r] of [[-11,-3,3.4,4.8,-.45],[-4,-9,3.5,5,-.17],[4,-9,3.5,5,.17],[11,-3,3.4,4.8,.45]]){
       c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fill();
     }
     c.fill(new Path2D('M-10 9 C-12 6 -6 -1 0 -1 C6 -1 12 6 10 9 C8 14 3 10 0 11 C-3 10 -8 14 -10 9'));
   }else{
    paths[id]??=new Path2D(symbols[id]);
    c.strokeStyle=c.fillStyle=color;c.lineWidth=n;
    if(id==='bolt')c.fill(paths[id]);else c.stroke(paths[id]);
   }
   c.restore();
 }
 function logo(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.067);
  for(const [dy,col,stroke,n] of [[5,ink,cream,21],[7,ink,ink,14],[0,cream,ink,13]]){
    label('Bewkie’s',-5,-18+dy,79,col,0,stroke,n);
    label('GREAT ESCAPE',2,34+dy,44,dy?ink:gold,0,stroke,n);
  }
  c.save();c.translate(141,-51);c.rotate(.31);dot(0,0,24,gold,ink,6);icon('paw',0,0,31,ink);c.restore();
  c.restore();
 }
 function title(text,x,y,size,fill=cream,max){
   label(text,x,y+5,size,ink,0,ink,size*.162,max);
   label(text,x,y,size,fill,0,ink,size*.123,max);
 }
 return {box,dot,line,label,words,icon,logo,title};
}
