import sys,io; sys.path.insert(0,'/tmp/claude-0/s/146247611265/scratchpad/qpdf/be/backend')
from services import pdf, blobs
blobs.inline_blob_urls_sync=lambda d:d
import pypdfium2
O='/tmp/claude-0/s/146247611265/scratchpad/qpdf/'
ar=lambda i,n,w=None,l=None,h=None,note='': {"id":i,"name":n,"width":w,"length":l,"height":h,"notes":note,"note_show_on_quote":bool(note)}
def lib(i,a,name,cat,unit,rate,coats=2,prep=False,primer=False,pid=None,colour='',qty=None,note='',**k): return {"id":i,"area_id":a,"kind":"library","name":name,"library":{"category":cat,"priced_by":unit},"unit":unit,"rate_override":rate,"coats":coats,"prep":prep,"primer":primer,"product_id":pid,"colour":colour,"qty_auto":qty is None,"qty":qty or 0,"notes":note,"note_show_on_quote":bool(note),"order":int(i[1:]),**k}
prods={"p1":{"brand":"Dulux","name":"Wash&Wear Low Sheen"},"p2":{"brand":"Dulux","name":"Ceiling White"},"p3":{"brand":"Dulux","name":"Aquanamel Gloss"}}
est={"id":"e1","estimate_number":"Q-0042","status":"accepted","created_at":"2025-09-29T01:00:00Z","clientName":"Linh Nguyen","clientAddress":"14 Wattle St, Brunswick VIC 3056","clientPhone":"0400 111 222","clientEmail":"client@example.com",
 "jobAddressDetails":{"address":"14 Wattle St","suburb":"Brunswick","state":"VIC","postcode":"3056"},"est_duration":"2 weeks","start_date":"2025-10-06","_products_map":prods,"tax":{"enabled":True,"rate":10,"label":"GST"},"totalPrice":0,
 "areas":[ar("a1","Living room",4.2,5.1,2.6),ar("a2","Hallway",1.2,6,2.6,"Doors are painted off their hinges, both sides."),ar("a3","Stairwell"),ar("a4","Laundry",1.8,2.4,2.4)],
 "lines":[lib("l1","a1","Walls","Walls","m2",18,prep=True,pid="p1",colour="Natural White"),lib("l2","a1","Ceiling","Ceilings","m2",14,coats=1,pid="p2",colour="White"),lib("l3","a1","Skirting & architraves","Trim","lineal",11,primer=True,pid="p3",colour="Vivid White"),
  lib("l4","a2","Walls","Walls","m2",18,pid="p1",colour="Natural White"),lib("l5","a2","Doors","Doors","each",140,primer=True,pid="p3",colour="Vivid White",qty=4),
  lib("l6","a3","Patch & sand walls","Walls","each",420,coats=1,qty=1,pid="p1",colour="Natural White"),lib("l7","a3","Handrail","Trim","lineal",38,prep=True,primer=True,qty=8,pid="p3",colour="Vivid White",note="Stripped back to bare timber"),lib("l8","a4","Walls & ceiling","Walls","m2",18,coats=1,qty=15,pid="p1",colour="Natural White"),
  lib("l9","a4","Cupboard fronts","Doors","each",90,qty=2,pid="p3",colour="Vivid White",optional=True)],
 "variation_block":{"items":[{"title":"Front door, both sides","line_names":["Prep, primer and two coats"],"area":None,"approved_at":"2025-10-09T02:00:00Z","price":480,"gst":48,"amount":528},{"title":"Linen cupboard in Natural White","line_names":["Cupboard doors","Shelves"],"area":"Hallway","approved_at":"2025-10-10T02:00:00Z","price":310,"gst":31,"amount":341}],"prices":790,"gst":79,"gst_on_top":True,"tax_label":"GST","tax_rate":10,"accepted_total":0,"total_now":0}}
