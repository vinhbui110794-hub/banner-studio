module.exports=function guard(req,res){
  res.setHeader('Content-Type','application/json');
  if(req.method!=='POST'){res.status(405).json({error:'Chỉ nhận POST'});return null}
  const need=process.env.ACCESS_CODE;
  if(need&&req.headers['x-access-code']!==need){res.status(401).json({error:'Sai mã truy cập'});return null}
  let b=req.body;if(typeof b==='string'){try{b=JSON.parse(b)}catch(e){b={}}}
  return {openai:process.env.OPENAI_API_KEY,claude:process.env.ANTHROPIC_API_KEY,body:b||{}};
};
