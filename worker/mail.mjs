// Transactional delivery only. Original software: MIT.
const FROM = 'clients@timeforimportant.com';
const utf8 = value => new TextEncoder().encode(value);
const base64 = bytes => { let s=''; for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s); };
const wrap64 = value => value.match(/.{1,76}/g)?.join('\r\n') || '';
const encoded = value => '=?UTF-8?B?'+base64(utf8(value))+'?=';
const headerSafe = value => !/[\r\n\x00]/.test(value);
export class MailFailure extends Error { constructor(code, retryable=true) {super(code); this.code=code; this.retryable=retryable;} }

export function packageText({name,agentName,agentUrl},attached=true) {return `Hi ${name},\n\n${attached ? 'Here is your '+agentName+' package from Time for Important. The ZIP is attached.' : 'Your '+agentName+' package from Time for Important is ready to download at the link below.'}\n\nUnzip it and open START.md to begin. The package explains its requirements and testing limits.\n\nYou can also find it on the website:\n${agentUrl}\n\nQuestions? Reply to this email.\n\nTime for Important\nhttps://timeforimportant.com\n\nYou received this email because this agent was requested using your address. This is not a newsletter subscription.\n`;}

export function makeMessage({id, name, email, agentName, agentUrl, filename, attachment, date=new Date()}) {
  if(![id,email,filename,agentUrl].every(headerSafe) || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || !/^[a-zA-Z0-9._-]+$/.test(filename)) throw new MailFailure('invalid_mail_fields',false);
  const boundary='tfi-'+id;
  const attached=attachment!=null;
  const text=packageText({name,agentName,agentUrl},attached);
  if (!attached) return [`From: Time for Important <${FROM}>`,`To: <${email}>`,`Reply-To: ${FROM}`,`Subject: ${encoded('Your '+agentName+' agent package')}`,`Date: ${date.toUTCString()}`,`Message-ID: <${id}@timeforimportant.com>`,'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',wrap64(base64(utf8(text))),''].join('\r\n');
  return [`From: Time for Important <${FROM}>`,`To: <${email}>`,`Reply-To: ${FROM}`,`Subject: ${encoded('Your '+agentName+' agent package')}`,`Date: ${date.toUTCString()}`,`Message-ID: <${id}@timeforimportant.com>`,'MIME-Version: 1.0',`Content-Type: multipart/mixed; boundary="${boundary}"`,'',`--${boundary}`,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',wrap64(base64(utf8(text))),`--${boundary}`,`Content-Type: application/zip; name="${filename}"`,`Content-Disposition: attachment; filename="${filename}"`,'Content-Transfer-Encoding: base64','',wrap64(base64(new Uint8Array(attachment))),`--${boundary}--`,''].join('\r\n');
}

class SMTP {
  constructor(socket) {this.socket=socket; this.reader=socket.readable.getReader();this.writer=socket.writable.getWriter();this.buffer='';this.decoder=new TextDecoder();}
  async reply(expected) {
    let last='';let size=0;
    for(;;) {
      let end=this.buffer.indexOf('\r\n');
      while(end<0) { const result=await this.reader.read(); if(result.done)throw new MailFailure('smtp_closed');this.buffer+=this.decoder.decode(result.value,{stream:true});size+=result.value.length;if(size>32768)throw new MailFailure('smtp_response_limit');end=this.buffer.indexOf('\r\n'); }
      const line=this.buffer.slice(0,end);this.buffer=this.buffer.slice(end+2);
      if(!/^\d{3}[ -]/.test(line))throw new MailFailure('smtp_invalid_reply');
      last=line; if(line[3]===' ')break;
    }
    const code=Number(last.slice(0,3));
    if(!expected.includes(code))throw new MailFailure('smtp_'+code,code<500);
    return last;
  }
  async command(command,expected) {await this.writer.write(utf8(command+'\r\n'));return this.reply(expected);}
  release(){this.reader.releaseLock();this.writer.releaseLock();}
}

export async function sendSMTP({username,password,email,message}, connector) {
  if(username!==FROM || !password)throw new MailFailure('smtp_not_configured',false);
  if(!headerSafe(email)||!headerSafe(username)||!headerSafe(password))throw new MailFailure('invalid_smtp_fields',false);
  const connect=connector || (await import('cloudflare:sockets')).connect;
  const transports=[{port:465,mode:'on',timeout:12000},{port:587,mode:'starttls',timeout:16000}];
  for(let index=0;index<transports.length;index++) {
    const transport=transports[index];let socket,client,timer;let phase='connect';
    const work=async()=>{
      socket=connect({hostname:'smtp.ionos.es',port:transport.port},{secureTransport:transport.mode});
      phase='socket_open';socket.closed.catch(()=>{});await socket.opened;
      phase='greeting';client=new SMTP(socket);await client.reply([220]);
      phase='ehlo';await client.command('EHLO timeforimportant.com',[250]);
      if(transport.mode==='starttls') {
        phase='starttls';await client.command('STARTTLS',[220]);client.release();client=null;
        socket=socket.startTls();socket.closed.catch(()=>{});await socket.opened;
        client=new SMTP(socket);await client.command('EHLO timeforimportant.com',[250]);
      }
      // Authentication is reached only after implicit TLS or mandatory STARTTLS.
      phase='auth';await client.command('AUTH PLAIN '+base64(utf8('\0'+username+'\0'+password)),[235]);
      phase='envelope';await client.command('MAIL FROM:<'+FROM+'>',[250]);await client.command('RCPT TO:<'+email+'>',[250,251]);await client.command('DATA',[354]);
      phase='data';const data=message.replace(/(^|\r\n)\./g,'$1..');
      await client.writer.write(utf8(data+'\r\n.\r\n'));await client.reply([250]);
      return {accepted:true};
    };
    try {return await Promise.race([work(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new MailFailure('smtp_'+phase+'_timeout')),transport.timeout);})]);}
    catch(error) {
      const type=['TypeError','RangeError','AbortError'].includes(error?.name)?error.name:'Error';
      const failure=error instanceof MailFailure?error:new MailFailure('smtp_'+phase+'_'+type);
      // Try the alternate provider port only before authentication or submission.
      // Once DATA may have been accepted, changing transport could duplicate mail.
      if(index===transports.length-1||!failure.retryable||['auth','envelope','data'].includes(phase))throw failure;
    }
    finally {clearTimeout(timer);try{client?.release();}catch{}try{await socket?.close();}catch{}}
  }
}

