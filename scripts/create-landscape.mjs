import fs from 'node:fs';
import { Scene, Group, Mesh, MeshStandardMaterial, BoxGeometry, CylinderGeometry, PlaneGeometry, Color } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import config from '../content/experience.json' with {type:'json'};

globalThis.FileReader=class {
 readAsArrayBuffer(blob){blob.arrayBuffer().then(value=>{this.result=value;this.onloadend?.();});}
 readAsDataURL(blob){blob.arrayBuffer().then(value=>{this.result='data:'+blob.type+';base64,'+Buffer.from(value).toString('base64');this.onloadend?.();});}
};
const scene=new Scene();
const design=config.landscape.asset;
const materials=Object.fromEntries(Object.entries(design.materials).map(([key,color])=>[key,new MeshStandardMaterial({color,roughness:.85})]));
function box(parent,size,position,material){
 const mesh=new Mesh(new BoxGeometry(...size),materials[material]);mesh.position.set(...position);parent.add(mesh);return mesh;
}
function cylinder(parent,radius,height,position,material){
 const mesh=new Mesh(new CylinderGeometry(radius,radius,height,design.columnSegments),materials[material]);mesh.position.set(...position);parent.add(mesh);return mesh;
}
for(const terrace of design.terraces)box(scene,terrace.size,terrace.position,terrace.material);
for(const [index,point] of config.landscape.points.entries()){
 const landmark=design.landmarks[index];
 const group=new Group();group.name='project-'+index;group.position.set(point.x,landmark.elevation,point.z);scene.add(group);
 for(const element of landmark.elements){
  if(element.kind==='column')cylinder(group,element.radius,element.height,element.position,element.material);
  else box(group,element.size,element.position,element.material);
 }
}
const result=await new GLTFExporter().parseAsync(scene,{binary:false});
fs.mkdirSync('public/models',{recursive:true});
fs.writeFileSync('public/models/engineering-landscape.gltf',JSON.stringify(result));
