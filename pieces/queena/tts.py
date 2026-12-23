"""Edge TTS takes for the queena piece (Indonesian voices). usage: python3 tts.py pieces/queena [id1,id2]"""
import asyncio, json, os, sys
import edge_tts

piece = sys.argv[1]
only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
sp = os.path.join(piece, 'voice', 'script.json')
S = json.load(open(sp, encoding='utf-8'))
vdir = os.path.join(piece, 'voice')
os.makedirs(vdir, exist_ok=True)

async def main():
    for L in S['lines']:
        if only and L['id'] not in only:
            continue
        out = os.path.join(vdir, L['id'] + '.mp3')
        com = edge_tts.Communicate(L['text'], L.get('voice', 'id-ID-GadisNeural'),
                                   rate=L.get('rate', '+0%'), pitch=L.get('pitch', '+0Hz'),
                                   volume=L.get('volume', '+0%'))
        await com.save(out)
        L['file'] = L['id'] + '.mp3'
        print('tts', L['id'], os.path.getsize(out), flush=True)

asyncio.run(main())
json.dump(S, open(sp, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
