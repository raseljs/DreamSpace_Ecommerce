function slugify(v=''){return String(v).toLowerCase().trim().replace(/[^a-z0-9\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-')||`item-${Date.now()}`}
function cleanPhone(v=''){return String(v).replace(/\D/g,'')}
function orderNumber(){const d=new Date();return `DSI-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${Math.random().toString(36).slice(2,8).toUpperCase()}`}
module.exports={slugify,cleanPhone,orderNumber};
