/* Cesium ion token storage — dependency-free so Settings and every
 * globe surface share one field without dragging the viewer in.
 * ONE free Community account, owner sign-up tap, token pasted in-app
 * only (never chat/code/GitHub), this device only, removable. */
export const ION_SIGNUP='https://cesium.com/ion/signup/';
const KEY='mti6_ion_token_v1';
export const loadIonToken=()=>{try{return localStorage.getItem(KEY)??'';}catch{return'';}};
export const saveIonToken=(t:string)=>{try{t?localStorage.setItem(KEY,t.trim()):localStorage.removeItem(KEY);}catch{/*noop*/}};
export const ionTokenSet=()=>loadIonToken().length>0;
/** Whole-token sanity: ion tokens are long JWTs; catch partial paste. */
export const validIonToken=(t:string)=>t.trim().length>=40&&!/\s/.test(t.trim());
