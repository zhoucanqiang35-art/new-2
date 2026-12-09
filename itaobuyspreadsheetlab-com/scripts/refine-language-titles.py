import argparse,concurrent.futures,json,re,unicodedata
from pathlib import Path
from ctranslate2 import Translator
from sentencepiece import SentencePieceProcessor
parser=argparse.ArgumentParser(description='Re-translate titles that the first model copied.')
parser.add_argument('--model', type=Path, required=True)
parser.add_argument('--repo', type=Path, default=Path.cwd())
parser.add_argument('--output', type=Path, required=True)
args=parser.parse_args()
p=args.model
repo=args.repo
out=args.output
out.mkdir(parents=True,exist_ok=True)
model=Translator(str(p),device='cpu',compute_type='int8',inter_threads=3,intra_threads=2,max_queued_batches=3)
sp=SentencePieceProcessor(model_file=str(p/'sentencepiece.bpe.model'))
catalog={x['id']:x['name'] for x in json.loads((repo/'public/data/catalog.json').read_text())}
def norm(text):
 return ''.join(x for x in unicodedata.normalize('NFKC',text).casefold() if x.isalnum())
def improve(path):
 lang='zh' if path.stem=='zh-CN' else path.stem
 pack=json.loads(path.read_text())
 children={id:catalog[id] for id,title in pack['titles'].items() if title.split(' · ',1)[-1]==catalog[id] and ' · ' in title}
 needed={}
 for id, original in children.items():needed.setdefault(original,[]).append(id)
 encoded=[(src,['__en__',*sp.encode(src,out_type=str),'</s>']) for src in needed]
 encoded.sort(key=lambda x:len(x[1]))
 accepted=0
 for start in range(0,len(encoded),96):
  batch=encoded[start:start+96]
  if not batch:break
  results=model.translate_batch([x[1] for x in batch],target_prefix=[['__'+lang+'__']]*len(batch),beam_size=1,max_batch_size=96,max_decoding_length=min(50,max(18,int(max(len(x[1]) for x in batch)*1.65)+5)))
  for (source,_),result in zip(batch,results,strict=True):
   tokens=result.hypotheses[0]
   if tokens and tokens[0].startswith('__'):tokens=tokens[1:]
   name=' '.join(sp.decode(tokens).replace('▁',' ').split()).lstrip('-– ').strip()
   if not name or norm(source)==norm(name) or len(name)<max(4,len(source)//4):continue
   if not all(n in name for n in re.findall(r'\b\d{2,}\b',source)):continue
   for id in needed[source]:
    pack['titles'][id]=name
    accepted+=1
 for alias,id in {'Backpack':'7680131926','Graphic T-Shirt Collection':'7871821866'}.items():
  pack['ui'][alias]=pack['titles'][id]
 p_out=out/path.name
 p_out.write_text(json.dumps(pack,ensure_ascii=False,separators=(',',':'))+'\n')
 print(path.stem,accepted,'of',len(children),'improved',flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 list(pool.map(improve,sorted((repo/'public/locales').glob('*.json'), key=lambda p: p.stem in ('sv','de','da'))))
