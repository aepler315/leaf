import ctypes,sys,glob
d=ctypes.WinDLL('d3dcompiler_47.dll');
class Blob(ctypes.Structure): pass
def vt(p,i,rt,*at):
    vtbl=ctypes.cast(p,ctypes.POINTER(ctypes.POINTER(ctypes.c_void_p)))[0]
    return ctypes.WINFUNCTYPE(rt,ctypes.c_void_p,*at)(vtbl[i])
def text(p):
    if not p: return ''
    ptr=vt(p,3,ctypes.c_void_p)(p); n=vt(p,4,ctypes.c_size_t)(p)
    return ctypes.string_at(ptr,n).decode('latin1')
def comp(src,entry=b'main',flags=0,target=b'ps_5_0'):
    code=ctypes.c_void_p();err=ctypes.c_void_p();s=src.encode()
    hr=d.D3DCompile(s,ctypes.c_size_t(len(s)),None,None,None,entry,target,flags,0,ctypes.byref(code),ctypes.byref(err))
    return hr&0xffffffff,text(err.value)
import re
for f in sorted(glob.glob('hlsl/*.hlsl')):
    s=open(f).read()
    # find entry
    if 'PS_OUTPUT main' not in s and 'main(' not in s: print(f,'no main'); 
    # ANGLE's dynamic step replaces the output struct/entry; stub it the same way
    s2=s.replace('@@ PIXEL OUTPUT @@','struct PS_OUTPUT{float4 c:SV_TARGET0;};PS_OUTPUT generateOutput(){PS_OUTPUT o;o.c=out_o;return o;}').replace('@@ MAIN PROLOGUE @@','').replace('@@ PIXEL MAIN PARAMETERS @@','')
    hr,e=comp(s2,flags=(1<<12)|(1<<15)*0)
    print(f,hex(hr),e[:900]);print()
