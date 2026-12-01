import {useEffect,useRef,useState} from 'react';

// Stylised profiles in model units. These illustrations are not to scale.
// Each ring defines its height, radius and the finish of the surface below it.
const profiles={
  stack:[[0,0],[2,2.1],[5,4],[10,5.3],[15,5.7],[42,5.7,148],[44,5.7,65],[46,5.9],[95,5.9,145],[97,6,40],[100,4.9],[100,0]],
  ship:[[0,0],[4,3.8],[10,7],[20,9],[26,9.3],[92,9.3,146],[95,8.8,53],[100,7.8],[100,0]],
  booster:[[0,0],[0,9.8,110],[3,9.8,54],[6,9.4],[92,9.4,147],[95,9.8,46],[100,8.7],[100,0]],
  falcon:[[0,0],[2,1.8],[5,3],[9,3.45],[18,3.45],[22,2.65],[25,2.65,66],[27,2.65],[93,2.65,146],[96,3,44],[100,2.55],[100,0]],
  glenn:[[0,0],[2,2.5],[6,3.8],[12,4.3],[22,4.3],[26,3.55],[28,3.55,64],[30,3.55],[93,3.55,139],[97,4,50],[100,3.4],[100,0]],
  shepard:[[0,0],[2,5],[6,9],[12,11,179],[18,9.2,69],[21,7],[87,7,141],[96,7.8,53],[100,5],[100,0]],
  stage1:[[0,0],[0,5.5,85],[8,5.5],[91,5.5,145],[96,6,45],[100,5],[100,0]],
  interstage:[[18,15],[26,15],[74,15],[82,14.4],[82,12.7,64],[18,12.7,70],[18,15]],
  stage2:[[15,0],[15,12],[20,12],[68,12,153],[73,8,66],[77,5,50],[88,8,73],[93,9],[93,7,36],[79,4],[79,0]],
  fairing:[[9,0],[12,4],[19,9],[30,13],[44,14.5],[87,14.5,177],[91,13.2,62],[91,0]],
  dragon:[[11,0],[12,5],[17,7.5],[26,8.4],[62,14],[67,14,54],[71,13],[93,13,157],[97,12],[97,0]],
  engine:[[10,0],[10,9,83],[20,9,55],[23,7],[30,7,155],[32,5.5,73],[47,5.3,77],[65,8.7,98],[85,14.5,111],[90,16,130],[91,16,50],[91,14.4,36],[77,11.1],[48,4.4],[43,0]],
  vacuum:[[6,0],[6,8,86],[15,8,55],[18,6],[24,6,155],[26,4.5,68],[35,4.4,75],[50,8,94],[74,15.2,107],[92,21,130],[94,21,50],[94,19.5,35],[74,13.8],[40,4],[40,0]]
};

const fins={
  stack:[[2,5,[[5.1,13],[8.6,18],[5.3,20]]],[2,6,[[5.3,31],[10.5,40],[5.6,41]]]],
  ship:[[2,7,[[8.1,24],[14,34],[9,36]]],[2,8,[[9.1,66],[17.5,89],[9,86]]]],
  booster:[[4,9,[[9,9],[13,13],[13,16],[9,15]]]],
  falcon:[[4,3,[[2.6,81],[5.2,95],[2.5,94]]]],
  stage1:[[4,5,[[5.3,81],[10,96],[5.5,94]]]],
  glenn:[[4,3.4,[[3.4,78],[7.2,90],[3.4,89]]]],
  shepard:[[4,6.6,[[6.5,80],[11,96],[7,93]]]],
  interstage:[[4,13.6,[[14.8,24],[21,29],[21,38],[14.8,37]]]]
};

const fullTurn=2*Math.PI;
const sectors=28;
const startAngle=.6;

function face(vertices,finish){
  const [a,b]=vertices, c=vertices.at(-1);
  const u=b.map((value,i)=>value-a[i]);
  const v=c.map((value,i)=>value-a[i]);
  const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const length=Math.hypot(...normal)||1;
  return {vertices,normal:normal.map(value=>value/length),finish};
}

