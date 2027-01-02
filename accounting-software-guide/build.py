import pathlib,subprocess
D=pathlib.Path(__file__).resolve().parent
face=''.join(f"@font-face{{font-family:P{s[0]};font-weight:{w};src:url(fonts/ibm-plex-sans-arabic-{s}-{w}-normal.woff2)}}" for w in(400,600,700) for s in('arabic','latin'))
b=lambda s:f'<bdi>{s}</bdi>'
L=[
("دفتر الديون والصندوق","مين إلو، مين عليه، وكم في بالصندوق",
 "بديل الدفتر الورقي. بتسجّل كل عملية قبض أو دفع أو دين باسم الشخص، والبرنامج بيحسبلك الرصيد.",
 "بقالية صغيرة، ورشة، شغل فردي",
 ["حساب لكل زبون ومورد","مقبوضات ومدفوعات","رصيد الصندوق اليومي","كشف حساب بينبعت للزبون"],
 "ما بيقلك قدّيش ربحت، ولا شو ضل عندك بضاعة.","تطبيقات دفتر الديون عالموبايل"),
("جداول إكسل","نفس الدفتر، بس بحسابات وتقارير على كيفك",
 "ملف فيه مبيعات ومصاريف ومعادلات. مرن ورخيص، بس كل شي معتمد على اللي عم يعبّي الملف.",
 "مشروع ناشئ، عدد عمليات قليل، شخص واحد عم يسجّل",
 ["جدول دخل ومصروف","مجاميع وفلترة","رسوم بيانية بسيطة","نماذج جاهزة أو تفصيل"],
 "غلطة بمعادلة وحدة بتخرّب الأرقام، وصعب تعرف مين عدّل وشو عدّل.",b("Microsoft Excel")+"، "+b("Google Sheets")),
("برنامج فواتير ومصاريف","شو بعت خدمات، مين دفع، ومين لسا",
 "بيطلّع فواتير وعروض أسعار مرتبة باسم شركتك، وبيتابع المدفوع والمتأخر، وبيسجّل المصاريف.",
 "مستقلين، مكاتب خدمات، وكالات تصميم وتسويق",
 ["فواتير وعروض أسعار","متابعة الدفعات المتأخرة","تصنيف المصاريف","تقرير دخل مبسّط"],
 "المخزون فيه ضعيف أو مو موجود، فما بيناسب محل بيبيع بضاعة.",b("Zoho Invoice")+"، "+b("Invoice Ninja")),
("نقطة بيع ومخزون","شو انباع، شو ضل، وكم ربح كل مادة",
 "شاشة كاشير مع باركود، وكل بيعة بتنقص من المخزون لحالها. هاد أكتر شي بيقصده صاحب المحل لما يقول «برنامج محاسبة».",
 "سوبرماركت، ألبسة، صيدلية، مطعم، مستودع",
 ["بيع سريع وباركود","مشتريات وموردين","جرد وتنبيه نقص","ربح المادة وإغلاق الوردية"],
 "بيعطيك ربح البيع، بس مو دايماً ميزانية كاملة بيعتمدها المحاسب.",b("Loyverse")+"، "+b("Odoo POS")),
("محاسبة كاملة بالقيد المزدوج","الوضع المالي الحقيقي للشركة كلها",
 "كل عملية إلها طرفين، مدين ودائن، وهيك الحسابات بتضل متوازنة وبيطلع منها تقارير مالية نظامية.",
 "شركة عندها محاسب، أو شركاء، أو التزامات ضريبية",
 ["شجرة حسابات وقيود يومية","ميزان مراجعة","قائمة دخل وميزانية","أصول ثابتة واستهلاك","مراكز كلفة وعملات"],
 "بدّه حدا بيفهم محاسبة. بلا محاسب، التقارير ممكن تطلع غلط بدون ما تنتبه.","الأمين، "+b("QuickBooks")+"، "+b("Xero")+"، "+b("GnuCash")),
("نظام إدارة متكامل "+b("ERP"),"كل أقسام الشركة على نفس الأرقام",
 "المحاسبة بتصير قسم من نظام أكبر. لما المستودع يستلم بضاعة أو الموارد البشرية تصرف راتب، القيد بيتسجّل لحاله.",
 "شركة متوسطة، عدة فروع، مصنع، شركة توزيع",
 ["مبيعات ومشتريات ومستودعات","رواتب وموارد بشرية","تصنيع وكلفة إنتاج","صلاحيات وموافقات","تقارير لكل فرع"],
 "التركيب مشروع لحاله: تحليل ونقل بيانات وتدريب، وبياخد وقت من كل الأقسام.",b("Odoo")+"، "+b("ERPNext")+"، "+b("Dynamics 365 Business Central")),
(b("ERP")+" للمؤسسات الكبرى","مجموعة شركات بعدة دول وقوانين",
 "بيجمع حسابات شركات كتيرة بتقرير واحد، مع عملات وضرايب ومعايير محاسبية مختلفة ورقابة صارمة على كل حركة.",
 "مجموعات قابضة، بنوك، اتصالات، مصانع ضخمة",
 ["توحيد القوائم المالية","عدة معايير محاسبية","تدقيق ورقابة داخلية","تخطيط وموازنات","تكامل مع أنظمة تانية"],
 "كلفته عالية كتير، وبدّه فريق مختص للتركيب وللتشغيل بعده.",b("SAP S/4HANA")+"، "+b("Oracle Fusion Cloud ERP")),
]
def lv(i,x):
    t,q,d,w,f,c,e=x
    return f'''<section class=lv><div class=n>{i}</div><div><h2>{t}</h2><p class=q>{q}</p><p>{d}</p>
<div class=g><div><h3>شو فيه</h3><ul>{''.join(f"<li>{a}</li>" for a in f)}</ul></div>
<div><h3>لمين</h3><p>{w}</p><h3>أمثلة</h3><p>{e}</p></div></div><p class=c><b>انتبه:</b> {c}</p></div></section>'''
lad=''.join(f'<li style="margin-inline-end:{(7-i)*13}mm"><b>{i}</b><span>{x[0]}</span></li>' for i,x in enumerate(L,1))
Y,N,P='<td class=y>نعم</td>','<td class=no>لا</td>','<td class=p>جزئي</td>'
rows=[("دفتر الديون","YNNNN"),("إكسل","PPPPN"),("فواتير ومصاريف","YYNPN"),("نقطة بيع ومخزون","YYYPP"),("محاسبة كاملة","YYPYP"),("ERP متكامل","YYYYY"),("ERP مؤسسات","YYYYY")]
m=dict(Y=Y,N=N,P=P)
tab=''.join(f'<tr><td class=i>{i}</td><th>{n}</th>{"".join(m[k] for k in v)}</tr>' for i,(n,v) in enumerate(rows,1))
ch=[("بدي بس أعرف مين عليه مصاري",1),("شغلي خدمات وبدي فواتير مرتبة",3),("عندي محل وبضاعة وكاشير",4),("عندي محاسب أو شركاء وبدي ميزانية",5),("عندي فروع وأقسام ورواتب وتصنيع",6),("عندي مجموعة شركات بأكتر من دولة",7)]
chs=''.join(f'<tr><th>{a}</th><td>المستوى {n}</td></tr>' for a,n in ch)
css=face+'''
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:400 11pt/1.75 Pl,Pa;color:#1c2b2a;print-color-adjust:exact}
.pg{width:210mm;height:297mm;padding:17mm 18mm 20mm;position:relative;break-after:page;overflow:hidden}.pg:last-child{break-after:auto}
.pg footer{position:absolute;bottom:9mm;inset-inline:18mm;font-size:8.5pt;color:#5d6d6b;display:flex;justify-content:space-between}
h1{font-size:33pt;line-height:1.35;font-weight:700;color:#0d4f4a}.in{font-size:13pt;margin:5mm 0 11mm;max-width:150mm}
.ld{padding:0;list-style:none;display:flex;flex-direction:column-reverse;gap:2.6mm}
.ld li{background:#e3efec;display:flex;align-items:center;gap:5mm;padding:3.3mm 5mm;font-weight:600;font-size:13pt;border-radius:2mm}
.ld b{font-size:17pt;color:#0d4f4a;width:7mm}.ld li:nth-child(4){background:#0d4f4a;color:#fff}.ld li:nth-child(4) b{color:#fff}
.nt{margin-top:9mm}
.lv{display:grid;grid-template-columns:17mm 1fr;height:84mm;border-top:.4mm solid #0d4f4a;padding-top:4mm}
.two .lv{height:126mm;padding-top:7mm;font-size:12pt}.two .lv h2{font-size:21pt}
.n{font-size:34pt;line-height:1;font-weight:700;color:#0d4f4a}
h2{font-size:17pt;line-height:1.4;font-weight:700;color:#0d4f4a}.q{font-weight:600;margin-bottom:1.5mm}
.g{display:grid;grid-template-columns:1fr 1fr;gap:8mm;margin:2.5mm 0}h3{font-size:10pt;color:#0d4f4a;font-weight:700}
.two .g{margin:5mm 0}.two h3{font-size:11.5pt}
ul{padding-inline-start:5mm}li::marker{color:#0d4f4a}.c{background:#fbf0dc;padding:1.5mm 4mm;border-radius:1.5mm}
table{border-collapse:collapse;width:100%;margin:3mm 0 6mm}td,th{padding:1.8mm 2mm;text-align:start;border-bottom:.2mm solid #c5d5d2;font-size:10.5pt}
thead th{color:#0d4f4a;border-bottom:.5mm solid #0d4f4a}.i{color:#0d4f4a;font-weight:700}.y{font-weight:700;color:#0d4f4a}.no{color:#6e7a79}.p{color:#8a5a00}
ol{padding-inline-start:6mm;margin-top:3mm}ol li{margin-bottom:1.3mm}'''
def pg(n,h,c=''):return f'<div class="pg {c}">{h}<footer><span>أنواع برامج المحاسبة</span><span>{n}</span></footer></div>'
body=pg(1,f'''<h1>أنواع برامج المحاسبة<br>من أبسط شي لأعقد شي</h1><p class=in>سبع مستويات، كل واحد بيحل مشكلة أكبر من اللي قبله، وبيطلب وقت وكلفة وخبرة أكتر. الهدف تلاقي أبسط مستوى بيكفي الشغل.</p><ul class=ld>{lad}</ul><p class=nt>المستوى 4 ملوّن لأنه أكتر شي بيقصده أصحاب المحلات لما يطلبوا «برنامج محاسبة».</p>''')
body+=pg(2,''.join(lv(i,L[i-1]) for i in(1,2,3)))+pg(3,''.join(lv(i,L[i-1]) for i in(4,5)),'two')+pg(4,''.join(lv(i,L[i-1]) for i in(6,7)),'two')
body+=pg(5,f'''<h2>مقارنة سريعة</h2><table><thead><tr><th></th><th>النوع</th><th>ديون</th><th>فواتير</th><th>مخزون</th><th>قوائم مالية</th><th>رواتب وأقسام</th></tr></thead>{tab}</table>
<h2>أي مستوى بيناسبك؟</h2><table>{chs}</table><h2>قبل ما تختار، اسأل</h2><ol><li>مين رح يستعمله كل يوم، وكم جهاز وفرع؟</li><li>لازم يشتغل لما ينقطع الإنترنت؟</li><li>بأي عملات البيع والشراء، ومين بيحدد سعر الصرف؟</li><li>شو أهم تقرير لازم ينشاف آخر النهار؟</li><li>كيف بتطلع البيانات منه إذا بدك تغيّره بعدين؟</li></ol>
<p style="font-size:9pt;color:#5d6d6b;margin-top:4mm">المقارنة عامة، والميزات بتختلف بين برنامج وتاني وحسب الباقة. تأكد من توفر البرنامج والدفع إله ببلدك قبل ما تعتمده.</p>''')
(D/'guide.html').write_text(f'<!doctype html><html lang=ar dir=rtl><meta charset=utf-8><title>أنواع برامج المحاسبة</title><style>{css}</style><body>{body}</html>')
js=f"const{{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch(),p=await b.newPage();await p.goto('file://{D}/guide.html');await p.evaluate(()=>document.fonts.ready);console.log(await p.evaluate(()=>[...document.querySelectorAll('.lv,.pg')].filter(e=>e.scrollHeight>e.clientHeight+2).map(e=>e.className+e.innerText.slice(0,20)+e.scrollHeight+'/'+e.clientHeight)));await p.pdf({{path:'{D}/accounting-software-types.pdf',preferCSSPageSize:true,printBackground:true}});await b.close()}})()"
subprocess.run(['node','-e',js],check=True)
