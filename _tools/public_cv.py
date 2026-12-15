"""Rebuild the two-page public CV with ReportLab and the site publication data."""
import json
from pathlib import Path
from html import escape
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph

base = Path(__file__).resolve().parents[1]
papers = {p['id']:p for p in json.loads((base / '_data/papers.json').read_text())}
fonts = Path('/System/Library/Fonts/Supplemental')
for key, name in [('Sans','Arial'),('Strong','Arial Bold'),('Display','Georgia')]:
    pdfmetrics.registerFont(TTFont(key, str(fonts / (name+'.ttf'))))
pdfmetrics.registerFontFamily('Sans',normal='Sans',bold='Strong')
c=canvas.Canvas(str(base/'files/Minghao_Liu_Public_CV.pdf'), pagesize=(612,792))
c.setAuthor('Minghao Liu')
c.setTitle('Minghao Liu | Research CV')
c.setSubject('Self-improving agents, language model reasoning, and world models')
ink='#142F37'
teal='#076658'
gray='#44565C'
pad=43
end=612-pad
home='https://mikelmh025.github.io/Minghao-web-page/'
def label(x,y,text,size=10,font='Sans',color=ink,url=None,right=False):
    width=pdfmetrics.stringWidth(text,font,size)
    if right:x-=width
    c.setFillColor(HexColor(color))
    c.setFont(font,size)
    c.drawString(x,y,text)
    if url:c.linkURL(url,(x,y-2,x+width,y+size),relative=0,thickness=0)
    return x+width
def line(y):
    c.setStrokeColor(HexColor('#BCD0CA'))
    c.setLineWidth(.65)
    c.line(pad,y,end,y)
def footer(num):
    line(40)
    label(pad,24,'Minghao Liu     /     Research CV',9,'Sans',gray)
    label(end,24,f'December 2026      /      {num} of 2',9,'Sans',gray,right=True)
    print('page',num,'content bottom',y)
    assert y>42
    c.showPage()
def para(text,size=10.45,lh=14.4,after=4,indent=0,weight='Sans',color=gray):
    global y
    p=Paragraph(text,ParagraphStyle('p',fontName=weight,fontSize=size,leading=lh,textColor=HexColor(color)))
    width,height=p.wrap(end-pad-indent,800)
    p.drawOn(c,pad+indent,y-height)
    y-=height+after
def section(title):
    global y
    y-=19
    label(pad,y,title,16,'Display',teal)
    line(y-6)
    y-=14
def role(org,job,time):
    global y
    y-=17
    x=label(pad,y,org,11.7,'Strong')
    label(x+10,y,job,10.6,'Sans',gray)
    label(end,y,time,9.7,'Sans',teal,right=True)
    y-=9
def point(text):
    label(pad,y-10,'•',11,'Strong',teal)
    para(text,indent=13)
label(pad,728,'Minghao Liu',35,'Display')
label(end,747,'SAN JOSE, CALIFORNIA',9,'Strong',teal,right=True)
label(end,728,'mh.liu.cs@gmail.com',10.5,'Sans',teal,'mailto:mh.liu.cs@gmail.com',True)
label(pad,704,'Research Scientist Manager at Accenture',13,'Strong')
x=pad
for title,url in [('Research website',home),('Google Scholar','https://scholar.google.com/citations?user=Th8DIfYAAAAJ&hl=en'),('GitHub','https://github.com/mikelmh025'),('LinkedIn','https://www.linkedin.com/in/minghao-liu-mliu40/')]:
    x=label(x,682,title,10.5,'Strong',teal,url)+20
