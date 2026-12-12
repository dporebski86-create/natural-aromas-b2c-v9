import {readFileSync,readdirSync} from "node:fs"
import {createHash} from "node:crypto"
const manifest=JSON.parse(readFileSync("docs/media.json","utf8"))
let errors=0
for(const [file,expected] of Object.entries(manifest)){
 try {
 const b=readFileSync('public/'+file)
 if(createHash("sha256").update(b).digest("hex")!==expected)throw Error('SHA-256')
 }catch(e){console.error(file,e.code||e.message);errors++}
}
console.log("Media V8:",Object.keys(manifest).length,"zmienione lub brakujące:",errors,"nowe:",readdirSync("public").filter(f=>!manifest[f]).length)
if(errors)process.exitCode=1
