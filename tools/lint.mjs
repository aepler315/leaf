// Refuses integer literals inside float vector constructors, the ANGLE/D3D trap that killed version 1.
export function lintGLSL(name,s){const bad=[];const re=/\b(vec[234]|mat[234])\s*\(/g;let m;
 while(m=re.exec(s)){let d=1,i=re.lastIndex,a='',args=[];for(;i<s.length&&d>0;i++){const c=s[i];if(c=='(')d++;if(c==')')d--;if(d==0)break;if(c==','&&d==1){args.push(a);a=''}else a+=c}args.push(a);
  if(args.some(x=>/^\s*-?\d+\s*$/.test(x)))bad.push(`${name}: ${m[1]}(${args.join(',')})`)}
 return bad}
