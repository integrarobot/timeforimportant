import { sendPackageEmail, MailFailure } from './mail.mjs';
const HOUR=3600000, DAY=24*HOUR;
export const emailEnabled=env=>env.PACKAGE_EMAIL_ENABLED==='true' && Boolean(env.PACKAGE_EMAIL_TRANSPORT==='resend'?env.PACKAGE_RESEND_API_KEY:env.PACKAGE_SMTP_PASSWORD);

export class PackageOutbox {
  constructor(ctx,env) {this.ctx=ctx;this.env=env;this.sql=ctx.storage.sql;this.sending=false;this.deliver=sendPackageEmail;}
  init() {
    this.sql.exec(`CREATE TABLE IF NOT EXISTS package_emails (
      id TEXT PRIMARY KEY, registration_id TEXT NOT NULL, agent_id TEXT NOT NULL,
      agent_name TEXT NOT NULL, version TEXT NOT NULL, path TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'queued', attempts INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL, next_attempt_at INTEGER NOT NULL,
      sent_at INTEGER, last_error TEXT, updated_at INTEGER NOT NULL,
      UNIQUE(registration_id,agent_id,version)
    ); CREATE INDEX IF NOT EXISTS package_emails_ready ON package_emails(status,next_attempt_at);`);
  }
  async enqueue(d) {
    if(!emailEnabled(this.env))return {status:'disabled'};
    const registration=this.sql.exec('SELECT id,email FROM registrations WHERE id = ? AND expires_at > ?',d.registrationId,d.now).toArray()[0];
    if(!registration)return {status:'unavailable'};
    const previous=this.sql.exec('SELECT status FROM package_emails WHERE registration_id = ? AND agent_id = ? AND version = ?',d.registrationId,d.agent.id,d.agent.version).toArray()[0];
    if(previous)return previous;
    const count=this.sql.exec("SELECT COUNT(*) AS n FROM package_emails p JOIN registrations r ON r.id=p.registration_id WHERE r.email = ? AND p.created_at > ?",registration.email,d.now-DAY).toArray()[0].n;
    if(count>=3)return {status:'limited'};
    this.sql.exec('INSERT INTO package_emails (id,registration_id,agent_id,agent_name,version,path,created_at,next_attempt_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)',d.id,d.registrationId,d.agent.id,d.agent.name,d.agent.version,d.agent.path,d.now,d.now,d.now);
    const alarm=await this.ctx.storage.getAlarm();if(alarm===null||alarm>d.now+1000)await this.ctx.storage.setAlarm(d.now+1000);
    return {status:'queued'};
  }
  status(registrationId,agentId,version) {return this.sql.exec('SELECT status FROM package_emails WHERE registration_id = ? AND agent_id = ? AND version = ?',registrationId,agentId,version).toArray()[0]?.status || 'none';}
  details(registrationId,agentId,version) {return this.sql.exec('SELECT status,attempts,last_error,next_attempt_at,sent_at FROM package_emails WHERE registration_id = ? AND agent_id = ? AND version = ?',registrationId,agentId,version).toArray()[0] || {status:'none'};}
  async flush(now=Date.now()) {
    if(this.sending||!emailEnabled(this.env))return;
    this.sending=true;
    try {
      // A crashed sender can leave a leased job; release it after five minutes.
      this.sql.exec("UPDATE package_emails SET status='queued',next_attempt_at=? WHERE status='sending' AND updated_at < ?",now,now-5*60000);
      const job=this.sql.exec("SELECT p.*,r.name,r.email FROM package_emails p JOIN registrations r ON r.id=p.registration_id WHERE p.status='queued' AND p.next_attempt_at<=? AND r.expires_at>? ORDER BY p.created_at LIMIT 1",now,now).toArray()[0];
      if(!job)return;
      this.sql.exec("UPDATE package_emails SET status='sending',attempts=attempts+1,updated_at=? WHERE id=?",now,job.id);
      try {
        await this.deliver(this.env,job,{name:job.name,email:job.email});
        this.sql.exec("UPDATE package_emails SET status='sent',sent_at=?,last_error=NULL,updated_at=? WHERE id=?",Date.now(),Date.now(),job.id);
      } catch(error) {
        const attempts=job.attempts+1;
        const permanent=error instanceof MailFailure && !error.retryable;
        const retry=!permanent && attempts<4;
        const delay=[60000,300000,1800000,7200000][Math.min(attempts-1,3)];
        // Persist a bounded error category only, never provider text or credentials.
        const code=error instanceof MailFailure ? error.code : 'delivery_unavailable';
        this.sql.exec('UPDATE package_emails SET status=?,next_attempt_at=?,last_error=?,updated_at=? WHERE id=?',retry?'queued':'failed',Date.now()+delay,code,Date.now(),job.id);
      }
    } finally {this.sending=false;await this.schedule();}
  }
  async schedule() {
    const row=this.sql.exec("SELECT MIN(CASE WHEN status='sending' THEN updated_at+300000 ELSE next_attempt_at END) AS next FROM package_emails WHERE status IN ('queued','sending')").toArray()[0];
    const next=row?.next;const when=Math.min(Date.now()+HOUR,next==null?Infinity:Math.max(Date.now()+1000,next));
    await this.ctx.storage.setAlarm(when);
  }
  remove(registrationId) {this.sql.exec('DELETE FROM package_emails WHERE registration_id=?',registrationId);}
  cleanup(now) {
    this.sql.exec('DELETE FROM package_emails WHERE registration_id NOT IN (SELECT id FROM registrations) OR created_at < ?',now-30*DAY);
  }
}
