// All positions use the treetop as the origin, with y increasing downwards.
function createParticles(canvas, points) {
  const {positions, colors, details, hearts, bursts} = points;
  const gl = window.THREE && (canvas.getContext('webgl2', {alpha:true,antialias:false})
    || canvas.getContext('webgl',{alpha:true,antialias:false}));
  if (!gl) return softwareParticles(canvas, points);

  const renderer = new THREE.WebGLRenderer({canvas, context:gl, alpha:true, antialias:false});
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,1,4000);
  camera.position.z=2000;
  const geometry = new THREE.BufferGeometry();
  for (const [name,array,size] of [
    ['position',positions,3], ['tint',colors,3], ['detail',details,4],
    ['heart',hearts,3], ['burst',bursts,3]
  ]) geometry.setAttribute(name,new THREE.Float32BufferAttribute(array,size));

  const uniforms={
    time:{value:0}, stepToHeart:{value:0}, unit:{value:1}, spread:{value:1}
  };
  const material = new THREE.ShaderMaterial({
    uniforms, premultipliedAlpha:true, transparent:true, depthWrite:false, depthTest:false,
    blending:THREE.AdditiveBlending,
    vertexShader:`
      attribute vec3 tint, heart, burst;
      attribute vec4 detail;
      uniform float stepToHeart, time, unit, spread;
      varying vec3 light;
      varying float kind;
      void main() {
        // Rotate the 3D tree, while the heart always faces the viewer.
        vec3 pos = (modelMatrix * vec4(position,1.)).xyz;
        float face = pos.z / max(1.,length(pos.xz));
        pos.y += pos.z*.17;
        float seed=detail.w;
        float p=clamp((stepToHeart-.14*seed)/.86,0.,1.);
        float phase=smoothstep(0.,1.,p);
        float blast=sin(3.14159265*phase);
        vec3 endPos = heart;
        endPos.xy = (endPos.xy-vec2(0.,322.))*(1.+.017*sin(3.1*time))+vec2(0.,322.);
        vec3 path = burst;
        path.xz = mat2(cos(phase*2.),sin(phase*2.),-sin(phase*2.),cos(phase*2.))*path.xz;
        path.x *= spread;
        pos=mix(pos,endPos,phase)+path*blast;
        pos.y+=blast*(phase-.5)*160.;
        pos.x *= 1.+pos.z*.00029;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos.x,-pos.y,pos.z,1.);

        kind=detail.z;
        float pulse=sin(seed*106.+time*(1.6+seed*3.));
        float a=detail.y*(.89+.25*pulse);
        if (kind==1.) a*=.11+1.15*smoothstep(-.05,.65,face);
        else a*=(kind==0.?1.12:.75)+.5*face;
        float heartAlpha=(.068+.72*step(.91,seed)+.87*step(2.,kind))*
                         (.21+.79*min(1.,abs(heart.x)/100.))*(1.+.42*pulse);
        float intensity=mix(a,heartAlpha,phase)*(1.+blast*.55);
        vec3 warm=mix(vec3(1.,.51,.13),vec3(1.,.97,.78),fract(seed*23.));
        light=mix(tint,warm,min(1.,phase+blast*.68))*intensity;
        float size=detail.x*(1.+.12*pulse+.00065*pos.z);
        size=mix(size,1.66+seed*1.24,phase);
        if(kind>=2.) size*=1.+.21*pulse;
        gl_PointSize=max(1.,size*unit*(kind==3.?10.:kind==2.?6.:1.42));
      }`,
    fragmentShader:`
      varying vec3 light;
      varying float kind;
      void main() {
        vec2 uv=abs(2.*gl_PointCoord-1.);
        float d=length(uv);
        float a=1.-smoothstep(.42,.99,d);
        if(kind>=2.) {
          a=(1.-smoothstep(.09,.23,d))+.58*exp(-4.9*d);
          if(kind==3.) a+=exp(-46.*min(uv.x,uv.y))*(1.-d);
        }
        gl_FragColor=vec4(light*max(0.,a),0.);
      }`
  });
  const cloud = new THREE.Points(geometry,material);
  cloud.frustumCulled=false;
  scene.add(cloud);
  canvas.dataset.renderer='three';
  return {
    resize(width,height,w,s,starY) {
      renderer.setSize(width,height,false);
      camera.left=-w/(2*s);
      camera.right=-camera.left;
      camera.top=starY/s;
      camera.bottom=(starY-1000)/s;
      camera.updateProjectionMatrix();
      uniforms.unit.value=height*s/1000;
      uniforms.spread.value=Math.min(1.65,w/s/1120);
    },
    render(t,p,angle) {
      cloud.rotation.y=angle;
      uniforms.time.value=t;
      uniforms.stepToHeart.value=p;
      renderer.render(scene,camera);
    }
  };
}

// For browsers with WebGL disabled, project a smaller sample of the same cloud.
function softwareParticles(canvas, points) {
  const ctx=canvas.getContext('2d');
  canvas.dataset.renderer='canvas';
  const samples=[];
  let spread, unit;
  for(let i=0;i<points.positions.length/3;i++) {
    const j=i*3,k=i*4;
    const kind=points.details[k+2];
    if (kind<2 && i%4!==0) continue;
    const hex=points.colors.slice(j,j+3).map(n=>Math.round(n*255).toString(16).padStart(2,'0')).join('');
    samples.push({j,k,kind,color:'#'+hex});
  }
  return {
    resize(width,height,w,s,starY) {
      canvas.width=width;
      canvas.height=height;
      unit=height*s/1000;
      spread=Math.min(1.65,w/s/1120);
      ctx.setTransform(unit,0,0,unit,width/2,starY*height/1000);
      ctx.globalCompositeOperation='lighter';
    },
    render(t,step,angle) {
      const {positions:xyz,hearts,bursts,details}=points;
      const c=Math.cos(angle),sn=Math.sin(angle);
      ctx.clearRect(-canvas.width/unit,-canvas.height/unit,2*canvas.width/unit,2*canvas.height/unit);
      for(const {j,k,kind,color} of samples) {
        const seed=details[k+3];
        const f=Math.min(1,Math.max(0,(step-seed*.14)/.86));
        const p=f*f*(3-2*f), blast=Math.sin(p*Math.PI);
        const z=xyz[j+2]*c-xyz[j]*sn;
        const x=(xyz[j]*c+xyz[j+2]*sn)*(1-p)+hearts[j]*p+bursts[j]*blast*spread;
        const y=(xyz[j+1]+.17*z)*(1-p)+hearts[j+1]*p+bursts[j+1]*blast;
        const pulse=.9+.29*Math.sin(106*seed+t*(1.6+seed*3));
        const size=details[k]*(kind>=2?1.35:1.72)*(1-.4*p);
        const alpha=details[k+1]*(z>0?1.22:kind===1?.08:.38);
        ctx.globalAlpha=Math.min(1,pulse*((1-p)*alpha+p*(.07+seed*.14)));
        ctx.fillStyle=p>.22?'#ffd583':color;
        ctx.fillRect(x-size*.5,y-size*.5,size,size);
        if(kind>=2) {
          ctx.globalAlpha*=.14;
          ctx.beginPath();
          ctx.arc(x,y,size*1.7,0,Math.PI*2);
          ctx.fill();
        }
      }
    }
  };
}
