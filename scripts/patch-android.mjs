// Ajusta el proyecto Android que genera "npx cap add android": íconos, textos del aviso de GPS, firma y versión.
import {readFileSync,writeFileSync,cpSync,rmSync,existsSync} from 'node:fs';
const res='android/app/src/main/res';
cpSync('android-res',res,{recursive:true});
rmSync(res+'/mipmap-anydpi-v26',{recursive:true,force:true});
// textos de la notificación fija del GPS
const sx=res+'/values/strings.xml';let s=readFileSync(sx,'utf8');
const add=`    <string name="capacitor_background_geolocation_notification_channel_name">Actividad con GPS</string>
    <string name="capacitor_background_geolocation_notification_icon">drawable/ic_stat_rumbo</string>
    <string name="capacitor_background_geolocation_notification_color">#5b5ef4</string>
</resources>`;
if(!s.includes('capacitor_background_geolocation_notification_icon'))s=s.replace('</resources>',add);
writeFileSync(sx,s);
// firma fija (para poder actualizar la app sin desinstalar) y número de versión
const gx='android/app/build.gradle';let g=readFileSync(gx,'utf8');
const run=parseInt(process.env.RUN_NUMBER||'1',10);
g=g.replace(/versionCode \d+/,'versionCode '+(100+run)).replace(/versionName "[^"]*"/,`versionName "4.${run}"`);
const pass=process.env.KEYSTORE_PASSWORD||'rumbo-lean-2026';
const ks=existsSync('keystore/rumbo-secret.p12')?'keystore/rumbo-secret.p12':'keystore/rumbo.p12';
if(!g.includes('signingConfigs')){
  g=g.replace(/android\s*\{/,`android {
    signingConfigs {
        rumbo {
            storeFile file("../../${ks}")
            storeType "pkcs12"
            storePassword "${pass}"
            keyAlias "rumbo"
            keyPassword "${pass}"
        }
    }`);
  g=g.replace(/buildTypes\s*\{\s*release\s*\{/,`buildTypes {
        release {
            signingConfig signingConfigs.rumbo`);
}
g=g.replace(/minifyEnabled true/g,'minifyEnabled false');
writeFileSync(gx,g);
// permisos para alarmas a la hora exacta
const mx='android/app/src/main/AndroidManifest.xml';let mf=readFileSync(mx,'utf8');
for(const perm of ['android.permission.SCHEDULE_EXACT_ALARM','android.permission.USE_EXACT_ALARM','android.permission.VIBRATE'])if(!mf.includes(perm))mf=mf.replace('</manifest>',`    <uses-permission android:name="${perm}" />\n</manifest>`);
writeFileSync(mx,mf);
console.log('android listo · versión 4.'+run);
