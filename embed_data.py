import json, sys
src, tpl, out = sys.argv[1:4]
d = json.load(open(src))
def r(a, n=3): return [round(v, n) for v in a]
sess = []
for s in d['sessions']:
    shots = []
    for h in s['shots']:
        shots.append({k: h[k] for k in ['pk','score','angle','problem','trigger_hold','trigger_pull','split','hold_index','pull_index','shot_index','sample_rate','deleted']}
                     | {'pitch': r(h['pitch']), 'yaw': r(h['yaw']),
                        'absolute_pitch': r(h.get('absolute_pitch', [])), 'absolute_roll': r(h.get('absolute_roll', []))})
    sess.append({k: s[k] for k in ['pk','date','time_stamp','drill_name','fire_type_display','gun_type_display','average_score','time_display','shot_count','notes','deleted']} | {'shots': shots})
html = open(tpl, encoding='utf-8').read().replace('/*__DATA__*/null', json.dumps({'sessions': sess}, separators=(',', ':')))
open(out, 'w', encoding='utf-8').write(html)
print(len(html))
