const guard=require('./_guard'),cfg=require('./_cfg');
module.exports=async(req,res)=>{
  const g=guard(req,res);if(!g)return;const b=g.body;
  if(!g.openai)return res.status(400).json({error:'Claude chỉ đọc/viết chữ, không tạo ảnh. Thêm OPENAI_API_KEY trên server để tạo ảnh banner.'});
  const name=String(b.name||'Game banner').slice(0,120),note=String(b.note||'').slice(0,500);
  const prompt=`Wide 3:2 premium game promotional banner "${name}". Stylized 3D game characters with soft semi-realistic proportions, expressive eyes and clean modern outfits. Clean controlled composition with one clear subject, consistent lighting, contrast and color, refined decorative detail, no jagged edges, not AI-looking. Leave clear space on the left for headline and CTA button. ${note}`;
  try{
    const r=await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+g.openai},
      body:JSON.stringify({model:cfg.image,prompt,size:'1536x1024',n:1})});
    const j=await r.json();
    if(!r.ok)return res.status(502).json({error:(j.error&&j.error.message)||'OpenAI báo lỗi'});
    const d=j.data&&j.data[0];if(!d||!d.b64_json)return res.status(502).json({error:'Model ảnh không trả về dữ liệu base64'});
    return res.status(200).json({b64:d.b64_json});
  }catch(e){return res.status(500).json({error:String(e.message||e)})}
};
