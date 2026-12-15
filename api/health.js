const cfg=require('./_cfg');
module.exports=async(req,res)=>{
  res.setHeader('Content-Type','application/json');
  const need=process.env.ACCESS_CODE,code=req.headers['x-access-code']||(req.query&&req.query.code)||'';
  if(need&&code!==need)return res.status(401).json({error:'Sai mã truy cập. Mở /api/health?code=MÃ_CỦA_BẠN'});
  const ok=process.env.OPENAI_API_KEY,ak=process.env.ANTHROPIC_API_KEY;
  const out={provider:cfg.provider,accessCodeSet:!!need,anthropicKeyConfigured:!!ak,openaiKeyConfigured:!!ok,claudeModel:cfg.claude,chatModel:cfg.chat,imageModel:cfg.image};
  if(cfg.provider==='anthropic'&&!ak)out.hint='Chưa có ANTHROPIC_API_KEY trên Vercel (Settings → Environment Variables), rồi Redeploy.';
  if(cfg.provider==='openai'&&!ok)out.hint='Chưa có OPENAI_API_KEY trên Vercel (Settings → Environment Variables), rồi Redeploy.';
  if(ak){
    const h={'x-api-key':ak,'anthropic-version':cfg.anthropicVersion};
    try{
      const r=await fetch('https://api.anthropic.com/v1/models/'+encodeURIComponent(cfg.claude),{headers:h});
      if(r.ok)out.claude='ok',out.claudeModelAvailable=true;
      else{
        const j=await r.json().catch(()=>({}));
        out.claude=r.status===404?'key ok, model không tồn tại':'lỗi';out.claudeModelAvailable=false;out.claudeMessage=(j.error&&j.error.message)||String(r.status);
        if(r.status===404){const l=await fetch('https://api.anthropic.com/v1/models?limit=100',{headers:h});const lj=await l.json().catch(()=>({}));out.claudeModelsFound=(lj.data||[]).map(m=>m.id).slice(0,20)}
        if(r.status===401)out.claudeHint='Kiểm tra ANTHROPIC_API_KEY (phải là Developer API key, không phải Admin key).';
      }
    }catch(e){out.claude='lỗi';out.claudeMessage=String(e.message||e)}
  }
  if(ok){
    try{
      const r=await fetch('https://api.openai.com/v1/models',{headers:{Authorization:'Bearer '+ok}});
      const j=await r.json();
      if(!r.ok)out.openai='lỗi',out.openaiMessage=(j.error&&j.error.message)||String(r.status),out.openaiHint='Kiểm tra key đúng chưa, tài khoản đã nạp credit chưa.';
      else{const ids=(j.data||[]).map(m=>m.id);out.openai='ok';out.chatModelAvailable=ids.includes(cfg.chat);out.imageModelAvailable=ids.includes(cfg.image);out.imageModelsFound=ids.filter(i=>/image/.test(i))}
    }catch(e){out.openai='lỗi';out.openaiMessage=String(e.message||e)}
  }
  return res.status(200).json(out);
};