y=669
para('I study how AI agents evaluate their own progress and decide what to try next. My research spans recursive self-improvement, language model reasoning, and world models for physical simulation.',11.2,15.3)
section('Research experience')
role('Accenture','Advanced AI · Research Scientist Manager','Jun 2025 - Present')
point('Lead a team studying self-improving agents and world modeling for physical AI. Chair the research committee.')
point('Developed a method for improving prompts and programs through pairwise comparisons. I am exploring reinforcement learning for agents that plan and run sequences of experiments.')
point('Co-developed Confidence Dynamic Gain, a training-free method for selecting answers. Across four models and four math benchmarks, average accuracy rose from 69.2% with majority voting to 74.6% (ICML 2026).')
point('Built simulation and synthetic data tools for vision-language-action agents. My current research explores how to control video world models and detect physical inconsistencies in generated scenes.')
role('Meta Reality Labs','Research Scientist Intern','Jun 2023 - Feb 2024  /  Jun 2024 - Feb 2025')
point('Studied skin appearance control in generative AI for 3D graphics using studio captures and everyday photos.')
point('Trained a diffusion model for 3D face generation conditioned on measured skin properties. Integrated it with a differentiable renderer to generate 2K surface maps (EGSR 2025).')
role('ByteDance','Research Intern','Summers 2021 and 2022')
point('Used generative AI to create editable 3D avatars from photos in 2021 (SIGGRAPH Asia 2022).')
point('Returned in 2022 to develop and test a neuro-symbolic tagging method for avatar generation with human raters (NeSy 2025). Collaborated with the team between internships and through December 2022.')
role('UC Santa Cruz','Graduate Student Researcher · VIS Lab','Sep 2019 - Jun 2025')
point('Studied differences in human and machine perception, generative image retrieval, and 3D vision. Worked with RGB images and LiDAR point clouds for driving scene understanding.')
section('Education')
role('University of California, Santa Cruz','','')
para('<b>PhD</b> in Computer Science and Engineering, 2025 · Advised by James Davis<br/><b>MS</b> in Computer Science, 2020<br/><b>BS</b> in Computer Science and <b>BA</b> in Business Management Economics, 2019',10.6,15)
section('Open-source research')
para('<link href="https://github.com/Accenture/CDG" color="#076658"><b>Confidence Dynamic Gain</b></link>   /   Code for comparing voting methods on language model reasoning tasks.',10.45,14.4,5)
para('<link href="https://github.com/mikelmh025/generative_ir" color="#076658"><b>GenIR</b></link>   /   Multi-round image retrieval with generative visual feedback.  <link href="https://visual-generative-ir.github.io/" color="#076658">Project page</link>',10.45)
footer(1)
label(pad,729,'Selected publications',25,'Display')
label(end,732,'Full list and project links',10,'Strong',teal,home+'pub/',True)
y=711
para('Paper titles link to the publications. An asterisk marks shared first authorship.',9.6,12)
def paper(key):
    global y
    p=papers[key]
    venue=p['venue']+' '+str(p['year'])
    if key=='survey': venue='ACM TIST · Accepted'
    label(pad,y-10,venue,9.5,'Strong',teal)
    y-=14
    title=escape(p['title'])
    if p['url']:title='<link href="'+p['url']+'">'+title+'</link>'
    para(title,10.65,13,1,weight='Strong',color=ink)
    names=p['authors'].split(', ')
    if len(names)>10:names=names[:5]+['et al.']
    people=', '.join(name+('*' if i<2 and p.get('role')=='Co-first author' else '') for i,name in enumerate(names))
    para(people.replace('Minghao Liu','<b>Minghao Liu</b>'),9.35,12,6)
for key in ['cdg','survey','genir','faces','perception','tags','avatar','duel','input']:
    paper(key)
section('Current manuscript')
para('<b>Reward-Free Evolving Agents via Pairwise Validator</b><br/>Minghao Liu, Yu Wang, Jiayu Wang, Wei Wei',10.25,13.6)
section('Teaching, service, and honors')
para('<b>Mentoring.</b> Co-taught CMPM 118 at UC Santa Cruz and mentored undergraduate teams studying mathematical reasoning and avatar annotation. One team received a campus research award in 2024.')
para('<b>Teaching.</b> Teaching assistant for AI, machine learning, computer graphics, and programming at UC Santa Cruz, 2020-2024.')
para('<b>Reviewing.</b> NeurIPS, ICML, ICLR, AAAI, CVPR, ECCV, SIGGRAPH, KDD, and The Web Conference.')
para('<b>Fellowship.</b> Dissertation-Year Fellowship, UC Santa Cruz, 2024-2025.')
footer(2)
c.save()
