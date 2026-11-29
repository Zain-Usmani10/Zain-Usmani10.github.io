// Exports the project diagrams (the DG object in index.html) to tools/diagrams.json for the case study pages.
// Run after changing a diagram:  node tools/export_diagrams.js
const fs=require('fs'),path=require('path');
const s=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const a=s.indexOf("const BOX='"),b=s.indexOf('const DG={'),c=s.indexOf('\n};',b)+3;
const DG=new Function(s.slice(a,b)+s.slice(b,c)+';return DG')();
fs.writeFileSync(path.join(__dirname,'diagrams.json'),JSON.stringify(DG));
console.log('exported',Object.keys(DG).join(', '));
