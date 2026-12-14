export async function readProof(data: FormData) {
  const file = data.get('proof');
  if (!(file instanceof File) || !file.size || file.size > 5 * 1024 * 1024) throw new Error('Upload a JPEG, PNG or PDF proof up to 5 MB.');
  const buffer = Buffer.from(await file.arrayBuffer());
  const mime = buffer.subarray(0, 3).equals(Buffer.from([255,216,255])) ? 'image/jpeg' : buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? 'image/png' : buffer.subarray(0, 5).toString() === '%PDF-' ? 'application/pdf' : '';
  if (!mime) throw new Error('Proof must be a genuine JPEG, PNG or PDF file.');
  return { name: file.name.replace(/[^a-zA-Z0-9._ -]/g, '_').slice(0, 150), mime, data: buffer };
}