from services.estimate_lines import compute_estimate
t=compute_estimate(est)["total"]; est["totalPrice"]=t; est["variation_block"].update(accepted_total=t,total_now=round(t+869,2))
bp={"business_name":"Sano Painting","abn":"12 345 678 901","address":"Brunswick VIC 3056","phone":"0412 000 111","email":"hello@sanopainting.com.au","validity_days":30,"tax_rate":10,"tax_label":"GST","currency":"AUD","about_us_blurb":"A small, owner-operated painting crew. Tidy prep, clean lines, and finished on the day we said.","about_us_stats":[{"value":"12 yrs","label":"in business"},{"value":"Insured","label":"public liability"}],"default_contract_terms":'[{"t":"Access","d":"Furniture moved to the middle of each room before we start. Power and water on site."},{"t":"Colours","d":"Colours as the schedule. A change after the first coat is treated as a variation."},{"t":"Clean-up","d":"Rubbish removed and drop sheets on all floors."}]',"pdf_layout":{}}
est["contract_terms"]=bp["default_contract_terms"]
PHONE=("@page{size:344px 760px;margin:16px 14px 18px}.info,.about{flex-direction:column;gap:10px}.card,.stats,.about .blurb{width:100%;flex:none}.terms{column-count:1}"
 ".stat{padding:8px 10px}.card .kv .k{min-width:86px}table.items tr{break-inside:avoid}table.items td,table.items th{padding-top:8px;padding-bottom:8px}table.items td+td,table.items th+th{padding-left:8px}table.items tr.area td{padding-top:12px!important}.hdr{gap:12px;padding-bottom:12px;margin-bottom:16px}.hdr .title{font-size:25px}.hdr h1{font-size:19px}.section{margin-bottom:16px}.thanks{margin-top:14px}.thanks .big{font-size:13px}")
est2={**est,"id":"e2","estimate_number":"Q-0047","status":"sent","created_at":"2025-10-08T01:00:00Z","clientName":"Harrow Strata","clientAddress":"2/88 Lygon St, Carlton VIC 3053","jobAddressDetails":{"address":"2/88 Lygon St","suburb":"Carlton","state":"VIC","postcode":"3053"},"start_date":"2025-10-20","est_duration":"","areas":[ar("a1","Whole apartment")],"contract_terms":"[]",
 "lines":[lib("l1","a1","Walls","Walls","m2",18,qty=120,pid="p1",colour="Lexicon Quarter"),lib("l2","a1","Ceilings","Ceilings","m2",14,coats=1,qty=62),lib("l3","a1","Trim","Trim","lineal",11,primer=True,qty=60)],"variation_block":None}
for name,kw in (("real",{}),("crew",{"crew":True}),("crew-phone",{"crew":True,"page_css":PHONE}),("crew-phonej2",{"crew":True,"page_css":PHONE})):
    b=pdf.render_estimate_pdf(dict(est2 if "j2" in name else est),{**bp,"about_us_blurb":"","about_us_stats":[]} if "j2" in name else bp,**kw); open(O+name+'.pdf','wb').write(b); d=pypdfium2.PdfDocument(b); txt=''.join(d[i].get_textpage().get_text_range() for i in range(len(d)))
    for i in range(len(d)): d[i].render(scale=2 if 'phone' not in name else 3.02).to_pil().convert('RGB').save(O+f'{name}-{i+1}.png')
    print(name,len(d),'pages; $' ,txt.count('$'),'| phone',"0400 111 222" in txt,'| email',"client@" in txt,'| Rate/Amount',('RATE' in txt),('AMOUNT' in txt),'| variations','Linen cupboard' in txt,'| %', txt.count('%'))
# with the switch off the document is the same as today's, byte for byte in its text
from services import pdf_today
a=pdf_today.render_estimate_pdf(dict(est),bp); g=lambda b:[pypdfium2.PdfDocument(b)[i].get_textpage().get_text_range() for i in range(len(pypdfium2.PdfDocument(b)))]
print('owner/client copy unchanged:', g(a)==g(open(O+'real.pdf','rb').read()))
