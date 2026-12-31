// Dựng ảnh nhỏ của mười bộ từ chính mô hình trong web.
// Trên trang dev, chạy (await import('/scripts/portraits.js')).download() trong console.
// Thay assets/images/looks.webp bằng ảnh kết quả rồi build lại.
import {Scene,OrthographicCamera,WebGLRenderer} from "../vendor/three.js";
import {createUsagi} from "../src/character/model.js";
import {looks} from "../src/config/looks.js";
export async function makeSheet(edge=240,angles=[0],hands=true,meal=false) {
 const scene=new Scene(), r=await createUsagi(scene);
 const renderer=new WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
 const camera=new OrthographicCamera(-1.162,1.162,1.78,-.544,.1,18);
 camera.position.z=6;
 renderer.setSize(edge*5,edge*2*angles.length);
 renderer.setScissorTest(true);
 const stats=[];
 for(let i=0;i<10;i++){
    const item=looks[i+1];
    r.dress(item.id,hands);
    r.wardrobe.dining(meal);
    if(meal){
      r.meal.reset();r.meal.start({texture:"crisp",mood:"star"});r.meal.update(.31,false);
    }
    for(let j=0;j<angles.length;j++){
       r.spin.rotation.y=angles[j];
       r.update(.016,0,!meal,.22,{singing:false,level:0});
       const x=i%5*edge, y=(2*angles.length-1-(j*2+Math.floor(i/5)))*edge;
       renderer.setScissor(x,y,edge,edge);
       renderer.setViewport(x,y,edge,edge);
       renderer.render(scene,camera);
       if(!j)stats.push([item.id,renderer.info.render.calls,renderer.info.render.triangles]);
    }
 }
 const canvas=renderer.domElement;
 renderer.dispose();
 return {canvas,stats};
}
export async function download(){
 const {canvas}=await makeSheet();
 const a=document.createElement("a");a.href=canvas.toDataURL("image/webp",.974);
 a.download="looks.webp";a.click();
}

