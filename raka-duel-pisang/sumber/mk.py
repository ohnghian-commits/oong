s=open('../u/film.js').read()
def r(a,b):
    global s
    assert a in s,a[:80]; s=s.replace(a,b,1)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
r("import {buildKebun,sproutUbi,ubi} from './ubi.js';","import {buildKebunPisang} from './pisang.js';")
r("const world=buildWorld(sc);{","const world=buildWorld(sc),rig=buildKebunPisang(sc);{")
r("const rig=buildKebun(sc),","const ")
cut("// koin & bak mandi","// ---- pose dasar","")
cut("const PX=5,","const lerp=",open('shots.js').read()+"\n")
cut("function card(","function overlay","")
cut("function overlay(","function placeProps",open('over.js').read()+"\n")
cut("function placeProps","window.frame=",open('props.js').read()+"\n")
r("world.update(t);","world.update(t);window.CT=ct;"); r("l.shot=='b_shock'","l.shot=='b_crab'")
r("Math.abs(m.tb.x)>.25?","Math.abs(m.tb.x)>.25&&!cut.hadap?")
cut("  coins.forEach(","  ren.render(","")
r("T,tub}","T}")
r('function subtitle(t){','function subtitle(t,y0){');r('const y0=1385;','')
open('film.js','w').write(s)
