// One render pass during a drag. Outside a transition the actual img is displayed.
// Based on the liquid boundary interaction in React Bits' Liquid Drag.
export function makeLens(scene) {
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,failIfMajorPerformanceCaveat:true})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type)
  gl.shaderSource(s,source)
  gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
  gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec2 pos;
 varying vec2 uv;
 void main(){uv=pos*vec2(.5,-.5)+.5;gl_Position=vec4(pos,0.,1.);}
 `)
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec2 uv;
 uniform sampler2D beforeTex,afterTex;
 uniform vec2 scaleA,scaleB;
 uniform float t,dir,pivot;
 vec3 photo(sampler2D tex,vec2 scale,vec2 q,vec2 shift){
   vec2 p=(q-.5)*scale+.5;
   return vec3(texture2D(tex,p+shift).r,texture2D(tex,p).g,texture2D(tex,p-shift).b);
 }
 void main(){
   float dy=uv.y-pivot;
   float pulse=sin(3.14159*t);
   float curl=exp(-6.*dy*dy);
   float seam=1.-t+pulse*(.095-.18*curl+.025*sin(dy*7.+t*3.));
   float d=(uv.x-.5)*dir+.5-seam;
   float lens=pulse*exp(-abs(d)*10.);
   vec2 q=uv+vec2(dir*.068*sin(d*18.),dy*.32)*lens;
   vec2 split=vec2(.007*lens,0.);
   vec3 a=photo(beforeTex,scaleA,q+vec2(dir*.065*t,0.),split);
   vec3 b=photo(afterTex,scaleB,q-vec2(dir*.065*(1.-t),0.),-split);
   float rim=.4*exp(-abs(d)*185.)+.18*exp(-abs(d+.028)*100.);
   vec3 color=mix(a,b,smoothstep(-.007,.007,d));
   gl_FragColor=vec4(color+(rim+.05)*lens,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program)
 const quad=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,quad)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const pos=gl.getAttribLocation(program,'pos')
 gl.enableVertexAttribArray(pos)
 gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
 const uniform=name=>gl.getUniformLocation(program,name)
 const progress=uniform('t'),pivot=uniform('pivot')
 const tex=[gl.createTexture(),gl.createTexture()]
 canvas.hidden=true
 canvas.setAttribute('aria-hidden','true')
 scene.append(canvas)
 canvas.addEventListener('webglcontextlost',()=>canvas.hidden=true)
 return {
   start(a,b,dir){
     if(gl.isContextLost())return false
     const ratio=Math.min(1.5,devicePixelRatio,1950/scene.clientWidth)
     canvas.width=scene.clientWidth*ratio
     canvas.height=scene.clientHeight*ratio
     gl.viewport(0,0,canvas.width,canvas.height)
     gl.uniform1f(uniform('dir'),dir)
     ;[a,b].forEach((img,i)=>{
       const aspect=(canvas.width/canvas.height)/(img.naturalWidth/img.naturalHeight)
       gl.uniform2f(uniform(i?'scaleB':'scaleA'),Math.min(1,aspect),Math.min(1,1/aspect))
       gl.activeTexture(gl.TEXTURE0+i)
       gl.bindTexture(gl.TEXTURE_2D,tex[i])
       for(const prop of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,prop,gl.CLAMP_TO_EDGE)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
       gl.uniform1i(uniform(i?'afterTex':'beforeTex'),i)
     })
     return gl.getError()===gl.NO_ERROR
   },
   draw(t,y){
     gl.uniform1f(progress,t)
     gl.uniform1f(pivot,y)
     gl.drawArrays(gl.TRIANGLES,0,3)
     canvas.hidden=false
   },
   end(){canvas.hidden=true}
 }
}
