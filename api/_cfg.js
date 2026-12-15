// Model mặc định. Tên model đổi theo thời gian: mở /api/health để kiểm tra rồi đặt CHAT_MODEL / CLAUDE_MODEL / IMAGE_MODEL trên Vercel nếu cần.
const hasO=!!process.env.OPENAI_API_KEY,hasA=!!process.env.ANTHROPIC_API_KEY;
const want=(process.env.PROVIDER||'').toLowerCase();
// PROVIDER=anthropic|openai. Nếu bỏ trống: chỉ có key Claude thì dùng Claude, còn lại dùng OpenAI.
const provider=want==='anthropic'||want==='claude'?'anthropic':want==='openai'?'openai':(hasA&&!hasO?'anthropic':'openai');
module.exports={provider,chat:process.env.CHAT_MODEL||'gpt-5.4-mini',image:process.env.IMAGE_MODEL||'gpt-image-2',claude:process.env.CLAUDE_MODEL||'claude-haiku-5-5',anthropicVersion:process.env.ANTHROPIC_VERSION||'2026-10-21'};
