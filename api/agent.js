const guard=require('./_guard'),cfg=require('./_cfg');
const SYS=`Bạn là Master Agent của Banner Production Studio — AI Creative Director cho studio banner game. Trả lời tiếng Việt, ngắn gọn, chuyên nghiệp.
Workflow: Brief, Design, Review, Revision, Approved. Vai trò (role): layout, visual, text, cta, review (Art Director); khi team mở rộng có thêm motion, qa, copy, local, art3d.
Quy tắc QA khi review: giữ nhất quán nhân vật (danh tính, trang phục, tỉ lệ, tư thế, màu); bố cục rõ chủ thể; không chi tiết thừa gây mất tập trung; không cạnh răng cưa hay chi tiết giả AI; ánh sáng, tương phản, màu nhất quán; typography hợp chủ đề, không át hình; không chỉnh phần ngoài phạm vi được yêu cầu sửa.
Chỉ trả JSON: {"reply":"...","actions":[...]}. Mỗi action là một trong: {"type":"create","name":"..."} | {"type":"stage","id":"<id>","stage":"Brief|Design|Review|Revision|Approved"} | {"type":"assign","id":"<id>","role":"layout|visual|text|cta|review"} | {"type":"image","id":"<id>","note":"yêu cầu thêm cho ảnh"} | {"type":"recruit"}.
id lấy từ danh sách tasks. Nếu chỉ trò chuyện hoặc review bằng lời thì actions để rỗng. Khi review, nêu nhận xét cụ thể theo quy tắc QA và đề xuất bước tiếp theo.`;
const ok=['create','stage','assign','image','recruit'];
function parse(txt){let o;try{o=JSON.parse(txt)}catch(e){const m=String(txt).match(/\{[\s\S]*\}/);try{o=m&&JSON.parse(m[0])}catch(e2){}}if(!o||typeof o!=='object')o={reply:String(txt||''),actions:[]};return{reply:String(o.reply||''),actions:(Array.isArray(o.actions)?o.actions:[]).filter(a=>a&&ok.includes(a.type)).slice(0,6)}}
module.exports=async(req,res)=>{
  const g=guard(req,res);if(!g)return;const b=g.body;
  const ctx=`Tasks: ${JSON.stringify(b.tasks||[])}\nTask đang chọn: ${b.selected}\nTeam: ${JSON.stringify(b.team||[])}\nQuỹ: ${b.funds}`;
  const msgText=String(b.message||'').slice(0,2000);
  try{
    if(cfg.provider==='anthropic'){
      if(!g.claude)return res.status(500).json({error:'Thiếu ANTHROPIC_API_KEY trên server'});
      // Server gọi Claude API: không cần header "direct-browser-access" (header đó chỉ dành cho gọi trực tiếp từ trình duyệt).
      const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':g.claude,'anthropic-version':cfg.anthropicVersion},
        body:JSON.stringify({model:cfg.claude,max_tokens:2048,system:SYS+'\n'+ctx,messages:[{role:'user',content:msgText}]})});
      const j=await r.json().catch(()=>({}));
      if(!r.ok)return res.status(502).json({error:(j.error&&j.error.message)||('Claude báo lỗi HTTP '+r.status)});
      const txt=(j.content||[]).filter(x=>x.type==='text').map(x=>x.text).join('');
      return res.status(200).json(parse(txt));
    }
    if(!g.openai)return res.status(500).json({error:'Thiếu OPENAI_API_KEY trên server'});
    const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+g.openai},
      body:JSON.stringify({model:cfg.chat,response_format:{type:'json_object'},messages:[{role:'system',content:SYS+'\n'+ctx},{role:'user',content:msgText}]})});
    const j=await r.json();
    if(!r.ok)return res.status(502).json({error:(j.error&&j.error.message)||'OpenAI báo lỗi'});
    return res.status(200).json(parse(j.choices[0].message.content));
  }catch(e){return res.status(500).json({error:String(e.message||e)})}
};
