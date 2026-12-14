import re,json,subprocess
s=open('docs/math-lab-specification.md').read()
out={}
for section in re.split(r'^## (?=\d+\.)',s,flags=re.M)[1:]:
 n=int(section.split('.')[0])
 eq=[]
 for expr in re.findall(r'\$\$(.*?)\$\$',section):
  expr=expr.replace(r'\frac12',r'\frac{1}{2}')
  html=subprocess.check_output(['pandoc','-f','markdown','-t','html','--mathml','--wrap=none'],input='$$'+expr+'$$',text=True)
  assert '<math' in html,expr
  block=re.sub('<annotation.*?</annotation>','',html.strip()[3:-4])
  # Use short labels and separate the range to fit narrow screens.
  if n==11 and "Total filtration" in block:
   block=block.replace(" filtration","")
  if n==12:
   block=block.replace('<mo>,</mo><mspace width="2.0em"></mspace>', '</mrow></semantics></math><math display="block"><semantics><mrow>')
  eq.append(block)
 if eq:out[n]=eq
print({k:len(v) for k,v in out.items()})
open('math/equations.js','w').write('// Native MathML compiled with Pandoc from docs/math-lab-specification.md\nexport const equations='+json.dumps(out,ensure_ascii=False,indent=2))
