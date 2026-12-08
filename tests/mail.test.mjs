import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeMessage,sendSMTP,sendPackageEmail,MailFailure} from '../worker/mail.mjs';
const messageInput={id:'12345678-1234-1234-1234-123456789012',name:'Test Visitor',email:'visitor@example.test',agentName:'Inbox Zero',agentUrl:'https://timeforimportant.com/agents/inbox-zero/',filename:'Inbox-0-v0.2.0.zip',attachment:new Uint8Array([80,75,3,4]),date:new Date('2026-12-08T12:00:00Z')};
function smtpServer(rejectRecipient=false,starttls=false){
  let control,buffer='',inData=false;const commands=[],messages=[];const enc=new TextEncoder();
  const socket={opened:Promise.resolve({}),closed:Promise.resolve(),close:async()=>{},readable:new ReadableStream({start(c){control=c;c.enqueue(enc.encode('220 smtp.test ESMTP\r\n'))}}),writable:new WritableStream({write(bytes){
    buffer+=new TextDecoder().decode(bytes);
    if(inData){const end=buffer.indexOf('\r\n.\r\n');if(end<0)return;messages.push(buffer.slice(0,end));buffer=buffer.slice(end+5);inData=false;control.enqueue(enc.encode('250 2.0.0 accepted\r\n'));return;}
    let end;while((end=buffer.indexOf('\r\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+2);commands.push(line.startsWith('AUTH')?'AUTH [redacted]':line);
      if(line.startsWith('EHLO'))control.enqueue(enc.encode('250-smtp.test\r\n250 AUTH PLAIN LOGIN\r\n'));
      else if(line==='STARTTLS')control.enqueue(enc.encode('220 Begin TLS\r\n'));
      else if(line.startsWith('AUTH'))control.enqueue(enc.encode('235 2.7.0 authenticated\r\n'));
      else if(line.startsWith('MAIL'))control.enqueue(enc.encode('250 OK\r\n'));
      else if(line.startsWith('RCPT'))control.enqueue(enc.encode(rejectRecipient?'550 no such user\r\n':'250 OK\r\n'));
      else if(line==='DATA'){inData=true;control.enqueue(enc.encode('354 go ahead\r\n'));}
    }
  }})};
  socket.startTls=()=>socket;
  return {commands,messages,connector:(address,options)=>{assert.deepEqual(address,{hostname:'smtp.ionos.es',port:starttls?587:465});assert.equal(options.secureTransport,starttls?'starttls':'on');return socket;}};
}
test('transactional MIME contains the exact ZIP attachment and a reply address',()=>{
  const m=makeMessage(messageInput);assert.match(m,/From: Time for Important <clients@timeforimportant.com>/);assert.match(m,/Reply-To: clients@timeforimportant.com/);assert.match(m,/filename="Inbox-0-v0.2.0.zip"/);assert.match(m,/UEsDBA==/);assert.ok(!m.includes('visitor@example.test\nBcc:'));assert.match(m,/Message-ID: <12345678-1234-1234-1234-123456789012@timeforimportant.com>/);
});
test('SMTP over TLS accepts the message only after the DATA success response',async()=>{
  const server=smtpServer();const r=await sendSMTP({username:'clients@timeforimportant.com',password:'synthetic-password',email:messageInput.email,message:makeMessage(messageInput)},server.connector);assert.equal(r.accepted,true);assert.equal(server.messages.length,1);assert.ok(server.commands.includes('MAIL FROM:<clients@timeforimportant.com>'));assert.ok(server.commands.includes('RCPT TO:<visitor@example.test>'));
});
test('permanent recipient rejection is categorized without storing provider text',async()=>{
  const server=smtpServer(true);await assert.rejects(sendSMTP({username:'clients@timeforimportant.com',password:'synthetic-password',email:messageInput.email,message:makeMessage(messageInput)},server.connector),e=>e instanceof MailFailure&&e.code==='smtp_550'&&!e.retryable);assert.equal(server.messages.length,0);
});
test('header and credential injection is rejected before connecting',async()=>{
  assert.throws(()=>makeMessage({...messageInput,email:'victim@example.test\r\nBcc: other@example.test'}),/invalid_mail_fields/);
  await assert.rejects(sendSMTP({username:'clients@timeforimportant.com',password:'bad\r\npass',email:messageInput.email,message:'x'},()=>{throw Error('must not connect')}),/invalid_smtp_fields/);
});
test('disabled mail never sends or fetches a package',async()=>{
  await assert.rejects(sendPackageEmail({PACKAGE_EMAIL_ENABLED:'false',ASSETS:{fetch:()=>{throw Error('must not fetch')}}},{},{}),/mail_disabled/);
});

test('oversized packages are emailed as a download link instead of an oversized attachment',async()=>{
  const server=smtpServer();let read=false;
  const env={PACKAGE_EMAIL_ENABLED:'true',PACKAGE_SMTP_PASSWORD:'synthetic',ASSETS:{fetch:async()=>({ok:true,headers:new Headers({'Content-Length':String(6*1024*1024)}),arrayBuffer:async()=>{read=true;throw Error('must not read oversized attachment')}})}};
  await sendPackageEmail(env,{id:messageInput.id,path:'/downloads/inbox-zero/Inbox-0.zip',agent_id:'inbox-zero',agent_name:'Inbox Zero'},{name:messageInput.name,email:messageInput.email},server.connector);
  assert.equal(read,false);assert.equal(server.messages.length,1);assert.match(server.messages[0],/Content-Type: text\/plain/);assert.ok(!server.messages[0].includes('Content-Disposition: attachment'));
  const body=server.messages[0].split('\r\n\r\n')[1].replace(/\r\n/g,'');assert.match(Buffer.from(body,'base64').toString('utf8'),/https:\/\/timeforimportant.com\/agents\/inbox-zero\//);
});

test('an unavailable implicit-TLS port falls back to mandatory STARTTLS before authentication',async()=>{
  const server=smtpServer(false,true);const ports=[];
  const connector=(address,options)=>{ports.push(address.port);if(address.port===465)throw new Error('test port unavailable');return server.connector(address,options)};
  const result=await sendSMTP({username:'clients@timeforimportant.com',password:'synthetic',email:messageInput.email,message:makeMessage(messageInput)},connector);
  assert.equal(result.accepted,true);assert.deepEqual(ports,[465,587]);assert.ok(server.commands.indexOf('STARTTLS')<server.commands.indexOf('AUTH [redacted]'));assert.equal(server.messages.length,1);
});

test('HTTPS delivery preserves sender, exact ZIP and a stable idempotency key',async()=>{
  const job={id:messageInput.id,path:'/downloads/inbox-zero/Inbox-0.zip',agent_id:'inbox-zero',agent_name:'Inbox Zero'};let request;
  const env={PACKAGE_EMAIL_ENABLED:'true',PACKAGE_EMAIL_TRANSPORT:'resend',PACKAGE_RESEND_API_KEY:'synthetic',ASSETS:{fetch:async()=>new Response(new Uint8Array([80,75,3,4]))}};
  const fake=async(url,options)=>{request={url,options,body:JSON.parse(options.body)};return Response.json({id:'provider-receipt'})};
  const result=await sendPackageEmail(env,job,{name:messageInput.name,email:messageInput.email},undefined,fake);
  assert.equal(result.accepted,true);assert.equal(request.url,'https://api.resend.com/emails');assert.equal(request.body.from,'Time for Important <clients@timeforimportant.com>');assert.equal(request.body.reply_to,'clients@timeforimportant.com');assert.deepEqual([...Buffer.from(request.body.attachments[0].content,'base64')],[80,75,3,4]);assert.equal(request.options.headers['Idempotency-Key'],'tfi-agent-'+job.id);
});
test('HTTPS rate limits retry but permanent rejections stop without exposing response bodies',async()=>{
  const {sendResend}=await import('../worker/mail.mjs');const env={PACKAGE_RESEND_API_KEY:'synthetic'};const job={id:'synthetic',agent_id:'inbox-zero',agent_name:'Inbox Zero',path:'/downloads/inbox-zero/a.zip'};const reg={name:'Test',email:'test@example.test'};
  await assert.rejects(sendResend(env,job,reg,null,async()=>new Response('private provider text',{status:429})),e=>e.code==='resend_429'&&e.retryable);
  await assert.rejects(sendResend(env,job,reg,null,async()=>new Response('private provider text',{status:403})),e=>e.code==='resend_403'&&!e.retryable);
});
