// The forest moves behind the sash. Condensation stays fixed to the pane.
export function weatheredGlass(material){
  const time={value:0};
  material.onBeforeCompile=shader=>{
    shader.uniforms.rainTime=time;
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
      #include <common>
      uniform float rainTime;
      float noiseCell(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float shower(vec2 p,float speed){
        p.x-=p.y*.095;
        p*=vec2(8.,1.4);
        float lane=noiseCell(vec2(floor(p.x),2.));
        p.y+=rainTime*speed*(.82+.36*lane)+lane*17.;
        float seed=noiseCell(floor(p));
        vec2 d=fract(p)-vec2(.19+.62*seed,.5);
        return smoothstep(.49,1.,seed)*(1.-smoothstep(.0,.105,abs(d.x)))
          *(1.-smoothstep(.0,.22,abs(d.y)));
      }
    `).replace('#include <map_fragment>',`
      vec2 uv=vMapUv;
      vec2 pane=(uv-.5)*vec2(6.48,8.54);
      // Parallax is strongest between the window and the distant clearing.
      vec2 view=clamp((cameraPosition.xy-vec2(0.,3.5))/max(12.,cameraPosition.z+18.62),vec2(-.42),vec2(.42));
      float distant=1.-smoothstep(.04,.44,abs(uv.x-.52));
      vec2 forest=vec2(.5,.546)+(uv-.5)*.84-view*mix(vec2(.068,.054),vec2(.175,.075),distant);
      vec2 grid=pane*4.8;
      float seed=noiseCell(floor(grid));
      vec2 bead=fract(grid)-vec2(.2+.6*seed,.18+.64*fract(17.*seed));
      bead.y*=.82;
      float r=length(bead);
      float wet=smoothstep(.43,.88,seed)*(1.-smoothstep(.038,.114,r));
      vec2 outside=pane-view*1.35;
      float streaks=.021*shower(outside,5.6)+.009*shower(outside*1.46+4.,6.8);
      // Drops collect, slip down the glass and leave a thin wet track.
      float lane=floor(pane.x*3.);
      float phase=noiseCell(vec2(lane,7.));
      float t=fract(rainTime*(.047+.067*phase)+phase*11.);
      float head=4.5-9.*t+.07*sin(t*34.+phase*23.);
      float dx=fract(pane.x*3.)-.18-.62*phase+.035*sin(pane.y*9.+phase*22.);
      float dy=pane.y-head;
      float slip=(1.-smoothstep(.025,.088,length(vec2(dx,dy*1.6))))*phase;
      float trail=(1.-smoothstep(0.,.04,abs(dx)))*smoothstep(0.,.06,dy)*(1.-smoothstep(.07,.88,dy))*phase;
      vec3 trees=texture2D(map,forest+wet*bead*.15+slip*vec2(dx,.035)).rgb;
      float edge=min(3.21-abs(pane.x),4.24-abs(pane.y));
      float bar=min(abs(pane.x)-.09,abs(pane.y+.63)-.105);
      float light=.48+.52*smoothstep(.0,.24,min(edge,bar));
      float glint=wet*(.026-.24*bead.y)+.034*slip+.006*trail;
      diffuseColor.rgb*=light*(trees+vec3(.62,.85,1.)*(glint+streaks+.0023));
    `);
  };
  return time;
}