function makeMesh(shape){
  const profile=profiles[shape]||profiles.falcon;
  const centre=(profile[0][0]+profile.at(-1)[0])/2;
  const rings=profile.map(([height,radius])=>Array.from({length:sectors},(_,i)=>{
    const angle=i*fullTurn/sectors;
    return [radius*Math.cos(angle),height-centre,radius*Math.sin(angle)];
  }));
  const faces=[];
  for(let row=0;row<rings.length-1;row++){
    for(let i=0;i<sectors;i++){
      const next=(i+1)%sectors;
      const upper=rings[row], lower=rings[row+1];
      const vertices=[upper[i],lower[i],lower[next],upper[next]];
      if(!profile[row][1])vertices.pop();
      if(!profile[row+1][1])vertices.splice(2,1);
      const finish=profile[row][2]??185;
      const heatShield=(shape==='ship'||shape==='stack') && profile[row][0]<(shape==='ship'?95:42) && i>=10 && i<24;
      faces.push(face(vertices,heatShield?66:finish));
    }
  }
  for(const [count,radius,outline] of fins[shape]||[]){
    for(let i=0;i<count;i++){
      const angle=(i+.35)*fullTurn/count;
      const cosine=Math.cos(angle), sine=Math.sin(angle);
      const sides=[-.65,.65].map(offset=>outline.map(([r,y])=>[
        Math.max(r,radius)*cosine-offset*sine,y-centre,Math.max(r,radius)*sine+offset*cosine
      ]));
      const [near,far]=sides;
      faces.push(face([...near].reverse(),119),face(far,119));
      for(let j=0;j<outline.length;j++){
        const next=(j+1)%outline.length;
        faces.push(face([near[j],near[next],far[next],far[j]],146));
      }
    }
  }
  return {faces,height:profile.at(-1)[0]-profile[0][0]};
}

function draw(context,mesh,width,height,angle){
  const cos=Math.cos(angle), sin=Math.sin(angle);
  const pitch=.12, up=Math.cos(pitch), forward=Math.sin(pitch);
  const camera=210;
  const scale=Math.min(height*.83/mesh.height,width/58);
  const rotate=([x,y,z])=>{
    const depth=x*sin+z*cos;
    return [x*cos-z*sin,y*up-depth*forward,y*forward+depth*up];
  };
  const polygons=[];
  for(const {vertices,normal,finish} of mesh.faces){
    const [nx,ny,nz]=rotate(normal);
    const points=vertices.map(rotate);
    const [x,y,z]=points[0];
    if(nx*x+ny*y+nz*(z-camera)>=0)continue;
    const light=Math.max(0,-nx*.52-ny*.48+nz*.7);
    const tone=Math.round(Math.min(241,finish*(.56+.73*light)));
    polygons.push({points,tone,depth:points.reduce((sum,point)=>sum+point[2],0)/points.length});
  }
  polygons.sort((a,b)=>a.depth-b.depth);
  context.clearRect(0,0,width,height);
  for(const {points,tone} of polygons){
    context.beginPath();
    points.forEach(([x,y,z],i)=>{
      const factor=scale*camera/(camera-z);
      context[i?'lineTo':'moveTo'](width/2+x*factor,height/2+y*factor);
    });
    context.closePath();
    context.fillStyle=context.strokeStyle=`rgb(${tone},${tone},${tone})`;
    context.lineWidth=.65;
    context.fill();
    context.stroke();
  }
}

export function useRotation(){
  const query='(prefers-reduced-motion: reduce)';
  const [paused,setPaused]=useState(()=>matchMedia(query).matches);
  useEffect(()=>{
    const preference=matchMedia(query);
    const change=event=>setPaused(event.matches);
    preference.addEventListener('change',change);
    return ()=>preference.removeEventListener('change',change);
  },[]);
  return [paused,setPaused];
}

export function Diagram({shape,paused}){
  const ref=useRef(null);
  const pose=useRef(startAngle);
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    const canvas=ref.current;
    const context=canvas.getContext('2d');
    if(!context)return;
    const mesh=makeMesh(shape);
    let frame=0, previous=0;
    const paint=()=>draw(context,mesh,canvas.width,canvas.height,pose.current);
    const resize=()=>{
      const ratio=Math.min(devicePixelRatio||1,2);
      canvas.width=Math.max(1,Math.round(canvas.clientWidth*ratio));
      canvas.height=Math.max(1,Math.round(canvas.clientHeight*ratio));
      paint();
    };
    const tick=now=>{
      if(!previous)previous=now;
      const elapsed=now-previous;
      if(elapsed>=32){
        pose.current=(pose.current+Math.min(elapsed,80)*fullTurn/12000)%fullTurn;
        previous=now;
        paint();
      }
      frame=requestAnimationFrame(tick);
    };
    const sizing=new ResizeObserver(resize);
    sizing.observe(canvas);
    resize();
    if(visible && !paused)frame=requestAnimationFrame(tick);
    return ()=>{sizing.disconnect();cancelAnimationFrame(frame);};
  },[shape,paused,visible]);
  return <canvas className="orbita-diagram" ref={ref} aria-hidden="true"/>;
}
