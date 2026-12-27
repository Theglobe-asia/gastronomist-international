// Usage: node scripts/integrate.mjs "C:\\path\\to\\checkout" [--apply]
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const from=path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const manifest=JSON.parse(fs.readFileSync(path.join(from,'change-manifest.json'),'utf8'))
if(!process.argv[2])throw Error("Specify your existing Gastronomist checkout.")
const to=fs.realpathSync(process.argv[2])
if(to===from||!fs.existsSync(path.join(to,'.git')))throw Error('Extract separately. Target must be an existing Git checkout.')
const hash=p=>createHash("sha256").update(fs.readFileSync(p)).digest("hex")
const conflicts=[],changes=[]
for(const {file,base,sha256} of manifest.files){
 if(path.isAbsolute(file)||file.includes('..')||file.includes('\\'))throw Error('Unexpected path')
 const src=path.join(from,file),dst=path.join(to,file)
 let cur=dst
 while(cur!==to){
   if(fs.existsSync(cur)&&fs.lstatSync(cur).isSymbolicLink())throw Error("Symlink at "+cur)
   cur=path.dirname(cur)
 }
 if(hash(src)!==sha256)throw Error("Package changed: "+file)
 const actual=fs.existsSync(dst)?hash(dst):null
 if(actual===sha256)continue
 if(actual!==base)conflicts.push(file)
 else changes.push(file)
}
if(fs.existsSync(path.join(to,"change-manifest.json"))&&hash(path.join(to,"change-manifest.json"))!==hash(path.join(from,"change-manifest.json")))conflicts.push("change-manifest.json")
if(conflicts.length)throw Error("No changes made. These files differ from the supplied baseline: "+conflicts.join(", "))
console.log("Verified baseline. Files to copy:",changes.length)
if(process.argv[3]!=="--apply"){console.log("Preview only. Add --apply to copy.");process.exit(0)}
if(!changes.length&&fs.existsSync(path.join(to,"change-manifest.json")))process.exit(0)
const backup=fs.mkdtempSync(path.join(path.dirname(to),"GI-backup-"))
console.log("Backup directory:",backup)
const applied=[]
try{
 for(const file of [...changes,"change-manifest.json"]){
  const dst=path.join(to,file),old=path.join(backup,file)
  if(fs.existsSync(dst)){fs.mkdirSync(path.dirname(old),{recursive:true});fs.copyFileSync(dst,old)}
  fs.mkdirSync(path.dirname(dst),{recursive:true})
  applied.push(file)
  fs.copyFileSync(path.join(from,file),dst)
  if(hash(dst)!==hash(path.join(from,file)))throw Error("Copy verification failed: "+file)
 }
 fs.writeFileSync(path.join(backup,"paths.json"),JSON.stringify(applied,null,2))
 console.log("Installed and verified. No database, Git, or environment settings changed.")
}catch(error){
 for(const file of applied.reverse()){
  const old=path.join(backup,file),dst=path.join(to,file)
  if(fs.existsSync(old))fs.copyFileSync(old,dst)
  else fs.rmSync(dst,{force:true})
 }
 throw error
}
