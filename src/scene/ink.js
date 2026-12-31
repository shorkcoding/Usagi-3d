import { fabricColor } from "../character/wardrobe/fabric.js";
// Độ đậm thay đổi nhẹ theo tọa độ trên lưới, không nhiễu theo thời gian.
export const inkVertex = `
#ifdef INK
uniform float thickness;
#endif
void inkOffset(inout vec4 v, vec3 normalInView, vec3 p) {
  #ifdef INK
    float pen = 1. + .062*sin(dot(p,vec3(21.,13.,7.))) + .041*sin(48.*p.y-31.*p.x+16.*p.z);
    vec3 dir=normalize(normalInView+vec3(1.e-6));
    #ifdef FLEX
      pen*=mix(1.,smoothstep(.077,.146,alongArm),smoothstep(-.18,.65,dir.y));
    #endif
    v.xyz+=thickness*pen*dir;
    #ifdef GARMENT
      v.z+=1.65*thickness;
    #endif
    #ifdef TAIL
      // Nhấc đường viền tới chỗ đuôi gặp mặt lưng.
      v.z+=.066;
    #endif
  #endif
}
`;

// Tính màu theo sRGB cho bảng màu minh họa. Nét mũ và má bám vào mặt
// trước khi biến dạng. fwidth giữ cạnh mịn trên cả điện thoại lẫn desktop.
export const celFragment = `
uniform vec3 lightColor,darkColor;
uniform float shine,suit,cheek,look;
varying vec3 n,local;
#ifdef BAND
varying vec2 selve;
#endif
float fillShape(float d) {
  float aa=max(.0006,.6*fwidth(d));
  return 1.-smoothstep(-aa,aa,d);
}
void main() {
  vec3 c=lightColor;
  #ifndef INK
    vec3 N=normalize(n+vec3(.00001));
    float light=dot(N,vec3(-.435,.658,.610));
    float shade=1.-smoothstep(-.135,-.103,light);
    float shadow=1.-smoothstep(-.55,-.53,light);
    float rim=1.-smoothstep(.12,.4,abs(N.z));
    #ifdef PLUSH
      float costumed=suit;
      float hood=0.;
      vec3 ink=vec3(.246,.132,.109);
      #ifdef BODY
        vec2 h=abs((local.xy-vec2(0.,.600))/vec2(.574,.407));
        float edge=pow(pow(h.x,2.23)+pow(h.y,2.23),1./2.23);
        edge=max(edge,1.6-smoothstep(-.1,.20,local.z));
        costumed*=smoothstep(.994,1.004,edge);
        float stroke=.020+.0023*sin(29.*local.x+10.*local.y)+.0018*cos(47.*local.y);
        hood=suit*fillShape(abs(edge-1.)-stroke);
      #endif
      ${fabricColor}
      // Mảng tối nhỏ dưới má dừng trước vùng trán và bụng.
      c=mix(mix(base, low, .67*shade+.17*shadow),ink,darkEdge);
      #ifdef BODY

        vec2 uv=(vec2(abs(local.x),local.y)-vec2(.411-.018*suit,.468))/vec2(.126,.089);
        uv.y+=.077*uv.x;
        float d=length(uv);
        float pink=(.85*(1.-smoothstep(.87,1.08,d))+.15*(1.-smoothstep(.68,1.3,d)))*smoothstep(.12,.3,local.z);
        c=mix(c,mix(vec3(1.,.781,.792),vec3(1.,.57,.632),cheek),pink);
        c=mix(c,ink,hood);
      #endif
      #ifdef EAR
        float center=.106-.054*(local.y-1.24);
        float d=length(vec2((abs(local.x)-center)/.039,(local.y-1.389)/.237));
        c=mix(c,vec3(1.,.78,.776),fillShape(d-1.)*smoothstep(-.04,.011,local.z)*pinkEar);
      #endif
      c+=.058*shine*rim;
    #endif
    #ifdef TAIL
      c=mix(lightColor,darkColor,shade*.73+shadow*.27);
    #endif
    #ifdef CANDY
      c=mix(lightColor,darkColor,.53*(1.-smoothstep(.07,.104,light)));
      #ifdef APRON
        float u=atan(local.x,local.z+.00001);
        c=mix(c,vec3(1.,.987,.92),fillShape(.49-cos(39.*u)));
      #endif
      #if defined(GINGHAM) || defined(MAT)
        vec2 uv=vec2(local.x+local.y,local.y-local.x+local.z*.34);
        float stripeX=fillShape(cos(94.*uv.x));
        float stripeY=fillShape(cos(94.*uv.y));
        c=mix(c,vec3(1.,.996,.95),.49*(stripeX+stripeY));
      #endif
      #if defined(BAND) && !defined(MAT)
        c=mix(c,vec3(.246,.132,.109),fillShape(min(selve.x,selve.y)-.009));
      #endif

    #endif
  #endif
  gl_FragColor=sRGBTransferEOTF(vec4(clamp(c,0.,1.),1.));
  #include <colorspace_fragment>
}`;
