import { currentActor } from '../../../lib/team-auth';
import { ledger } from '../../../lib/reports';
import { moneyValue } from '../../../lib/operations-rules';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
export const runtime='nodejs';
export async function GET(request: Request) {
 const actor=await currentActor(); if(!actor)return new Response('Sign in required',{status:401});
 try {
  const q=new URL(request.url).searchParams; const rows=await ledger(actor,Object.fromEntries(q));
  const income=rows.filter(r=>r.type==='Income'&&r.status==='APPROVED').reduce((s,r)=>s+moneyValue(r.amount),0n);
  const expense=rows.filter(r=>r.type==='Expense'&&r.status==='APPROVED').reduce((s,r)=>s+moneyValue(r.amount),0n);
  const amount=(n:bigint)=>(Number(n)/100).toFixed(2);
  const headers=['Date','Type','Description','Venture','Branch','Member','Amount INR','Approval','Reference','Reviewer','Reviewed at'];
  const records=rows.map(r=>[r.date,r.type,r.description,r.venture,r.branch,r.member,r.amount,r.status,r.reference,r.reviewer,r.reviewedAt]);
  let bytes: Uint8Array; let mime: string; let ext: string;
  if(q.get('format')==='xlsx') {
   const book=new ExcelJS.Workbook(); const sheet=book.addWorksheet('Day book');
   sheet.addRow(['MS Properties HUB — Branch day book']);
   sheet.addRow([`Dates: ${q.get('from')||'All'} to ${q.get('to')||'All'}. All amounts in INR. Approved entries only affect totals.`]);
   sheet.addRow(['Approved income',amount(income),'Approved expenses',amount(expense),'Net',amount(income-expense)]);
   sheet.addRow([]); const heading=sheet.addRow(headers);heading.font={bold:true,color:{argb:'FFFFFFFF'}};heading.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF23634C'}};
   records.forEach(r=>sheet.addRow(r)); sheet.columns.forEach((c,i)=>{c.width=[14,12,36,24,24,35,20,15,28,30,26][i]});sheet.views=[{state:'frozen',ySplit:5}];
   sheet.autoFilter={from:{row:5,column:1},to:{row:5,column:11}};
   bytes=new Uint8Array(await book.xlsx.writeBuffer());mime='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';ext='xlsx';
  }else if(q.get('format')==='pdf') {
   const doc=new PDFDocument({size:'A4',margin:40});const chunks:Buffer[]=[];const done=new Promise<Buffer>((resolve,reject)=>{doc.on('data',c=>chunks.push(c));doc.on('end',()=>resolve(Buffer.concat(chunks)));doc.on('error',reject)});
   doc.fontSize(20).text('MS Properties HUB');doc.fontSize(14).text('Branch day book');doc.moveDown().fontSize(10).text(`Dates: ${q.get('from')||'All'} to ${q.get('to')||'All'} | Amounts in INR`);
   doc.text(`Approved income: ${amount(income)} | Expenses: ${amount(expense)} | Net: ${amount(income-expense)}`).moveDown();
   doc.text('Pending and rejected entries are listed but excluded from totals.').moveDown();
   rows.forEach(r=>{if(doc.y>640)doc.addPage();doc.font('Helvetica-Bold').fontSize(11).text(`${r.date} | ${r.type} | INR ${r.amount} | ${r.status}`);doc.font('Helvetica').fontSize(10).text(`${r.description} — ${r.venture}`).text(`Branch: ${r.branch}`).text(`Member: ${r.member}`).text(`Reference: ${r.reference || '—'}`).text(`Reviewer: ${r.reviewer || 'Pending'} ${r.reviewedAt}`).moveDown();});
   if(!rows.length)doc.text('No matching entries.');doc.end();bytes=new Uint8Array(await done);mime='application/pdf';ext='pdf';
  }else return new Response('Choose xlsx or pdf',{status:400});
  return new Response(new Uint8Array(bytes).buffer,{headers:{'Content-Type':mime,'Content-Disposition':`attachment; filename="day-book.${ext}"`,'Cache-Control':'private, no-store'}});
 }catch{return new Response('Unable to generate report. Check the date range.',{status:400});}
}
