// Pose les photos et les textes dans le film : ils multiplient le papier blanc
// filmé (encre, photo) ou recouvrent le support d'une dorure, avec le même flou
// que la caméra. Coins de chaque support : public/films/…/suivi.json
export const VERTEX = `attribute vec2 q;varying vec2 p;void main(){p=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0.,1.);}`

export const FRAGMENT = `precision highp float;varying vec2 p;uniform sampler2D v,ph,ca;uniform mat3 hp,hc;uniform vec2 b;uniform sampler2D pl,pm;uniform mat3 hs,ht;uniform vec4 sp;uniform float b2;
vec2 uv(mat3 h,vec2 q){vec3 r=h*vec3(q,1.);return r.xy/r.z;}
float box(vec2 u){return step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
float arche(vec2 u){vec2 w=vec2((u.x-.5)*1.6,(1.-u.y)*2.3);return w.y>1.5?1.-smoothstep(.774,.782,length(w-vec2(0.,1.5))):step(abs(w.x),.778)*step(0.,w.y);}
void main(){vec3 c=texture2D(v,p).rgb;vec2 k=uv(hc,p),a=uv(hp,p);if(sp.w>1.5){vec2 u0=uv(hs,p),u1=uv(ht,p);vec3 q=vec3(0.),w=vec3(0.);float co=0.;vec2 e=vec2(.068,.056);
for(int i=0;i<40;i++){float f=float(i),r=sqrt((f+.5)/40.);vec2 d=vec2(cos(f*2.39996)/sp.x,sin(f*2.39996)/sp.y),a=u0+r*sp.z*d,h=u1+r*b2*d;
q+=mix(vec3(1.),min(vec3(1.),texture2D(pl,a,log2(1.+sp.z*70.)-.5).rgb*1.12),box(a));w+=mix(vec3(1.),min(vec3(1.),texture2D(pm,h,log2(1.+b2*70.)-.5).rgb*1.12),box(h));co+=box((h+e)/(1.+2.*e));}
c*=mix(q/40.,vec3(1.),co/40.)*w/40.;gl_FragColor=vec4(c,1.);return;}
if(sp.x>0.){vec2 u0=uv(hs,p);if(u0.x>-.15&&u0.x<1.15&&u0.y>-.15&&u0.y<1.15){float z=log2(1.+sp.z*70.);vec3 q=vec3(0.);for(int i=0;i<40;i++){float f=float(i),r=sqrt((f+.5)/40.)*sp.z;vec2 u=u0+r*vec2(cos(f*2.39996)/sp.x,sin(f*2.39996)/sp.y);q+=mix(vec3(1.),texture2D(pl,u,z).rgb,box(u));}q/=40.;
if(sp.w<.5)c*=q;else{float a=1.-q.r,l=dot(c,vec3(.5,.3,.2));float g=.86+.14*sin(p.x*9.+p.y*5.+u0.x*4.);c=mix(c,vec3(1.,.76,.43)*clamp(.62+l*1.8,0.,1.05)*g*min(1.,l*38.),a);}}
gl_FragColor=vec4(c,1.);return;}
vec3 m=vec3(0.),n=vec3(0.);float cov=0.;
if(k.x>-.1&&k.x<1.1&&k.y>-.15&&k.y<1.15){if(b.y<.0004){cov=box(k);m=mix(vec3(1.),texture2D(ca,k,-.6).rgb,cov);}else{float z=log2(1.+b.y*90.)-.6;for(int i=0;i<40;i++){float f=float(i),r=sqrt((f+.5)/40.)*b.y;vec2 u=k+r*vec2(cos(f*2.39996)/1.9,sin(f*2.39996)/1.02);float o=box(u);cov+=o;m+=mix(vec3(1.),texture2D(ca,u,z).rgb,o);}m/=40.;cov/=40.;}}else m=vec3(1.);
if(cov<.99&&a.x>-.1&&a.x<1.1&&a.y>-.1&&a.y<1.1){if(b.x<.0004){vec3 t=texture2D(ph,a,-.8).rgb,g=texture2D(ph,a,1.3).rgb;t=clamp(t+.45*(t-g),0.,1.);n=mix(vec3(1.),t*1.16,arche(a));}else{float z=log2(1.+b.x*90.)-.6;for(int i=0;i<40;i++){float f=float(i),r=sqrt((f+.5)/40.)*b.x;vec2 u=a+r*vec2(cos(f*2.39996)/1.6,sin(f*2.39996)/2.3);n+=mix(vec3(1.),texture2D(ph,u,z).rgb*1.16,arche(u));}n/=40.;}}else n=vec3(1.);
c*=m*mix(n,vec3(1.),cov);
gl_FragColor=vec4(c,1.);}`
