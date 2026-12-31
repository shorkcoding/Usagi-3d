// Số hiệu theo config/looks. Màu áo nằm trên lưới thật, dùng hệ tọa độ
// gốc của nhân vật nên các họa tiết đi cùng má và tai khi bị kéo, uốn.
export const relief = `
#ifdef BODY
if(look==9.) {
  float arc=atan(p.x,p.y-.478);
  float f=abs(cos(18.*arc+.51*sin(5.*arc)));
  float l=length(p.xy-vec2(0.,.478));
  p+=norm*(.004+.039*f)*smoothstep(.555,.715,l)*(1.-smoothstep(.1,.29,abs(p.z)))*smoothstep(-.34,-.2,p.y);
}
#endif
`;
export const fabricColor = `
vec3 snow=vec3(1.,.996,.973);
vec3 charcoal=vec3(.15,.116,.145);
vec3 coral=vec3(.94,.316,.323);
vec3 gold=vec3(1.,.813,.428);
vec3 blue=vec3(.21,.343,.637);
float darkEdge=0.;
float stripeMark=0.;
float pinkEar=1.-suit;
vec3 dye=vec3(1.,.898,.58);
vec3 tint=look==1.?vec3(1.,.86,.683):vec3(.95,.868,.808);
if(look==4.||look==8.)dye=snow;
if(look==9.)dye=vec3(1.,.837,.423);
if(look==10.)dye=vec3(1.,.957,.934);
#ifdef BODY
 if(look==10.)darkEdge=fillShape(abs(local.y-1.105+.731*local.x*local.x)-.013);
 float seam=local.y-.14-.078*local.x*local.x;
 float row=seam-.018*local.x*local.x;
 if(look==2.||look==6.||look==5.||look==7.){
   float neck=seam;
   dye=snow;
   if(look==6.) {
     stripeMark=fillShape(cos(33.*(row+.035))-.04);
     dye=mix(snow,charcoal,stripeMark);
     neck-=.027;
   }
   if(look==5.){
     neck+=.116;
     dye=coral;
     float u=atan(local.x,local.z+.00001);
     float k=fract(u*2.05+.5+step(local.y,-.185)*.46)-.5;
     float r=length(vec2(k*.222,(local.y+(local.y<-.185?.247:.125))*.86));
     dye=mix(dye,snow,fillShape(r-.017));
   }
   if(look==7.){
     neck+=.03;
     dye=charcoal;
     dye=mix(dye,vec3(.97,.826,.52),fillShape(local.y+.054));
   }
   costumed=fillShape(neck);
   darkEdge=fillShape(abs(neck)-.011);
 }
 if(look==8.){
  float a=abs(local.x)+.082*local.y;
  float coat=fillShape(max(row-.04,.262-a));
  float border=fillShape(.308-a);
  float bottom=1.-fillShape(local.y+.286);
  float hem=max(border,fillShape(local.y+.235));
  dye=mix(dye,mix(blue,gold,hem),coat*bottom);
  float gap=max(abs(a-.286)-.024,row-.04);
  darkEdge=max(darkEdge,fillShape(min(max(abs(gap),-local.y-.29),abs(row-.04)+max(.266-a,0.))-.009));
  float belt=fillShape(abs(row+.179)-.044)*fillShape(a-.285);
  dye=mix(dye,coral,belt);
  darkEdge=max(darkEdge,fillShape(abs(abs(row+.179)-.044)-.009)*fillShape(a-.28));
 }
#endif
#ifdef EAR
 if(look==4.){costumed=0.;pinkEar=1.;}
 if(look==9.){dye=vec3(.902,.352,.24);}
 if(look==8.) {
    dye=mix(snow,vec3(.502,.424,.391),smoothstep(1.522,1.54,local.y+.076*abs(local.x)));
    pinkEar=1.;
 }
#endif
#ifdef ARM
 if(look==4.){
  float a=length(local.xy-vec2(sign(local.x)*.458,.118));
  dye=mix(snow,vec3(.78,.90,.96),fillShape(abs(a-.144)-.013));
  darkEdge=fillShape(abs(a-.161)-.006);
 }
 if(look==2.||look==6.) {
   float a=length(local.xy-vec2(sign(local.x)*.458,.118));
   costumed=fillShape(a-.18);
   dye=look==6.?mix(snow,charcoal,fillShape(abs(a-.09)-.045)):snow;
   darkEdge=max(fillShape(abs(a-.18)-.009),fillShape(abs(a-.14)-.006));
 }
 if(look==8.){
   float a=length(local.xy-vec2(sign(local.x)*.458,.118));
   dye=mix(mix(blue,gold,fillShape(abs(a-.137)-.024)),snow,smoothstep(.16,.17,a));
   darkEdge=fillShape(abs(a-.164)-.01);
 }
#endif
#ifdef FOOT
 if(look==4.||look==10.)costumed=0.;
#endif
vec3 base=mix(lightColor,dye,costumed);
vec3 low=mix(darkColor,dye*tint,costumed);
`;