export async function sendResend(env, job, registration, attachment, fetcher=fetch) {
  const payload={from:'Time for Important <'+FROM+'>',to:[registration.email],reply_to:FROM,
    subject:'Your '+job.agent_name+' agent package',
    text:packageText({name:registration.name,agentName:job.agent_name,agentUrl:'https://timeforimportant.com/agents/'+job.agent_id+'/'},attachment!=null),
    headers:{'Message-ID':'<'+job.id+'@timeforimportant.com>'},
    ...(attachment?{attachments:[{filename:job.path.split('/').pop(),content:base64(new Uint8Array(attachment))}]}:{})};
  try {
    const response=await fetcher('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.PACKAGE_RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'tfi-agent-'+job.id},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
    if(!response.ok)throw new MailFailure('resend_'+response.status,response.status===429||response.status===409||response.status>=500);
    const result=await response.json();if(typeof result.id!=='string')throw new MailFailure('resend_invalid_receipt');
    return {accepted:true,providerId:result.id};
  }catch(error){if(error instanceof MailFailure)throw error;throw new MailFailure('resend_connection');}
}

export async function sendPackageEmail(env, job, registration, connector, fetcher) {
  if(env.PACKAGE_EMAIL_ENABLED!=='true')throw new MailFailure('mail_disabled',false);
  const asset=await env.ASSETS.fetch(new Request('https://timeforimportant.com'+job.path));
  if(!asset.ok)throw new MailFailure('package_unavailable',false);
  const size=Number(asset.headers.get('Content-Length')||0);
  // Larger packages are delivered as a website link rather than an oversized email.
  let attachment=size>5*1024*1024?null:await asset.arrayBuffer();
  if(attachment&&attachment.byteLength>5*1024*1024)attachment=null;
  if(env.PACKAGE_EMAIL_TRANSPORT==='resend')return sendResend(env,job,registration,attachment,fetcher);
  const message=makeMessage({id:job.id,name:registration.name,email:registration.email,agentName:job.agent_name,agentUrl:'https://timeforimportant.com/agents/'+job.agent_id+'/',filename:job.path.split('/').pop(),attachment});
  return sendSMTP({username:FROM,password:env.PACKAGE_SMTP_PASSWORD,email:registration.email,message},connector);
}
