import { randomBytes, scrypt as derive, timingSafeEqual, createHash, createHmac, createCipheriv, createDecipheriv } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(derive);
export const hashToken = value => createHash('sha256').update(String(value)).digest('hex');
export const token = () => randomBytes(32).toString('hex');
export const digits = value => String(value ?? '').replace(/[۰-۹]/g,x=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(x))).replace(/[٠-٩]/g,x=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(x)));
export function phone(value) {
 let p = digits(value).replace(/[\s()-]/g,'');
 if (/^09\d{9}$/.test(p)) p = '+98'+p.slice(1);
 if (/^0098/.test(p)) p = '+'+p.slice(2);
 if (!/^\+[1-9]\d{7,14}$/.test(p)) throw new Error('invalid_phone');
 if(p.startsWith('+1')&&!/^\+1\d{10}$/.test(p))throw new Error('invalid_phone');
 if(p.startsWith('+968')&&!/^\+968\d{8}$/.test(p))throw new Error('invalid_phone');
 if(p.startsWith('+98')&&!/^\+989\d{9}$/.test(p))throw new Error('invalid_phone');
 return p;
}
export async function passwordHash(value) {
 const p = digits(value);
 if (!/^\d{1,128}$/.test(p)) throw new Error('invalid_password');
 const salt = randomBytes(16).toString('hex');
 return salt+':'+(await scrypt(p,salt,64)).toString('hex');
}
export async function passwordMatches(value, encoded) {
 const [salt, digest] = encoded.split(':');
 const actual = await scrypt(digits(value).slice(0,128),salt,64);
 return timingSafeEqual(actual,Buffer.from(digest,'hex'));
}
export function vault(secret) {
 const key = Buffer.from(secret,'hex');
 if (key.length !== 32) throw new Error('A 32-byte encryption key is required');
 return {
  lookup: value => createHmac('sha256',key).update('phone:'+value).digest('hex'),
  seal(value, id) {
   const nonce=randomBytes(12), cipher=createCipheriv('aes-256-gcm',key,nonce);
   cipher.setAAD(Buffer.from(id));
   const body=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);
   return Buffer.concat([nonce,cipher.getAuthTag(),body]).toString('base64');
  },
  open(value,id) {
   const data=Buffer.from(value,'base64'), cipher=createDecipheriv('aes-256-gcm',key,data.subarray(0,12));
   cipher.setAAD(Buffer.from(id)); cipher.setAuthTag(data.subarray(12,28));
   return JSON.parse(Buffer.concat([cipher.update(data.subarray(28)),cipher.final()]).toString('utf8'));
  }
 };
}
