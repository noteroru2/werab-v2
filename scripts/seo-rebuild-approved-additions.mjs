/**
 * Staging-only, EXACT additive page-copy guard.
 * Used to validate owner-authorized FieldInspectionCases blocks while keeping
 * the original P0/P3 production approval hashes immutable.
 * Never use to waive unrelated changes, redirects, or original content mutations.
 */
import crypto from 'node:crypto';
const authorized = new Map([
  ['/','home'],
  ['/รับซื้อโน๊ตบุ๊ค/','notebook'],
  ['/รับซื้อคอม/','pc'],
  ['/รับซื้อแมคบุ๊ค/','macbook'],
  ['/รับซื้อไอโฟน/','iphone'],
  ['/รับซื้อไอแพด/','ipad'],
  ['/รับซื้อกล้อง/','camera']
]);
function sha(s) { return crypto.createHash('sha256').update(String(s).replace(/\r\n/g,'\n').replace(/\r/g,'\n')).digest('hex'); }
function removeOnce(source, needle) {
  if(source.split(needle).length!==2) return null;
  return source.replace(needle,'');
}
export function isApprovedStagingAddition(route, currentSource, baselineSha) {
  if(process.env.SEO_REBUILD_STAGING!=='1'&&!exactLive84(route,currentSource)) return false;
  const topic=authorized.get(route);
  if(!topic || !baselineSha) return false;
  const line="import FieldInspectionCases from '../components/FieldInspectionCases.astro';\n";
  const marker='  <FieldInspectionCases topic="'+topic+'" />\n\n';
  const withoutImport=removeOnce(currentSource,line);
  if(withoutImport===null)return false;
  const original=removeOnce(withoutImport,marker);
  return original!==null && sha(original)===baselineSha;
}
export const STAGING_BATCH1_ROUTES = Object.freeze([...authorized.keys()]);

// These six exact category files are already live. Require both the live snapshot
// and the immutable original baseline with the single reviewed insertion removed.
const live84={
  "/รับซื้อโน๊ตบุ๊ค/": "1753ab7721018f4ed506aa75fe1b8671b7dc4abfe0292727a1a6652a31fb342f",
  "/รับซื้อคอม/": "42f890ea14b06d003f9de3b50d285ce2a44e0ee520826653525dbff937d2c0e5",
  "/รับซื้อแมคบุ๊ค/": "cf0e53ab0061d44af5a57245c5ec58886715e385413631f46885fcee9bd19cd6",
  "/รับซื้อไอโฟน/": "9c7caaa12da4e6849ce5c497aa8941b5ca50f2f4958f99d578d6cfd65b576cb4",
  "/รับซื้อไอแพด/": "2946dea629d7f7e9c387e7e6de0688b218c51267d91935ceedc5e3754e6a827a",
  "/รับซื้อกล้อง/": "2115fbfc058bb8fb5f56b3f4573645d79937e89575b39effc7161a20f30f309a"
};
export function exactLive84(route,src){
 return Object.hasOwn(live84,route)&&sha(src)===live84[route];
}
