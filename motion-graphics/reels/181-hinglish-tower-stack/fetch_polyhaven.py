import json,os,sys,subprocess
def get(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p): subprocess.check_call(['curl','-sf','-o',p,u])
MODELS = {'planter_pot_clay', 'potted_plant_01', 'potted_plant_04', 'brass_pot_02', 'vintage_day_bed'}
for a in sys.argv[2:]:
    d=json.loads(subprocess.check_output(['curl','-s','https://api.polyhaven.com/files/'+a])); r=sys.argv[1]
    if 'mtlx' not in d or 'Diffuse' not in d or a in MODELS:
        g=d['gltf'][r]['gltf']; get(g['url'],f'{a}/{a}.gltf')
        for k,v in g['include'].items(): get(v['url'],f'{a}/{k}')
    else:
        for m in ('Diffuse','Rough','nor_gl','Displacement'):
            if m in d: get(d[m][r]['jpg']['url'],f'{a}/{m}.jpg')
    print(a,'ok')
