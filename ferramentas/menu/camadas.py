"""Camadas em SVG: mata longe e mata perto (ladrilho sem emenda), poste do teleférico, selo pendurado, lanterna, esteio com corda sagrada.
uso: python3 camadas.py ../../assets/menu"""
import sys,math,random
o=sys.argv[1]; g=lambda n,t:open(f'{o}/{n}.svg','w').write(t.replace('\n',''))
def faixa(nome,W,H,cor,luz,base,copas,rmin,rmax,sem):
    r=random.Random(sem); C=[]
    for i in range(copas):
        x=(i+r.random()*.7)*W/copas; R=rmin+r.random()*(rmax-rmin); C.append((x,H-base*(.55+.45*r.random()),R))
    def folha(x,y,R,k=1):
        n=11; p=[]
        for i in range(n):
            a=2*math.pi*i/n; q=R*(.92+.16*r.random()); p.append((x+math.cos(a)*q,y+math.sin(a)*q*.82))
        d=f'M{p[0][0]:.0f} {p[0][1]:.0f}'
        for i in range(n):
            a,b=p[i],p[(i+1)%n]; mx,my=(a[0]+b[0])/2-x,(a[1]+b[1])/2-y; d+=f'Q{x+mx*1.28:.0f} {y+my*1.28:.0f} {b[0]:.0f} {b[1]:.0f}'
        return d
    T='';L=''
    for x,y,R in C:
        for dx in (-W,0,W):
            if -R*1.4<x+dx<W+R*1.4:
                st=r.getstate(); r.seed(int(x*7)); T+=folha(x+dx,y,R); r.setstate(st)
                L+=f'M{x+dx-R*.72:.0f} {y-R*.2:.0f}q{R*.12:.0f} {-R*.5:.0f} {R*.62:.0f} {-R*.58:.0f}'
    g(nome,f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><path fill="{cor}" d="{T}M0 {H-base*.6:.0f}H{W}V{H}H0Z"/><path fill="none" stroke="{luz}" stroke-width="{3 if H<170 else 5}" stroke-linecap="round" d="{L}"/></svg>')
faixa('fora-longe',1040,150,'#28453f','#e8a04c',62,17,30,52,5)
faixa('fora-perto',1300,190,'#131a1d','#b85a26',64,11,54,92,9)
T='#120b12'
g('poste',f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 570"><g fill="#1a1318"><path d="M72 40h36l9 530H63z"/><path d="M8 74l164-10v22L8 98z"/><path d="M30 110l50 62-10 8-52-64zM150 104l-48 66 10 8 50-68z"/></g>
<circle cx="24" cy="70" r="16" fill="#3a2023" stroke="#1a1318" stroke-width="6"/><circle cx="156" cy="62" r="16" fill="#3a2023" stroke="#1a1318" stroke-width="6"/><path fill="#c23a1e" d="M66 250h48l2 34H65z"/><path fill="#ffb765" d="M72 40h7l-6 530h-9z" opacity=".55"/></svg>''')
g('selo',f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 200"><path d="M30 0V52" stroke="{T}" stroke-width="7"/><path d="M30 0V52" stroke="#e8c98a" stroke-width="3"/><path d="M22 46h16v10H22z" fill="#c0262c" stroke="{T}" stroke-width="3"/>
<path d="M9 56L50 54 53 188 44 184 34 191 22 185 8 190Z" fill="#ecd9ae" stroke="{T}" stroke-width="4" stroke-linejoin="round"/><path d="M41 55l9-1 3 134-9-4z" fill="#c79a5c"/><path d="M16 66h27M16 176h26" stroke="#b3261e" stroke-width="3"/>
<g fill="none" stroke="#b3261e" stroke-linecap="round"><path stroke-width="6" d="M29 76v28M18 88h23M21 104l17-3"/><path stroke-width="5" d="M29 116q-13 9-3 18t4 19-5 15M20 124h18M19 146h20"/></g></svg>''')
g('lanterna',f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 330"><defs><radialGradient id="l"><stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#ffc765"/><stop offset="1" stop-color="#f08a2c"/></radialGradient></defs>
<path d="M80 0V70" stroke="{T}" stroke-width="6"/><path d="M52 82Q14 120 14 168T52 256H108Q146 216 146 168T108 82Z" fill="url(#l)" stroke="{T}" stroke-width="6"/><path d="M33 104Q80 116 127 104M20 134Q80 148 140 134M14 168Q80 184 146 168M20 204Q80 220 140 204M33 234Q80 248 127 234" fill="none" stroke="#a8521c" stroke-width="3"/>
<path d="M46 66h68v20H46zM46 252h68v18H46z" fill="#2a1a20" stroke="{T}" stroke-width="4"/><path d="M80 270v18" stroke="#c0262c" stroke-width="5"/><path d="M72 286h16l5 40H67z" fill="#c0262c" stroke="{T}" stroke-width="3"/><path d="M85 128l15 4-24 82-16-5zM108 130l15 5-26 80-14-6z" fill="#7a1b14" transform="translate(-9 0)"/></svg>''')
# esteio da frente, com corda sagrada e papéis
z=''.join(f'<path d="M{x} {y}l26 4-6 34 20 5-8 36 18 4-10 44-20-6 6-28-19-5 7-32-19-6z" fill="#f3e6c8" stroke="{T}" stroke-width="4" stroke-linejoin="round"/>' for x,y in ((40,470),(112,476)))
c=''.join(f'<path d="M{8+i*27} 432q26 4 22 42" fill="none" stroke="#8a5f2a" stroke-width="5"/>' for i in range(7))
g('esteio',f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 1200" preserveAspectRatio="xMidYMid slice"><path d="M22 -10H188L196 1210H12Z" fill="#6b211b" stroke="{T}" stroke-width="9"/><path d="M22 0H66L58 1200H14Z" fill="#c8431f"/><path d="M22 0H34L26 1200H15Z" fill="#ff9a4a"/>
<path d="M150 0q-8 300 4 620t-6 580M112 0q10 260-2 480t8 720M88 80q8 120-2 240" fill="none" stroke="#3f1214" stroke-width="5" opacity=".75"/><path d="M12 1010H198L202 1210H8Z" fill="#241722" stroke="{T}" stroke-width="7"/>
{z}<path d="M4 430Q105 462 206 430V474Q105 508 4 474Z" fill="#d8b060" stroke="{T}" stroke-width="7"/>{c}</svg>''')
