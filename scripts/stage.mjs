import {execFileSync} from "node:child_process"
import {readFileSync} from "node:fs"
import {createHash} from "node:crypto"
const git=(...args)=>execFileSync("git",args,{encoding:"utf8"})
if(git("rev-parse","--show-prefix").trim())throw Error("Run from the checkout root")
const {files}=JSON.parse(readFileSync("change-manifest.json","utf8"))
const stage=files.filter(f=>f.base!==f.sha256)
for(const f of stage){
 if(createHash("sha256").update(readFileSync(f.file)).digest("hex")!==f.sha256)throw Error("Review changed file before staging: "+f.file)
}
const paths=[...stage.map(f=>f.file),"change-manifest.json"]
if(git("diff","--cached","--name-only","-z").split("\0").some(v=>v&&!paths.includes(v)))throw Error("Unrelated staged files. Review the index before continuing.")
git("--literal-pathspecs","add","--",...paths)
console.log(git("diff","--cached","--stat"))
