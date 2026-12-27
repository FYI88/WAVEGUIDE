/* Display-only CW playback. No values are written to the FDTD fields. */
window.wgCWMath=Object.freeze({
 fit(current,previous,theta,delta){
  const cd=Math.cos(delta),sd=Math.sin(delta);
  if(Math.abs(sd)<.45)return null;
  const c=Math.cos(theta),s=Math.sin(theta),a=new Float32Array(current.length),b=new Float32Array(current.length);
  let peak=0;
  for(let k=0;k<current.length;k++){
   const x=current[k],q=(x*cd-previous[k])/sd;
   a[k]=x*c-q*s;b[k]=x*s+q*c;
   peak=Math.max(peak,Math.hypot(a[k],b[k]));
  }
  return {a,b,peak};
 }
});
